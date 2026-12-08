import { describe, it, expect } from "vitest"
import { libraryAudioSourceName, voiceNameFromParams } from "@/lib/video/library-audio"
import { a2vAudioLengthProblem } from "@/lib/video/source-limits"
import { ELEVENLABS_VOICE_CHANGE_SEED } from "@/lib/providers/voice-change-models"

describe("озвучка из Библиотеки для «Картинка + звук»", () => {
  it("длина дорожки: от 2 до 15 секунд, неизвестную решает сервер", () => {
    expect(a2vAudioLengthProblem(5)).toBeNull()
    expect(a2vAudioLengthProblem(2)).toBeNull()
    expect(a2vAudioLengthProblem(15.04)).toBeNull()
    expect(a2vAudioLengthProblem(null)).toBeNull()
    expect(a2vAudioLengthProblem(undefined)).toBeNull()
    expect(a2vAudioLengthProblem(1.5)).toMatch(/Короче 2/)
    expect(a2vAudioLengthProblem(16)).toMatch(/Длиннее 15/)
    expect(a2vAudioLengthProblem(28)).toMatch(/Разбейте текст/)
  })

  it("подпись: имя голоса ElevenLabs из params, иначе id голоса; длинный текст обрезается", () => {
    expect(voiceNameFromParams({ voice_name: "  Mariia  " }, "EDpEYNf6XIeKYRzYcx4I")).toBe("Mariia")
    expect(voiceNameFromParams(null, "ru-RU-Masha")).toBe("ru-RU-Masha")
    expect(voiceNameFromParams({ voice_name: 5 }, "alloy")).toBe("alloy")

    expect(libraryAudioSourceName({ voice_name: "Mariia" }, "x", "С 1 октября   Ozon\nи WB")).toBe(
      "Озвучка Mariia: С 1 октября Ozon и WB",
    )
    const long = libraryAudioSourceName({ voice_name: "Mariia" }, "x", "слово ".repeat(40))
    expect(long.endsWith("…")).toBe(true)
    expect(long.length).toBeLessThanOrEqual(200)
    expect(libraryAudioSourceName(null, "alloy", "   ")).toBe("Озвучка alloy")
  })

  it("seed замены голоса — целое в диапазоне ElevenLabs", () => {
    expect(Number.isInteger(ELEVENLABS_VOICE_CHANGE_SEED)).toBe(true)
    expect(ELEVENLABS_VOICE_CHANGE_SEED).toBeGreaterThanOrEqual(0)
    expect(ELEVENLABS_VOICE_CHANGE_SEED).toBeLessThanOrEqual(4294967295)
  })
})
