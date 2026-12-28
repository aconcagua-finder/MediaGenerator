import { describe, it, expect } from "vitest"
import {
  VIDEO_MODELS,
  getVideoModel,
  estimateVideoCost,
  videoPricePerSecond,
  videoPriceFrom,
  defaultVideoParams,
} from "@/lib/providers/video-models"

/**
 * Оценка стоимости видео должна учитывать разрешение и звук.
 * Опорные значения выведены из живых `pricing_skus` OpenRouter (сверка усилий = W34):
 *   Seedance 2.0, 4с, 720p  → $0.6048  (video_tokens $0.000007, база не менялась)
 *   Seedance 2.0, 4с, 1080p → $1.4968  (W34: поресольюшн-тариф 1080p $0.0000077)
 *   Seedance 2.0, 4с, 4K    → $3.1104  (W34: 4K $0.000004 — подешевел почти вдвое)
 */
describe("оценка стоимости видео", () => {
  const seedance = getVideoModel("bytedance/seedance-2.0")!

  it("Seedance 2.0 — совпадает с фактическим списанием OpenRouter", () => {
    expect(
      estimateVideoCost(seedance, { durationSeconds: 4, resolution: "1080p", audio: true })
    ).toBeCloseTo(1.4968, 4)
    expect(
      estimateVideoCost(seedance, { durationSeconds: 4, resolution: "720p", audio: true })
    ).toBeCloseTo(0.6048, 4)
  })

  it("разрешение реально масштабирует цену (1080p ≈ 5.5× от 480p)", () => {
    const at480 = videoPricePerSecond(seedance, "480p")
    const at1080 = videoPricePerSecond(seedance, "1080p")
    expect(at1080 / at480).toBeCloseTo(5.56, 1)
  })

  it("у Seedance 2.0 звук бесплатный — цена не меняется", () => {
    const withAudio = estimateVideoCost(seedance, { durationSeconds: 4, resolution: "1080p", audio: true })
    const noAudio = estimateVideoCost(seedance, { durationSeconds: 4, resolution: "1080p", audio: false })
    expect(withAudio).toBeCloseTo(noAudio, 4)
  })

  it("Veo 3.1 — звук почти удваивает цену", () => {
    const veo = getVideoModel("google/veo-3.1")!
    const withAudio = estimateVideoCost(veo, { durationSeconds: 8, resolution: "1080p", audio: true })
    const noAudio = estimateVideoCost(veo, { durationSeconds: 8, resolution: "1080p", audio: false })
    expect(withAudio).toBeCloseTo(3.2, 4) // 0.40 × 8
    expect(noAudio).toBeCloseTo(1.6, 4) // 0.20 × 8
  })

  it("videoPriceFrom — минимальная цена среди разрешений (для «от $X/сек»)", () => {
    expect(videoPriceFrom(seedance)).toBeCloseTo(0.0673, 4) // 480p — самое дешёвое
  })

  it("без разрешения оценка консервативна (берёт максимум, не занижает)", () => {
    const perSec = videoPricePerSecond(seedance) // без resolution
    expect(perSec).toBeCloseTo(0.7776, 4) // 4K — самый дорогой тариф (W34: $0.000004/токен)
  })

  /**
   * Grok Imagine Video 1.5 раньше работал ТОЛЬКО из картинки и без aspectRatios
   * (OpenRouter отдавал supported_aspect_ratios: null). С октября 2026 живой
   * список моделей отдаёт форматы, а описание — «из текста с опциональным
   * стартовым кадром», поэтому реестр теперь t2v + i2v.
   */
  it("Grok Imagine Video 1.5 — t2v + i2v, форматы заданы, звука нет", () => {
    const grok15 = getVideoModel("x-ai/grok-imagine-video-1.5")!
    expect(grok15.modes).toEqual(["t2v", "i2v"])
    expect(grok15.aspectRatios.length).toBeGreaterThan(0)

    const params = defaultVideoParams(grok15)
    expect(params.aspect_ratio).toBe("16:9")
    expect(params.generate_audio).toBe(false)

    // цена по SKU OpenRouter: 720p $0.14/сек
    expect(estimateVideoCost(grok15, { durationSeconds: 5, resolution: "720p" })).toBeCloseTo(0.7, 4)
  })

  it("пустой aspectRatios (если провайдер отдаст null) не превращается в undefined-строку", () => {
    const stub = { ...getVideoModel("x-ai/grok-imagine-video-1.5")!, aspectRatios: [] as string[] }
    const params = defaultVideoParams(stub)
    expect(Boolean(params.aspect_ratio)).toBe(false)
  })

  /**
   * Новые модели (окт. 2026): цены выведены из живых pricing_skus.
   * Seedance — по токенной формуле w×h×0.0234375×цена_токена.
   */
  it("новые модели: цена за секунду совпадает с SKU OpenRouter", () => {
    const p = (id: string, res: string) => videoPricePerSecond(getVideoModel(id)!, res)
    expect(p("x-ai/grok-imagine-video-1.5-lite", "480p")).toBeCloseTo(0.02, 4)
    expect(p("x-ai/grok-imagine-video-1.5-lite", "1080p")).toBeCloseTo(0.14, 4)
    expect(p("minimax/hailuo-3-max", "768p")).toBeCloseTo(0.08, 4)
    expect(p("alibaba/wan-3.0-prime", "1080p")).toBeCloseTo(0.28, 4)
    expect(p("heygen/heygen-video-1", "2K")).toBeCloseTo(0.075, 4) // W51: подешевел с 0.1
    expect(p("heygen/heygen-video-1", "768p")).toBeCloseTo(0.035, 4)
    expect(p("alibaba/happywan", "1080p")).toBeCloseTo(0.2, 4)
    expect(p("alibaba/happywan-prime", "720p")).toBeCloseTo(0.14, 4)
    expect(p("black-forest-labs/flux-3-1-video", "1080p")).toBeCloseTo(0.22, 4)
    // W52: FLUX.3 подешевел, HappyWan Prime получил 4K, новые Seedance 2.6 и Muse Video 2
    expect(p("black-forest-labs/flux-3-video", "720p")).toBeCloseTo(0.15, 4)
    expect(p("black-forest-labs/flux-3-video", "1080p")).toBeCloseTo(0.24, 4)
    expect(p("alibaba/happywan-prime", "4K")).toBeCloseTo(0.51, 4)
    expect(p("meta/muse-video-2", "720p")).toBeCloseTo(0.08, 4)
    expect(p("bytedance/seedance-2.6", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.0000117, 3)
    expect(p("bytedance/seedance-2.6", "1080p")).toBeCloseTo(1920 * 1080 * 0.0234375 * 0.0000128, 3)
    expect(p("bytedance/seedance-2.6", "4K")).toBeCloseTo(3840 * 2160 * 0.0234375 * 0.0000052, 3)
    // W53: Seedance 2.6 Flash и mischief 2
    expect(p("bytedance/seedance-2.6-flash", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.0000047, 3)
    expect(p("bytedance/seedance-2.6-flash", "1080p")).toBeCloseTo(1920 * 1080 * 0.0234375 * 0.0000042, 3)
    expect(p("tbc/mischief-2", "768p")).toBeCloseTo(0.02, 4)
    expect(p("black-forest-labs/flux-3-video", "2K")).toBeCloseTo(0.28, 4)
    expect(p("black-forest-labs/flux-3-video", "4K")).toBeCloseTo(0.41, 4)
    expect(p("bytedance/seedance-2.0-mini", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.0000035, 3)
    expect(p("bytedance/seedance-2.5", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.0000107, 3)
    expect(p("bytedance/seedance-2.5", "480p")).toBeCloseTo(854 * 480 * 0.0234375 * 0.0000107, 3)
    // W49: у Seedance 2.5 появился 1080p (свой SKU), Seedance 2.0 Fast подорожал до $0.0000056
    expect(p("bytedance/seedance-2.5", "1080p")).toBeCloseTo(1920 * 1080 * 0.0234375 * 0.0000117, 3)
    expect(p("bytedance/seedance-2.0-fast", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.0000056, 3)
    expect(p("bytedance/seedance-2.0-fast", "480p")).toBeCloseTo(854 * 480 * 0.0234375 * 0.0000056, 3)
    expect(p("bytedance/seedance-2.5-flash", "720p")).toBeCloseTo(1280 * 720 * 0.0234375 * 0.000007, 3)
    expect(p("bytedance/seedance-2.5-flash", "480p")).toBeCloseTo(854 * 480 * 0.0234375 * 0.000007, 3)
  })

  it("Gemini Omni 1.2 Flash (W46): цена одна со звуком и без", () => {
    const m = getVideoModel("google/gemini-omni-1.2-flash")!
    expect(m.modes).toEqual(["t2v", "i2v"])
    expect(videoPricePerSecond(m, "720p", true)).toBeCloseTo(0.069504, 6)
    expect(videoPricePerSecond(m, "720p", false)).toBeCloseTo(0.069504, 6)
    expect(videoPricePerSecond(m, "4K", true)).toBeCloseTo(0.208512, 6)
  })

  it("HeyGen Video (W46): появился 1080p", () => {
    const m = getVideoModel("heygen/heygen-video-1")!
    expect(m.resolutions).toContain("1080p")
    expect(videoPricePerSecond(m, "1080p")).toBeCloseTo(0.075, 6) // W51: было 0.1
  })

  it("mischief 1 (W45): только i2v, от $0.005/сек", () => {
    const m = getVideoModel("tbc/mischief-1")!
    expect(m.modes).toEqual(["i2v"])
    expect(videoPricePerSecond(m, "480p")).toBeCloseTo(0.005, 4)
    expect(videoPricePerSecond(m, "720p")).toBeCloseTo(0.01, 4)
  })

  it("HeyGen Video: звук встроен и не переключается", () => {
    const hg = getVideoModel("heygen/heygen-video-1")!
    expect(hg.supportsAudio).toBe(false)
    expect(hg.builtInAudio).toBe(true)
  })

  it("Sora 2 Pro убрана — OpenRouter больше не отдаёт эндпоинтов", () => {
    expect(getVideoModel("openai/sora-2-pro")).toBeNull()
  })

  it("каждая модель: у каждого поддерживаемого разрешения есть цена", () => {
    for (const m of VIDEO_MODELS) {
      for (const res of m.resolutions) {
        expect(m.price.perSecond[res], `${m.id} нет цены для ${res}`).toBeGreaterThan(0)
      }
      // если у модели есть звук-таблица, она покрывает те же разрешения
      if (m.price.perSecondAudio) {
        for (const res of m.resolutions) {
          expect(m.price.perSecondAudio[res], `${m.id} нет звук-цены для ${res}`).toBeGreaterThan(0)
        }
      }
    }
  })
})
