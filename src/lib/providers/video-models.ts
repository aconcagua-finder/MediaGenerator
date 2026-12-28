/**
 * Реестр видеомоделей для вкладки «Видео».
 * Все вызываются через единый OpenRouter endpoint (POST /api/v1/videos),
 * поэтому достаточно одного API-ключа OpenRouter (того же, что у картинок/чата).
 *
 * Цены — эффективная стоимость за секунду по разрешению (см. VideoPrice). Точная
 * сумма всё равно берётся из ответа OpenRouter (`usage.cost`) после генерации;
 * здесь — для оценки в UI и пред-проверки лимитов ДО запуска.
 *
 * Источник capabilities и цен (`pricing_skus`): openrouter.ai
 * `GET /api/v1/videos/models` — сверено с фактическими списаниями июль 2026.
 */

export type VideoVendor =
  | "google"
  | "openai"
  | "xai"
  | "bytedance"
  | "kuaishou"
  | "minimax"
  | "alibaba"
  | "runway"
  | "bfl"
  | "heygen"
  | "tbc"
  | "meta"

/**
 * Режимы модели:
 * - t2v / i2v — генерация из текста / из стартового кадра;
 * - v2v — «видео → видео»: на вход идёт исходное видео пользователя (замена
 *   персонажа/одежды/обстановки у Runway Aleph 2, перенос движений на персонажа
 *   у Kling Motion Control). Длительность результата = длительности исходника.
 *
 * - a2v — «картинка + звук → видео»: пользователь грузит картинку и готовую
 *   звуковую дорожку, модель анимирует картинку под неё. Дорожка остаётся в
 *   результате без изменений, длина видео задаётся её длиной.
 *
 * Сама запись `video_generations.mode` дополнительно бывает `voice` — пост-шаг
 * «Заменить голос» на готовом видео (см. `voice-change-models.ts`), в реестр
 * видеомоделей он не входит.
 */
export type VideoMode = "t2v" | "i2v" | "v2v" | "a2v"

/** Через какой API вызывается модель */
export type VideoApiProvider = "openrouter" | "fal"

/**
 * Поддержка русской речи в озвучке:
 * - good — уверенно озвучивает на русском (Veo)
 * - partial — иногда/частично, лучше проверить
 * - none — озвучивает не на русском (англ/кит) или вообще без звука
 */
export type RussianSpeech = "good" | "partial" | "none"

/**
 * Цена генерации видео. У разных вендоров разные схемы биллинга (видео-токены,
 * плоская за секунду, тариф по разрешению, доплата за звук) — здесь всё сведено к
 * единому виду: эффективная цена за секунду для каждого разрешения. Источник —
 * OpenRouter `pricing_skus`, сверено с фактическими `usage.cost`.
 *
 * Токенные модели (Seedance) пересчитаны в $/сек по формуле, подтверждённой
 * реальными списаниями: цена = ширина × высота × 0.0234375 токена/пиксель-сек ×
 * цена_токена. Отсюда 1080p ≈ в 5 раз дороже 480p, 4K ≈ в 20 раз — плоское число
 * за секунду сильно занижало оценку на высоких разрешениях.
 */
export interface VideoPrice {
  /** USD за секунду по разрешению (без звука или когда звук не влияет на цену) */
  perSecond: Record<string, number>
  /** USD за секунду по разрешению СО звуком — задаётся только если звук меняет цену */
  perSecondAudio?: Record<string, number>
  /** Минимальная плата за одну генерацию (USD), если провайдер её задаёт */
  minPerGeneration?: number
}

export interface VideoModel {
  /** ID модели в OpenRouter (передаётся в поле `model`) */
  id: string
  /** Имя для UI */
  name: string
  /** Вендор — для подсветки и группировки */
  vendor: VideoVendor
  /** Краткое описание для не-технаря */
  description: string
  /** Поддерживаемые режимы: text-to-video и/или image-to-video */
  modes: VideoMode[]
  /** Поддерживает ли генерацию звука */
  supportsAudio: boolean
  /**
   * Звук всегда вшит в результат и не отключается (параметра generate_audio нет).
   * Для UI: вместо «Без звука» показываем, что звук встроен.
   */
  builtInAudio?: boolean
  /** Умеет ли озвучивать на русском (для звуковых моделей) */
  russianSpeech: RussianSpeech
  /** Допустимые длительности клипа в секундах */
  durations: number[]
  /** Допустимые разрешения (значение поля `resolution`) */
  resolutions: string[]
  /** Допустимые соотношения сторон */
  aspectRatios: string[]
  /** Цена: эффективная стоимость за секунду по разрешению (+ звук, если влияет) */
  price: VideoPrice
  /** Пометка «новинка» */
  isNew?: boolean
  /** API, через который вызывается модель (по умолчанию OpenRouter) */
  provider?: VideoApiProvider
  /**
   * Только для v2v: нужна ли картинка-персонаж (Kling Motion Control переносит
   * движения из видео на персонажа с картинки).
   */
  requiresCharacterImage?: boolean
  /** Только для v2v: максимальная длина исходного видео, сек (по умолчанию 30) */
  maxSourceSeconds?: number
  /** Только для a2v: что станет с загруженной дорожкой (подсказка в форме) */
  a2vAudioNote?: string
  /** Только для a2v: короткая метка в списке моделей */
  a2vChip?: string
  /** Только для a2v: подсказка под полем промпта */
  a2vPromptHint?: string
  /** v2v и a2v: можно ли отправить без промпта */
  promptOptional?: boolean
}

