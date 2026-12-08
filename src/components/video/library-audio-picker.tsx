"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PlayButton } from "@/components/elevenlabs/voice-catalog-dialog"
import { usePreviewPlayer } from "@/components/elevenlabs/voice-prefs"
import { a2vAudioLengthProblem } from "@/lib/video/source-limits"
import type { VoiceHistoryItem } from "@/lib/voice/history"
import type { ReadySource } from "./source-upload"

const PAGE = 20

interface LibraryAudioPickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPicked: (source: ReadySource) => void
}

type LoadState = { kind: "idle" | "loading" | "more" } | { kind: "error"; message: string }

/**
 * Выбор готовой озвучки из «Озвучки» как дорожки для «Картинка + звук → видео»:
 * свои озвучки, новые сверху, с прослушиванием. Длиннее 15 секунд — серые
 * (Wan столько звука не берёт). Выбор копирует файл в источники видео
 * (`POST /api/video/source/from-audio`).
 */
export function LibraryAudioPicker({ open, onOpenChange, onPicked }: LibraryAudioPickerProps) {
  const player = usePreviewPlayer()
  const [items, setItems] = useState<VoiceHistoryItem[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [state, setState] = useState<LoadState>({ kind: "idle" })
  const [takingId, setTakingId] = useState<string | null>(null)
  const requestRef = useRef(0)

  async function load(from: number) {
    const reqId = ++requestRef.current
    setState({ kind: from === 0 ? "loading" : "more" })
    try {
      const res = await fetch(`/api/voice/history?offset=${from}&limit=${PAGE}`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { items: VoiceHistoryItem[]; hasMore: boolean }
      if (reqId !== requestRef.current) return
      setItems((prev) => (from === 0 ? data.items : [...prev, ...data.items]))
      setOffset(from + data.items.length)
      setHasMore(Boolean(data.hasMore))
      setState({ kind: "idle" })
    } catch {
      if (reqId !== requestRef.current) return
      setState({ kind: "error", message: "Не удалось загрузить озвучки. Проверьте соединение и повторите." })
    }
  }

  useEffect(() => {
    if (open) void load(0)
  }, [open])

  function handleOpenChange(next: boolean) {
    if (!next) player.stop()
    onOpenChange(next)
  }

  async function take(item: VoiceHistoryItem) {
    if (!item.audio || takingId) return
    setTakingId(item.id)
    try {
      const res = await fetch("/api/video/source/from-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioId: item.audio.id }),
      })
      const data = (await res.json().catch(() => ({}))) as Partial<ReadySource> & { error?: string }
      if (!res.ok || !data.id) {
        toast.error("Не удалось взять озвучку", { description: data.error || `Ошибка сервера (${res.status})` })
        return
      }
      player.stop()
      onPicked({
        id: data.id,
        kind: "audio",
        durationSeconds: Number(data.durationSeconds) || 0,
        width: null,
        height: null,
        hasAudio: true,
        sizeBytes: Number(data.sizeBytes) || 0,
        name: data.name || `Озвучка ${item.voiceName}`,
        previewUrl: item.audio.url,
      })
      onOpenChange(false)
    } catch (err) {
      toast.error("Не удалось взять озвучку", { description: err instanceof Error ? err.message : undefined })
    } finally {
      setTakingId(null)
    }
  }

  const ready = items.filter((i) => i.status === "done" && i.audio)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[min(92vh,760px)] flex-col gap-3 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Озвучка из библиотеки</DialogTitle>
          <DialogDescription className="text-xs">
            Голос из «Озвучки» звучит одинаково в каждом ролике. Подходят дорожки от 2 до 15 секунд: длинный текст
            озвучьте частями.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          {state.kind === "error" ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center text-xs text-neutral-400">
              {state.message}
              <button
                type="button"
                onClick={() => void load(0)}
                className="rounded-full border border-white/[0.12] px-3 py-1 text-xs text-neutral-300 hover:text-white"
              >
                Повторить
              </button>
            </div>
          ) : state.kind === "loading" ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-neutral-500">
              <Loader2 className="size-4 animate-spin" />
              Загружаем озвучки…
            </div>
          ) : ready.length === 0 ? (
            <p className="py-10 text-center text-xs text-neutral-500">
              {hasMore
                ? "Среди последних озвучек нет готовых. Загрузите ещё."
                : "Озвучек пока нет. Озвучьте текст в разделе «Озвучка» и возвращайтесь."}
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {ready.map((item) => {
                const audio = item.audio!
                const problem = a2vAudioLengthProblem(audio.durationSeconds)
                const taking = takingId === item.id
                return (
                  <li key={item.id} className="flex items-center gap-2.5 py-2">
                    <PlayButton playing={player.playingUrl === audio.url} onClick={() => player.toggle(audio.url)} />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm text-white">{item.text}</p>
                      <p className="truncate text-[11px] text-neutral-500">
                        {[
                          item.voiceName,
                          audio.durationSeconds ? `${audio.durationSeconds} сек` : null,
                          new Date(item.createdAt).toLocaleString("ru-RU", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {problem && <p className="text-[11px] text-amber-400/80">{problem}</p>}
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(problem) || Boolean(takingId)}
                      onClick={() => void take(item)}
                      className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-white/[0.12] bg-white/[0.02] px-2.5 text-xs font-medium text-neutral-200 transition-colors hover:border-x-blue/40 hover:text-white disabled:opacity-40 disabled:hover:border-white/[0.12] disabled:hover:text-neutral-200"
                    >
                      {taking && <Loader2 className="size-3.5 animate-spin" />}
                      Взять
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {hasMore && state.kind !== "loading" && state.kind !== "error" && (
            <div className="flex justify-center py-3">
              <button
                type="button"
                disabled={state.kind === "more"}
                onClick={() => void load(offset)}
                className="flex h-8 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.02] px-4 text-xs text-neutral-300 transition-colors hover:text-white disabled:opacity-60"
              >
                {state.kind === "more" && <Loader2 className="size-3.5 animate-spin" />}
                Показать ещё
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
