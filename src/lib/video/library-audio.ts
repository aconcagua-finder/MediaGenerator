/**
 * Озвучка из Библиотеки как дорожка для «Картинка + звук → видео».
 * Чистые функции без node-зависимостей: их импортируют маршрут
 * `/api/video/source/from-audio`, пикер на /video и тесты.
 */

const NAME_TEXT_LIMIT = 60

/** Имя голоса для подписи: `params.voice_name` (ElevenLabs), иначе id голоса */
export function voiceNameFromParams(params: unknown, fallback: string): string {
  const raw =
    params && typeof params === "object" ? (params as { voice_name?: unknown }).voice_name : undefined
  const name = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, 80) : ""
  return name || fallback
}

/** Подпись дорожки в форме: «Озвучка Mariia: начало текста…» (≤ 200 символов, как у загрузки) */
export function libraryAudioSourceName(params: unknown, voice: string, text: string): string {
  const voiceName = voiceNameFromParams(params, voice)
  const flat = text.replace(/\s+/g, " ").trim()
  const snippet = flat.length > NAME_TEXT_LIMIT ? `${flat.slice(0, NAME_TEXT_LIMIT).trimEnd()}…` : flat
  return (snippet ? `Озвучка ${voiceName}: ${snippet}` : `Озвучка ${voiceName}`).slice(0, 200)
}