export const VIDEO_MODELS: VideoModel[] = [
  // ===== Топ-качество =====
  {
    id: "bytedance/seedance-2.0",
    name: "Seedance 2.0",
    vendor: "bytedance",
    description: "ByteDance — топ качества (лидер арены). Динамика, детали, звук, до 4K. Отличный баланс цены и качества.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "9:21"],
    // video_tokens $0.000007 (480p/720p); ByteDance ввёл поресольюшн-тариф:
    // 1080p $0.0000077, 4K $0.000004 (аудит W34) — 4K подешевел почти вдвое.
    price: { perSecond: { "480p": 0.0673, "720p": 0.1512, "1080p": 0.3742, "4K": 0.7776 } },
    isNew: true,
  },
  {
    id: "alibaba/happyhorse-1.1",
    name: "HappyHorse 1.1",
    vendor: "alibaba",
    description: "Alibaba — новейшая топовая модель (лидер слепых тестов арены): сильное следование промпту, плавное движение, до 1080p. На OpenRouter без звука; i2v только по первому кадру.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "9:21"],
    price: { perSecond: { "720p": 0.0988, "1080p": 0.1278 } },
    isNew: true,
  },
  {
    id: "google/veo-3.1",
    name: "Veo 3.1",
    vendor: "google",
    description: "Google — кинематографичное видео с нативным синхронным звуком, до 4K. Лучшее для русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "good",
    durations: [4, 6, 8],
    resolutions: ["720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16"],
    // звук почти удваивает цену; 4K дороже
    price: {
      perSecond: { "720p": 0.2, "1080p": 0.2, "4K": 0.4 },
      perSecondAudio: { "720p": 0.4, "1080p": 0.4, "4K": 0.6 },
    },
    isNew: true,
  },

  // ===== Баланс цены и качества =====
  {
    id: "google/veo-3.1-fast",
    name: "Veo 3.1 Fast",
    vendor: "google",
    description: "Google — качество Veo дешевле и быстрее, со звуком. Хорошо озвучивает на русском.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "good",
    durations: [4, 6, 8],
    resolutions: ["720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16"],
    price: {
      perSecond: { "720p": 0.08, "1080p": 0.1, "4K": 0.25 },
      perSecondAudio: { "720p": 0.1, "1080p": 0.12, "4K": 0.3 },
    },
  },
  {
    id: "google/gemini-omni-1.2-flash",
    name: "Gemini Omni 1.2 Flash",
    vendor: "google",
    description: "Google — новинка ноября 2026: клипы до 15 сек с диалогами и звуком, из текста или стартового кадра, до 4K. Звук входит в цену. Русская озвучка не подтверждена — лучше проверить.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    // живой API принимает любое целое 3–15; в форме — опорные значения
    durations: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["360p", "720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16"],
    // W46: в pricing_skus только duration_seconds_with_audio_* — тарифа без звука нет,
    // поэтому perSecondAudio не задан (цена одна). Безымянный SKU = 1080p.
    price: { perSecond: { "360p": 0.023172, "720p": 0.069504, "1080p": 0.104256, "4K": 0.208512 } },
    isNew: true,
  },
  {
    id: "google/veo-3.1-lite",
    name: "Veo 3.1 Lite",
    vendor: "google",
    description: "Google — самый дешёвый Veo со звуком и русской озвучкой. Лучший бюджетный вариант для речи.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "good",
    durations: [4, 6, 8],
    resolutions: ["720p", "1080p"],
    aspectRatios: ["16:9", "9:16"],
    price: {
      perSecond: { "720p": 0.03, "1080p": 0.05 },
      perSecondAudio: { "720p": 0.05, "1080p": 0.08 },
    },
    isNew: true,
  },
  {
    id: "minimax/hailuo-3",
    name: "Hailuo 3",
    vendor: "minimax",
    description: "MiniMax — новое поколение Hailuo: точное следование промпту, редактирование по инструкции и рендер текста, до 2K со звуком. Русская озвучка не подтверждена — лучше проверить.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["2K"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // duration_seconds $0.13 (плоско, единственное разрешение 2K); отдельная
    // SKU reference_images $0.04 — доплата за i2v-кадр, в оценку за секунду не входит
    price: { perSecond: { "2K": 0.13 } },
    isNew: true,
  },
  {
    id: "minimax/hailuo-3-max",
    name: "Hailuo 3 Max",
    vendor: "minimax",
    description: "MiniMax — ускоренная версия Hailuo 3 (совместно с fal.ai): из текста, стартового и конечного кадра, до 768p, клипы до 15 сек. Без звука — озвучку добавляйте отдельно.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "768p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // duration_seconds_480p $0.05, duration_seconds_768p $0.08
    price: { perSecond: { "480p": 0.05, "768p": 0.08 } },
    isNew: true,
  },
  {
    id: "runway/gen-4.5",
    name: "Gen-4.5",
    vendor: "runway",
    description: "Runway — кинематографичная генерация из текста или стартового кадра: сильное движение, детализация и следование промпту, 720p. Без звука.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [5, 6, 7, 8, 9, 10],
    resolutions: ["720p"],
    aspectRatios: ["16:9", "9:16"],
    // cents_per_second_output 12 → $0.12/сек
    price: { perSecond: { "720p": 0.12 } },
    isNew: true,
  },
  {
    id: "black-forest-labs/flux-3-video",
    name: "FLUX.3 Video",
    vendor: "bfl",
    description: "Black Forest Labs — первая видеомодель FLUX: генерация из текста или по опорным кадрам (первый/последний) и продолжение клипа, до 4K и 20 сек, со звуком. Русская озвучка не подтверждена — лучше проверить.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    resolutions: ["720p", "1080p", "2K", "4K"],
    aspectRatios: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    // cents_per_second_output 720p 15 → $0.15, 1080p 24 → $0.24 (W52: было 17/29), 2K 28 → $0.28,
    // 4K 41 → $0.41 (2K/4K добавлены в W43). Продолжение
    // клипа дороже — отдельные SKU, в оценку за секунду не входит
    price: { perSecond: { "720p": 0.15, "1080p": 0.24, "2K": 0.28, "4K": 0.41 } },
    isNew: true,
  },
  {
    id: "black-forest-labs/flux-3-1-video",
    name: "FLUX 3.1 Video",
    vendor: "bfl",
    description: "Black Forest Labs — FLUX 3.1 (09.12.2026): №1 Design Arena в видео по референсам, из текста или первого кадра, до 4K и 20 сек, со звуком. Дешевле FLUX.3 Video. Русская озвучка не подтверждена.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    resolutions: ["720p", "1080p", "2K", "4K"],
    aspectRatios: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    // W51: cents_per_second_output_{low|high}_X. Параметр quality (low/high) сервис не
    // передаёт — оценка по high (дороже): 720p $0.12, 1080p $0.22, 2K $0.28, 4K $0.41
    // (low: 0.10/0.20/0.26/0.39). До 23.12.2026 у BFL скидка 50% — факт из usage.cost.
    price: { perSecond: { "720p": 0.12, "1080p": 0.22, "2K": 0.28, "4K": 0.41 } },
    isNew: true,
  },
  {
    id: "minimax/hailuo-2.3",
    name: "Hailuo 2.3",
    vendor: "minimax",
    description: "MiniMax — выразительное движение и эмоции, 1080p. Без звука (озвучку добавляйте отдельно).",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [6, 10],
    resolutions: ["1080p"],
    aspectRatios: ["16:9"],
    price: { perSecond: { "1080p": 0.0817 } },
  },
  {
    id: "alibaba/wan-3.0",
    name: "Wan 3.0",
    vendor: "alibaba",
    description: "Alibaba — новейшее поколение Wan: длинные клипы до 30 сек, разрешения от 480p до 1080p, со звуком и i2v по первому кадру. Русская озвучка не гарантирована. Wan 3.0 Prime — быстрый режим той же модели (дороже).",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // тариф по разрешению (duration_seconds_Xp), звук включён в цену
    price: { perSecond: { "480p": 0.05, "720p": 0.1, "1080p": 0.2 } },
    isNew: true,
  },
  {
    id: "alibaba/wan-3.0-prime",
    name: "Wan 3.0 Prime",
    vendor: "alibaba",
    description: "Alibaba — быстрый режим Wan 3.0: из текста или стартового кадра, клипы до 30 сек, от 480p до 1080p, со звуком. Дороже обычного Wan 3.0. Русская озвучка не гарантирована.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // тариф по разрешению (duration_seconds_Xp), звук включён в цену
    price: { perSecond: { "480p": 0.068, "720p": 0.14, "1080p": 0.28 } },
    isNew: true,
  },
  {
    id: "alibaba/happywan",
    name: "HappyWan",
    vendor: "alibaba",
    description: "Alibaba — универсальная модель (07.12.2026): из текста или по первому/последнему кадру, самые длинные клипы в сервисе — до 45 сек, от 480p до 1080p, со звуком. Цена как у Wan 3.0. Русская озвучка не гарантирована.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W51: duration_seconds_Xp, звук включён. Есть ещё задачи edit/extend по входному видео
    // (input_video_seconds_*) — в сервисе не используются
    price: { perSecond: { "480p": 0.05, "720p": 0.1, "1080p": 0.2 } },
    isNew: true,
  },
  {
    id: "alibaba/happywan-prime",
    name: "HappyWan Prime",
    vendor: "alibaba",
    description: "Alibaba — быстрый режим HappyWan: те же возможности (до 45 сек, со звуком) плюс 4K, генерирует быстрее, но дороже. Русская озвучка не гарантирована.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "partial",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45],
    resolutions: ["480p", "720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W51: duration_seconds_Xp, звук включён (тариф как у Wan 3.0 Prime). W52: появился 4K ($0.51;
    // 4K HDR — отдельный SKU $0.59, в сервисе не запрашивается)
    price: { perSecond: { "480p": 0.068, "720p": 0.14, "1080p": 0.28, "4K": 0.51 } },
    isNew: true,
  },
  {
    id: "alibaba/happyhorse-1.0",
    name: "HappyHorse 1.0",
    vendor: "alibaba",
    description: "Alibaba — предыдущее поколение HappyHorse: генерация из текста, стартового кадра или набора референсов, до 1080p. На OpenRouter без звука; i2v по первому кадру. HappyHorse 1.1 — новее и качественнее.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "9:21"],
    price: { perSecond: { "720p": 0.0988, "1080p": 0.1694 } },
  },

  // ===== Видео → видео =====
  {
    id: "runway/aleph-2",
    name: "Runway Aleph 2",
    vendor: "runway",
    description:
      "Runway — заменяет персонажа, одежду или обстановку в вашем видео, сохраняя движения и мимику. Загрузите ролик до 30 секунд и опишите, что изменить. Звук исходного видео сохраняется. Откровенные формулировки про фигуру и одежду отклоняются модерацией.",
    modes: ["v2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [],
    resolutions: ["source"],
    aspectRatios: ["16:9", "4:3", "3:2", "1:1", "2:3", "3:4", "9:16", "21:9"],
    // Живой SKU: cents_per_second_output 28 → $0.28/сек, minimum_cents_per_generation 56 → $0.56.
    // ❗ Но ФАКТ (live E2E 2026-10-07): исходник 4.0 сек → usage.cost $1.40, исходник 7.2 сек → тоже $1.40
    // (= 5 × $0.28; Runway тарифицирует как минимум 5 сек). Поэтому нижняя граница оценки — $1.40, а не
    // $0.56 из SKU (иначе короткий клип недооценён в 2.5 раза). Для длинных исходников ставка $0.28/сек
    // не подтверждена замером — оценка консервативна. Точная сумма всегда берётся из usage.cost.
    price: { perSecond: { source: 0.28 }, minPerGeneration: 1.4 },
    isNew: true,
  },
  {
    // Звук — референс: модель генерирует дорожку заново по нему. Держать слова её
    // заставляет промпт, поэтому `buildWan3AudioPrompt` всегда дописывает инструкцию.
    // Живой тест 2026-11-10 (промпт заказчицы): корреляция с исходником 0.98, текст
    // слово в слово, движения живее Wan 2.7. Без инструкции (тест 09.11) модель
    // сказала свой текст.
    id: "alibaba/wan-3.0/reference-to-video",
    name: "Wan 3.0",
    vendor: "alibaba",
    description:
      "Alibaba через fal.ai — новейший Wan: оживляет картинку под вашу озвучку, живая мимика и жесты, можно описать сцену и звуки вокруг. Слова и интонация сохраняются, звук модель пересобирает под сцену. Понимает промпты из Syntx с @image и @audio.",
    modes: ["a2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: [],
    // fal.ai: за секунду результата (как у alibaba/wan-3.0 на OpenRouter)
    price: { perSecond: { "480p": 0.05, "720p": 0.1, "1080p": 0.2 } },
    provider: "fal",
    promptOptional: true,
    a2vAudioNote:
      "Слова и интонация берутся из вашей дорожки, а звучание модель пересобирает под сцену (акустика, фоновые звуки). Нужна дорожка бит в бит — выберите Wan 2.7.",
    a2vChip: "ваши слова · живая сцена",
    a2vPromptHint: "Опишите позу, жесты, обстановку и звуки вокруг. Промпт из Syntx можно вставить как есть: @image и @audio сервис поймёт сам.",
    isNew: true,
  },
  {
    // Живой тест 2026-11-09: дорожка в результате совпала с исходной побитно
    // (корреляция 1.0), но движения скованнее, чем у Wan 3.0.
    id: "fal-ai/wan/v2.7/image-to-video",
    name: "Wan 2.7",
    vendor: "alibaba",
    description:
      "Alibaba через fal.ai — оживляет картинку под вашу дорожку и оставляет её в видео точь-в-точь. Движения скромнее, чем у Wan 3.0. Лучше всего короткие куски по 5–8 секунд.",
    modes: ["a2v"],
    a2vAudioNote: "В видео останется ваша дорожка без изменений, на любом языке.",
    a2vChip: "ваш звук бит в бит",
    supportsAudio: false,
    russianSpeech: "none",
    durations: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["720p", "1080p"],
    aspectRatios: [],
    // fal.ai: за секунду результата
    price: { perSecond: { "720p": 0.1, "1080p": 0.15 } },
    provider: "fal",
    promptOptional: true,
    isNew: true,
  },
  {
    id: "fal-ai/kling-video/v3/standard/motion-control",
    name: "Kling Motion Control",
    vendor: "kuaishou",
    description:
      "Kling через fal.ai — переносит движения из вашего видео на персонажа с картинки: танец, жесты, мимику. Загрузите видео с движением и фото персонажа. Стандартное качество, дешевле Pro. Нужен ключ fal.ai в настройках.",
    modes: ["v2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [],
    resolutions: ["source"],
    aspectRatios: [],
    // fal.ai: $0.126 за секунду выходного видео
    price: { perSecond: { source: 0.126 } },
    provider: "fal",
    requiresCharacterImage: true,
    promptOptional: true,
    isNew: true,
  },
  {
    id: "fal-ai/kling-video/v3/pro/motion-control",
    name: "Kling Motion Control Pro",
    vendor: "kuaishou",
    description:
      "Kling через fal.ai — перенос движений из вашего видео на персонажа с картинки, режим Pro: выше качество сложных движений. Нужен ключ fal.ai в настройках.",
    modes: ["v2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [],
    resolutions: ["source"],
    aspectRatios: [],
    // fal.ai: $0.168 за секунду выходного видео
    price: { perSecond: { source: 0.168 } },
    provider: "fal",
    requiresCharacterImage: true,
    promptOptional: true,
    isNew: true,
  },

  // ===== Быстрые и дешёвые =====
  {
    id: "bytedance/seedance-2.0-fast",
    name: "Seedance 2.0 Fast",
    vendor: "bytedance",
    description: "ByteDance — быстрая и недорогая версия Seedance 2.0. Хорошая динамика и звук, до 720p. Без русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "9:21"],
    // video_tokens вернулся к $0.0000056 (аудит W49, +33%; в W34 дешевел с 0.0000056 до 0.0000042)
    price: { perSecond: { "480p": 0.0538, "720p": 0.121 } },
    isNew: true,
  },
  {
    id: "bytedance/seedance-2.0-mini",
    name: "Seedance 2.0 Mini",
    vendor: "bytedance",
    description: "ByteDance — самая дешёвая версия Seedance 2.0: из текста, стартового и конечного кадра, до 720p, со звуком. Без русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "9:21"],
    // video_tokens $0.0000035 (звук не влияет): 854×480×0.0234375×цена и 1280×720×0.0234375×цена
    price: { perSecond: { "480p": 0.0336, "720p": 0.0756 } },
    isNew: true,
  },
  {
    id: "bytedance/seedance-2.6",
    name: "Seedance 2.6",
    vendor: "bytedance",
    description: "ByteDance — преемник Seedance 2.5 (декабрь 2026): стабильнее движение, точнее следует промпту. Клипы 4–30 сек, стартовый и конечный кадр, от 720p до 4K, со звуком. Немного дороже 2.5. Русская озвучка не подтверждена.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["720p", "1080p", "4K"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W52: ширина×высота×0.0234375×цена токена (звук не влияет): 720p $0.0000117, 1080p $0.0000128,
    // 4K $0.0000052. Живой генерацией не проверялось, факт — из usage.cost
    price: { perSecond: { "720p": 0.2527, "1080p": 0.6221, "4K": 1.0109 } },
    isNew: true,
  },
  {
    id: "bytedance/seedance-2.6-flash",
    name: "Seedance 2.6 Flash",
    vendor: "bytedance",
    description: "ByteDance — быстрая и дешёвая Seedance 2.6 (22.12.2026): клипы 4–30 сек, стартовый и конечный кадр, 720p/1080p, со звуком. Вдвое-втрое дешевле Seedance 2.6. Русская озвучка не подтверждена.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W53: ширина×высота×0.0234375×цена токена (звук не влияет): 720p $0.0000047, 1080p $0.0000042.
    // Живой генерацией не проверялось, факт — из usage.cost
    price: { perSecond: { "720p": 0.1015, "1080p": 0.2041 } },
    isNew: true,
  },
  {
    id: "meta/muse-video-2",
    name: "Muse Video 2",
    vendor: "meta",
    description: "Meta — Muse Video 2 (16.12.2026): клипы 4–30 сек в 720p, звук генерируется всегда и входит в цену. В сервисе — только из текста. Русская озвучка не подтверждена. Может потребоваться подтверждение 18+ в аккаунте OpenRouter.",
    // supported_frame_images пуст: стартового кадра нет, картинки только референсами (input_references),
    // которых в обычном режиме формы нет. Задачи edit/extend (видео на вход) тоже не используем.
    modes: ["t2v"],
    supportsAudio: false,
    builtInAudio: true, // параметра generate_audio у модели нет
    russianSpeech: "partial",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["720p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W52: video_output_seconds_720p $0.08; входное видео — ещё $0.08/сек (не используем)
    price: { perSecond: { "720p": 0.08 } },
    isNew: true,
  },
  {
    id: "bytedance/seedance-2.5",
    name: "Seedance 2.5",
    vendor: "bytedance",
    description: "ByteDance — новое поколение Seedance для длинных историй: клипы до 30 сек, стартовый и конечный кадр, до 1080p, со звуком. Дороже Seedance 2.0 при том же разрешении. Без русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // video_tokens $0.0000107 (звук не влияет): 854×480×0.0234375×цена и 1280×720×0.0234375×цена;
    // 1080p (W49) — отдельный SKU $0.0000117: 1920×1080×0.0234375×цена
    price: { perSecond: { "480p": 0.1028, "720p": 0.2311, "1080p": 0.5686 } },
    isNew: true,
  },
  {
    id: "bytedance/seedance-2.5-flash",
    name: "Seedance 2.5 Flash",
    vendor: "bytedance",
    description: "ByteDance — быстрая и дешёвая Seedance 2.5 (ноябрь 2026): клипы до 30 сек, стартовый и конечный кадр, до 720p, со звуком. На треть дешевле Seedance 2.5. Без русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["480p", "720p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // video_tokens $0.000007 (звук не влияет): 854×480×0.0234375×цена и 1280×720×0.0234375×цена.
    // Живой вызов W48: t2v 4 сек 480p без звука — usage.cost $0.2718 (оценка $0.269)
    price: { perSecond: { "480p": 0.0673, "720p": 0.1512 } },
    isNew: true,
  },
  {
    id: "x-ai/grok-imagine-video-1.5",
    name: "Grok Imagine Video 1.5",
    vendor: "xai",
    description: "xAI — новое поколение Grok Imagine: лучше движение и физика, до 1080p. Из текста или из стартового кадра. На OpenRouter без звука.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "3:2", "2:3"],
    price: { perSecond: { "480p": 0.08, "720p": 0.14, "1080p": 0.25 } },
    isNew: true,
  },
  {
    id: "x-ai/grok-imagine-video-1.5-lite",
    name: "Grok Imagine Video 1.5 Lite",
    vendor: "xai",
    description: "xAI — облегчённая и быстрая версия Grok Imagine 1.5 (дистиллят): из текста или из стартового кадра, до 1080p, заметно дешевле. На OpenRouter без звука. Цена 1080p резко выше 720p.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p", "1080p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "3:2", "2:3"],
    // cents_per_video_output_second_*: 480p 2, 720p 3, 1080p 14; cents_per_image_input 1 —
    // плоская доплата за стартовый кадр, в оценку за секунду не входит
    price: { perSecond: { "480p": 0.02, "720p": 0.03, "1080p": 0.14 } },
    isNew: true,
  },
  {
    id: "x-ai/grok-imagine-video",
    name: "Grok Imagine Video",
    vendor: "xai",
    description: "xAI — быстрая и дешёвая генерация коротких клипов, с поддержкой i2v. Без русской озвучки.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ["480p", "720p"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "3:2", "2:3"],
    price: { perSecond: { "480p": 0.05, "720p": 0.07 } },
  },
  {
    id: "heygen/heygen-video-1",
    name: "HeyGen Video",
    vendor: "heygen",
    description: "HeyGen — универсальная видеомодель: из текста или стартового кадра, клипы 5–30 сек, до 2K. Звук (диалоги, фон, эффекты) генерируется всегда и не отключается. Русская озвучка не подтверждена — лучше проверить.",
    modes: ["t2v", "i2v"],
    supportsAudio: false,
    builtInAudio: true,
    russianSpeech: "partial",
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    resolutions: ["480p", "768p", "1080p", "2K"],
    aspectRatios: ["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"],
    // W51: HeyGen снизил тарифы — duration_seconds_480p $0.02, _768p $0.035, _1080p $0.075, _2k $0.075
    // (было 0.036/0.10/0.10); long_duration_* теперь равны обычным. reference_duration_seconds_*
    // (с референсами) дороже, плюс reference_input_images $0.04 — в оценку за секунду не входит.
    // Раз «длинный» тариф сравнялся с обычным, длительности расширены до 30 сек (supported_durations).
    price: { perSecond: { "480p": 0.02, "768p": 0.035, "1080p": 0.075, "2K": 0.075 } },
    isNew: true,
  },
  {
    id: "tbc/mischief-2",
    name: "mischief 2",
    vendor: "tbc",
    description: "The Biological Computing Co. — вторая версия (21.12.2026), быстрый и дешёвый вариант MiniMax H3: из текста или стартового/конечного кадра, клипы 5/10/15 сек, 768p, 16:9 или 9:16, со звуком. $0.02/сек. Русская озвучка не подтверждена.",
    modes: ["t2v", "i2v"],
    supportsAudio: true,
    russianSpeech: "none",
    durations: [5, 10, 15],
    resolutions: ["768p"],
    aspectRatios: ["16:9", "9:16"],
    // W53: cents_per_video_output_second_768p 2 (звук не влияет). Живой генерацией не проверялось
    price: { perSecond: { "768p": 0.02 } },
    isNew: true,
  },
  {
    id: "tbc/mischief-1",
    name: "mischief 1",
    vendor: "tbc",
    description: "The Biological Computing Co. — экспериментальная модель (октябрь 2026). ТОЛЬКО из стартового кадра, клипы 3 или 5 сек, 16:9, без звука. Самая дешёвая: от $0.005/сек.",
    modes: ["i2v"],
    supportsAudio: false,
    russianSpeech: "none",
    durations: [3, 5],
    resolutions: ["480p", "720p"],
    aspectRatios: ["16:9"],
    // cents_per_video_output_second_480p 0.5, _720p 1. Живой вызов W45: i2v 3 сек 480p — usage.cost $0.015;
    // без frame_images — 400 «requires exactly one frame_images entry with frame_type first_frame»
    price: { perSecond: { "480p": 0.005, "720p": 0.01 } },
    isNew: true,
  },
]

/**
 * Снимок сырых `pricing_skus` OpenRouter, из которых выведены цены `price` выше
 * (июль 2026). Используется ТОЛЬКО аудитом дрейфа (registry-audit): если живые SKU
 * разойдутся с этим снимком — провайдер поменял цены и `price` пора пересчитать.
 * ❗ При обновлении цен обновляйте и этот снимок (иначе аудит будет ложно молчать).
 */
export const VIDEO_PRICING_SKUS: Record<string, Record<string, number>> = {
  "bytedance/seedance-2.0": {
    video_tokens: 0.000007, video_tokens_4k: 0.000004, video_tokens_1080p: 0.0000077,
    video_tokens_without_audio: 0.000007, video_tokens_with_video_input: 0.0000043,
    video_tokens_4k_with_video_input: 0.0000024, video_tokens_1080p_with_video_input: 0.0000047,
  },
  "alibaba/happyhorse-1.1": { duration_seconds_720p: 0.0988, duration_seconds_1080p: 0.1278 },
  "alibaba/happyhorse-1.0": { duration_seconds_720p: 0.0988, duration_seconds_1080p: 0.1694 },
  "google/veo-3.1": {
    duration_seconds_with_audio: 0.4, duration_seconds_with_audio_4k: 0.6,
    duration_seconds_without_audio: 0.2, duration_seconds_without_audio_4k: 0.4,
  },
  "google/veo-3.1-fast": {
    duration_seconds_with_audio: 0.12, duration_seconds_with_audio_4k: 0.3, duration_seconds_with_audio_720p: 0.1,
    duration_seconds_without_audio: 0.1, duration_seconds_without_audio_4k: 0.25, duration_seconds_without_audio_720p: 0.08,
  },
  "google/veo-3.1-lite": {
    duration_seconds_with_audio: 0.08, duration_seconds_without_audio: 0.05,
    duration_seconds_with_audio_720p: 0.05, duration_seconds_without_audio_720p: 0.03,
  },
  "minimax/hailuo-3": { duration_seconds: 0.13, reference_images: 0.04 },
  "minimax/hailuo-2.3": { duration_seconds: 0.0817 },
  "runway/gen-4.5": { cents_per_second_output: 12 },
  "black-forest-labs/flux-3-video": {
    cents_per_second_output: 15,
    cents_per_second_output_720p: 15, cents_per_second_output_1080p: 24,
    cents_per_second_output_2k: 28, cents_per_second_output_4k: 41,
    cents_per_second_video_continuation_720p: 21, cents_per_second_video_continuation_1080p: 27,
    cents_per_second_video_continuation_2k: 31, cents_per_second_video_continuation_4k: 45,
  },
  "alibaba/wan-3.0": {
    duration_seconds_480p: 0.05, duration_seconds_720p: 0.1, duration_seconds_1080p: 0.2,
    input_video_seconds_480p: 0.05, input_video_seconds_720p: 0.1, input_video_seconds_1080p: 0.2,
  },
  "bytedance/seedance-2.0-fast": { video_tokens: 0.0000056, video_tokens_without_audio: 0.0000056, video_tokens_with_video_input: 0.0000033 },
  "x-ai/grok-imagine-video": {
    cents_per_image_input: 0.2, cents_per_video_output_second_480p: 5, cents_per_video_output_second_720p: 7,
  },
  "x-ai/grok-imagine-video-1.5": {
    cents_per_image_input: 1, cents_per_video_output_second_480p: 8,
    cents_per_video_output_second_720p: 14, cents_per_video_output_second_1080p: 25,
  },
  "x-ai/grok-imagine-video-1.5-lite": {
    cents_per_image_input: 1, cents_per_video_output_second_480p: 2,
    cents_per_video_output_second_720p: 3, cents_per_video_output_second_1080p: 14,
  },
  "minimax/hailuo-3-max": { duration_seconds: 0.08, duration_seconds_480p: 0.05, duration_seconds_768p: 0.08 },
  "alibaba/wan-3.0-prime": {
    duration_seconds_480p: 0.068, duration_seconds_720p: 0.14, duration_seconds_1080p: 0.28,
    input_video_seconds_480p: 0.068, input_video_seconds_720p: 0.14, input_video_seconds_1080p: 0.28,
  },
  "bytedance/seedance-2.0-mini": { video_tokens: 0.0000035, video_tokens_without_audio: 0.0000035, video_tokens_with_video_input: 0.0000021 },
  "bytedance/seedance-2.5": {
    video_tokens: 0.0000107, video_tokens_without_audio: 0.0000107, video_tokens_with_video_input: 0.0000064,
    video_tokens_1080p: 0.0000117, video_tokens_1080p_with_video_input: 0.000007,
  },
  "bytedance/seedance-2.5-flash": { video_tokens: 0.000007, video_tokens_without_audio: 0.000007, video_tokens_with_video_input: 0.0000043 },
  "runway/aleph-2": { cents_per_second_output: 28, minimum_cents_per_generation: 56 },
  "heygen/heygen-video-1": {
    duration_seconds_480p: 0.02, duration_seconds_768p: 0.035, duration_seconds_1080p: 0.075, duration_seconds_2k: 0.075,
    long_duration_seconds_480p: 0.02, long_duration_seconds_768p: 0.035, long_duration_seconds_1080p: 0.075, long_duration_seconds_2k: 0.075,
    reference_duration_seconds_480p: 0.025, reference_duration_seconds_768p: 0.05, reference_duration_seconds_1080p: 0.08, reference_duration_seconds_2k: 0.095,
    long_reference_duration_seconds_480p: 0.025, long_reference_duration_seconds_768p: 0.05, long_reference_duration_seconds_1080p: 0.08, long_reference_duration_seconds_2k: 0.095,
    reference_input_images: 0.04,
  },
  "bytedance/seedance-2.6": {
    video_tokens: 0.0000117, video_tokens_without_audio: 0.0000117, video_tokens_with_video_input: 0.000007,
    video_tokens_1080p: 0.0000128, video_tokens_1080p_with_video_input: 0.0000077,
    video_tokens_4k: 0.0000052, video_tokens_4k_with_video_input: 0.0000032,
  },
  "meta/muse-video-2": { video_input_seconds: 0.08, video_output_seconds_720p: 0.08 },
  "tbc/mischief-1": { cents_per_video_output_second_480p: 0.5, cents_per_video_output_second_720p: 1 },
  "tbc/mischief-2": { cents_per_video_output_second_768p: 2 },
  "bytedance/seedance-2.6-flash": {
    video_tokens: 0.0000047, video_tokens_without_audio: 0.0000047, video_tokens_with_video_input: 0.0000028,
    video_tokens_1080p: 0.0000042, video_tokens_1080p_with_video_input: 0.0000025,
  },
  "alibaba/happywan": {
    duration_seconds_480p: 0.05, duration_seconds_720p: 0.1, duration_seconds_1080p: 0.2,
    input_video_seconds_480p: 0.05, input_video_seconds_720p: 0.1, input_video_seconds_1080p: 0.2,
  },
  "alibaba/happywan-prime": {
    duration_seconds_480p: 0.068, duration_seconds_720p: 0.14, duration_seconds_1080p: 0.28,
    duration_seconds_4k: 0.51, duration_seconds_4k_hdr: 0.59,
    input_video_seconds_480p: 0.0408, input_video_seconds_720p: 0.084, input_video_seconds_1080p: 0.168,
    input_video_seconds_4k: 0.31,
  },
  "black-forest-labs/flux-3-1-video": {
    cents_per_second_output_low_720p: 10, cents_per_second_output_high_720p: 12,
    cents_per_second_output_low_1080p: 20, cents_per_second_output_high_1080p: 22,
    cents_per_second_output_low_2k: 26, cents_per_second_output_high_2k: 28,
    cents_per_second_output_low_4k: 39, cents_per_second_output_high_4k: 41,
    cents_per_second_reference_low_720p: 11, cents_per_second_reference_high_720p: 13,
    cents_per_second_reference_low_1080p: 21, cents_per_second_reference_high_1080p: 23,
    cents_per_second_reference_low_2k: 28, cents_per_second_reference_high_2k: 30,
    cents_per_second_reference_low_4k: 42, cents_per_second_reference_high_4k: 44,
  },
  "google/gemini-omni-1.2-flash": {
    duration_seconds_with_audio: 0.104256, duration_seconds_with_audio_4k: 0.208512,
    duration_seconds_with_audio_360p: 0.023172, duration_seconds_with_audio_720p: 0.069504,
  },
}

/** Цветовая маркировка вендоров для UI */
export const VIDEO_VENDOR_COLORS: Record<VideoVendor, { dot: string; text: string; label: string }> = {
  google:    { dot: "bg-blue-400", text: "text-blue-300", label: "Google" },
  openai:    { dot: "bg-emerald-400", text: "text-emerald-300", label: "OpenAI" },
  xai:       { dot: "bg-violet-400", text: "text-violet-300", label: "xAI" },
  bytedance: { dot: "bg-rose-400", text: "text-rose-300", label: "ByteDance" },
  kuaishou:  { dot: "bg-orange-400", text: "text-orange-300", label: "Kuaishou" },
  minimax:   { dot: "bg-cyan-400", text: "text-cyan-300", label: "MiniMax" },
  alibaba:   { dot: "bg-amber-400", text: "text-amber-300", label: "Alibaba" },
  runway:    { dot: "bg-fuchsia-400", text: "text-fuchsia-300", label: "Runway" },
  bfl:       { dot: "bg-lime-400", text: "text-lime-300", label: "Black Forest Labs" },
  heygen:    { dot: "bg-pink-400", text: "text-pink-300", label: "HeyGen" },
  tbc:       { dot: "bg-teal-400", text: "text-teal-300", label: "TBC" },
  meta:      { dot: "bg-indigo-400", text: "text-indigo-300", label: "Meta" },
}

/** Подписи/цвета для индикатора русской озвучки */
export const RUSSIAN_SPEECH_INFO: Record<RussianSpeech, { label: string; short: string; dot: string; text: string }> = {
  good:    { label: "Озвучивает на русском", short: "RU озвучка", dot: "bg-emerald-400", text: "text-emerald-300" },
  partial: { label: "Русская озвучка частично — лучше проверить", short: "RU частично", dot: "bg-amber-400", text: "text-amber-300" },
  none:    { label: "Озвучивает не на русском (англ/кит)", short: "не RU", dot: "bg-neutral-500", text: "text-neutral-500" },
}

/** Модель по умолчанию — топ качества при адекватной цене */
export const DEFAULT_VIDEO_MODEL = "bytedance/seedance-2.0"

export function getVideoModel(id: string): VideoModel | null {
  return VIDEO_MODELS.find((m) => m.id === id) || null
}

/** Модель принимает исходное видео («видео → видео») */
export function isV2VModel(model: VideoModel): boolean {
  return model.modes.includes("v2v")
}

export function isA2VModel(model: VideoModel): boolean {
  return model.modes.includes("a2v")
}

/** Модель вызывается через fal.ai (доступна только при активном ключе fal) */
export function isFalModel(model: VideoModel): boolean {
  return model.provider === "fal"
}

/** Провайдер модели (OpenRouter по умолчанию) */
export function videoModelProvider(model: VideoModel): VideoApiProvider {
  return model.provider ?? "openrouter"
}

/**
 * Модели для выбранного режима формы: «видео → видео» — только v2v, обычный
 * режим — только t2v/i2v. fal-модели скрыты, пока нет ключа fal.
 */
export function modelsForMode(
  mode: "generate" | "v2v" | "a2v",
  opts: { hasFalKey: boolean } = { hasFalKey: false },
): VideoModel[] {
  return VIDEO_MODELS.filter((m) => {
    if (isFalModel(m) && !opts.hasFalKey) return false
    if (mode === "v2v") return isV2VModel(m)
    if (mode === "a2v") return isA2VModel(m)
    return m.modes.some((x) => x === "t2v" || x === "i2v")
  })
}

/** Поддерживает ли модель image-to-video (референс-кадр) */
export function supportsImageToVideo(id: string): boolean {
  return getVideoModel(id)?.modes.includes("i2v") ?? false
}

/**
 * Дефолтные значения параметров для модели.
 * Звук включён по умолчанию для всех моделей, которые его умеют: разница в цене
 * минимальна, а забыть включить и получить немое видео — обидно. Для моделей без
 * звука остаётся `false`.
 */
export function defaultVideoParams(model: VideoModel): {
  duration: number
  resolution: string
  aspect_ratio: string
  generate_audio: boolean
} {
  return {
    duration: model.durations.includes(5) ? 5 : (model.durations[0] ?? 0),
    resolution: model.resolutions.includes("720p") ? "720p" : (model.resolutions[0] ?? ""),
    aspect_ratio: model.aspectRatios.includes("16:9") ? "16:9" : (model.aspectRatios[0] ?? ""),
    generate_audio: model.supportsAudio,
  }
}

/**
 * Эффективная цена за секунду для выбранного разрешения и режима звука.
 * Если разрешение не задано/не найдено — берём максимум из таблицы (консервативно,
 * чтобы не занизить). Для «от $X/сек» в списке моделей есть videoPriceFrom.
 */
export function videoPricePerSecond(
  model: VideoModel,
  resolution?: string,
  audio = false
): number {
  const table =
    audio && model.price.perSecondAudio ? model.price.perSecondAudio : model.price.perSecond
  if (resolution && table[resolution] != null) return table[resolution]
  const values = Object.values(table)
  return values.length ? Math.max(...values) : 0
}

/** Минимальная цена за секунду среди разрешений — для «от $X/сек» в списке моделей */
export function videoPriceFrom(model: VideoModel): number {
  const values = Object.values(model.price.perSecond)
  return values.length ? Math.min(...values) : 0
}

/**
 * Оценка стоимости клипа (USD) с учётом разрешения и звука.
 * Точная сумма всё равно берётся из `usage.cost` OpenRouter после генерации —
 * это оценка ДО запуска и пред-проверка лимитов.
 */
export function estimateVideoCost(
  model: VideoModel,
  opts: { durationSeconds: number; resolution?: string; audio?: boolean }
): number {
  const raw = videoPricePerSecond(model, opts.resolution, opts.audio) * opts.durationSeconds
  const min = model.price.minPerGeneration
  return min != null && opts.durationSeconds > 0 ? Math.max(raw, min) : raw
}

/**
 * Оценка стоимости «видео → видео»: длительность результата = длительности
 * исходника, поэтому цена = секунды исходника × цена за секунду (но не меньше
 * минимальной платы за генерацию). Точная сумма берётся из `usage.cost`.
 */
export function estimateV2VCost(model: VideoModel, sourceSeconds: number): number {
  if (!(sourceSeconds > 0)) return 0
  return estimateVideoCost(model, { durationSeconds: sourceSeconds })
}

/**
 * Будет ли у результата звук: модели с переключателем — по «Со звуком»,
 * у моделей со встроенным звуком — всегда. От этого зависит, можно ли заказать
 * автопереозвучку для текст/картинка → видео.
 */
export function modelProducesAudio(model: VideoModel, generateAudio: boolean): boolean {
  return model.supportsAudio ? generateAudio : Boolean(model.builtInAudio)
}
