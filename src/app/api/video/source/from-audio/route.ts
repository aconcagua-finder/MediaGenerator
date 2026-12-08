import { NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { randomUUID } from "node:crypto"
import { mkdtemp, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { and, eq, gte, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { audios, videoSources, voiceGenerations } from "@/lib/db/schema"
import { downloadToFile, ensureBucket, uploadFile } from "@/lib/storage/s3"
import { probeFile } from "@/lib/video/probe"
import { libraryAudioSourceName } from "@/lib/video/library-audio"
import {
  MAX_ACTIVE_SOURCES,
  MAX_SAMPLE_BYTES,
  a2vAudioLengthProblem,
  fileExtension,
  mimeForSource,
} from "@/lib/video/source-limits"

export const runtime = "nodejs"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Озвучка из Библиотеки как дорожка для «Картинка + звук → видео».
 * `POST /api/video/source/from-audio` `{ audioId }` → тот же ответ, что у загрузки
 * файла (`/api/video/source`), плюс `name` для подписи.
 *
 * Файл копируется из `audios/…` в `video-sources/{id}/sample.{mp3|wav}` и дальше
 * живёт как обычный загруженный источник (24 ч, общий лимит на сутки), поэтому
 * генерация, «Повторить» и чистка крона работают без изменений.
 * Путь лежит под `api/video/source`, который исключён из proxy.ts: сессию
 * проверяем здесь.
 */
export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 })
  }
  const isAdmin = session.user.role === "admin"

  const body = (await request.json().catch(() => null)) as { audioId?: unknown } | null
  const audioId = typeof body?.audioId === "string" ? body.audioId : ""
  if (!UUID.test(audioId)) {
    return NextResponse.json({ error: "Не указана озвучка" }, { status: 400 })
  }

  const [row] = await db
    .select({
      s3Key: audios.s3Key,
      format: audios.format,
      ownerId: voiceGenerations.userId,
      voice: voiceGenerations.voice,
      text: voiceGenerations.text,
      params: voiceGenerations.params,
    })
    .from(audios)
    .innerJoin(voiceGenerations, eq(audios.voiceGenerationId, voiceGenerations.id))
    .where(eq(audios.id, audioId))
  if (!row) {
    return NextResponse.json({ error: "Озвучка не найдена" }, { status: 404 })
  }
  if (row.ownerId !== session.user.id && !isAdmin) {
    return NextResponse.json({ error: "Нет доступа к озвучке" }, { status: 403 })
  }

  // Wan принимает mp3 и wav — ровно то, что сохраняет «Озвучка»
  const ext = fileExtension(row.s3Key) || row.format
  const mime = mimeForSource("audio", ext)
  if (!mime || (ext !== "mp3" && ext !== "wav")) {
    return NextResponse.json({ error: "Эта озвучка в неподдерживаемом формате" }, { status: 400 })
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const [active] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(videoSources)
    .where(and(eq(videoSources.userId, session.user.id), eq(videoSources.kind, "audio"), gte(videoSources.createdAt, since)))
  if (active.count >= MAX_ACTIVE_SOURCES.audio) {
    return NextResponse.json(
      { error: "Слишком много загруженных файлов за сутки. Подождите, пока старые удалятся." },
      { status: 429 },
    )
  }

  const id = randomUUID()
  const workDir = await mkdtemp(join(tmpdir(), "mg-source-audio-"))
  try {
    const filePath = join(workDir, `in.${ext}`)
    await downloadToFile(row.s3Key, filePath)
    const { size } = await stat(filePath)
    if (size > MAX_SAMPLE_BYTES) {
      return NextResponse.json(
        { error: `Файл слишком большой: максимум ${Math.round(MAX_SAMPLE_BYTES / 1024 / 1024)} МБ` },
        { status: 400 },
      )
    }
    const probe = await probeFile(filePath)
    if (!probe || !probe.hasAudio || !(probe.durationSeconds > 0)) {
      return NextResponse.json({ error: "Не удалось прочитать озвучку" }, { status: 400 })
    }
    const lengthProblem = a2vAudioLengthProblem(probe.durationSeconds)
    if (lengthProblem) {
      return NextResponse.json(
        { error: `${lengthProblem}. У этой озвучки ${probe.durationSeconds.toFixed(1)} сек.` },
        { status: 400 },
      )
    }

    const name = libraryAudioSourceName(row.params, row.voice, row.text)
    const s3Key = `video-sources/${id}/sample.${ext}`
    await ensureBucket()
    await uploadFile(s3Key, filePath, mime, size)
    await db.insert(videoSources).values({
      id,
      userId: session.user.id,
      kind: "audio",
      s3Key,
      contentType: mime,
      sizeBytes: size,
      durationSeconds: probe.durationSeconds.toFixed(3),
      width: null,
      height: null,
      hasAudio: true,
      originalName: name,
    })

    return NextResponse.json({
      id,
      kind: "audio",
      durationSeconds: Number(probe.durationSeconds.toFixed(3)),
      width: null,
      height: null,
      hasAudio: true,
      sizeBytes: size,
      name,
    })
  } catch (err) {
    console.error("[video/source/from-audio]", err instanceof Error ? err.message : err)
    return NextResponse.json({ error: "Не удалось взять озвучку. Попробуйте ещё раз." }, { status: 500 })
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => {})
  }
}
