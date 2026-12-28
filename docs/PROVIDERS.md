# MediaGenerator — Провайдеры и модели

> Актуально на: декабрь 2026 (аудит 2026-W53)

---

## 1. OpenAI

**Endpoint:** `POST https://api.openai.com/v1/images/generations`

### Модели

| Модель | ID | Цена (1024x1024, medium) |
|--------|----|--------------------------|
| GPT Image 2 | `gpt-image-2` | $0.053 |
| ~~GPT Image 1.5~~ | ~~`gpt-image-1.5`~~ | отключена 01.12.2026, убрана (W49) |
| ~~GPT Image 1 Mini~~ | ~~`gpt-image-1-mini`~~ | отключена 01.12.2026, убрана (W49) |

> `gpt-image-2` (флагман, апр 2026) — лучшее качество и кириллица, но **не**
> поддерживает прозрачный фон (только opaque/auto). Для прозрачного фона —
> `gpt-image-1.5`. ~~`gpt-image-1`~~ отключена 23.10.2026 и убрана из реестра (W44).
>
> ⚠️ **Все три старые image-модели OpenAI отключаются в этом году** (уточнено в
> аудите 2026-W30 по developers.openai.com/api/docs/deprecations):
>
> | Модель | Отключение | Замена |
> |--------|-----------|--------|
> | `gpt-image-1` | **23.10.2026** ✅ отключена, убрана (W44) | `gpt-image-2.5-sunburst` / `-flare` |
> | `gpt-image-1.5` | **01.12.2026** ✅ убрана (W49) | `gpt-image-2.6-sunburst` / `-flare` (W46) |
> | `gpt-image-1-mini` | **01.12.2026** ✅ убрана (W49) | `gpt-image-2.6-sunburst` / `-flare` (W46) |
> | `gpt-image-2` (+ снапшот `-2026-04-21`) | **10.02.2027** (объявлено 10.11.2026, W48) | `gpt-image-2.6-sunburst` / `-flare` |
>
> (W44: OpenAI теперь рекомендует замену `gpt-image-2.5-*`, а не `gpt-image-2`. У нас 2.5 доступна
> через OpenRouter (`openai/gpt-image-2.5-*`); прямой OpenAI-вариант не заведён — цена по токенам
> ($30/1М выходных image-токенов). W46: OpenRouter заявляет `background: transparent` у `gpt-image-2.5-*`
> и `2.6-*`, но наш спек этот параметр пока не передаёт. **W47: заведено** — у Images-API моделей с
> `transparentBackground` (GPT Image 2.5/2.6, Seedream 5.0 Pro/Flash и 5.5, Riverflow 2.5/2.6) в форме есть «Фон»
> opaque/transparent, адаптер передаёт `background`. Живой вызов: `gpt-image-2.6-flare` и `seedream-5-5` отдают PNG RGBA,
> 54% и 82% пикселей полностью прозрачны. Прозрачный фон после 01.12 не пропадёт.)
>
> ~~`gpt-image-2` — единственная без даты отключения.~~ W48: OpenAI объявил отключение 10.02.2027 (см. таблицу). ❗ Но она НЕ умеет прозрачный
> фон, а `gpt-image-1.5`/`gpt-image-1` умеют — то есть после 01.12.2026 у нас
> **пропадёт прозрачный фон** как возможность (сверено: `background:
> ["opaque","transparent"]` есть ровно у этих трёх и ни у кого больше).
> Нужно заранее решить: искать замену среди других провайдеров или убирать
> опцию из UI. Даты продублированы в `description`
> моделей в `seed-models.ts`, чтобы их видел пользователь в селекторе.
> `dall-e-2`/`dall-e-3` уже отключены (12.05.2026) — в реестре их нет.

### Параметры

| Параметр | Значения |
|----------|----------|
| `size` | 1024x1024, 1536x1024, 1024x1536, 1792x1024, 1024x1792 |
| `quality` | low, medium, high |
| `output_format` | png, jpeg, webp |
| `background` | opaque, transparent |
| `n` | 1-10 |

**Важно:** GPT Image модели НЕ поддерживают `response_format: "b64_json"` — base64 возвращается по умолчанию. Параметр `response_format` нужен только для DALL-E.

### Ценообразование (за изображение)

| Модель | Low | Medium | High |
|--------|-----|--------|------|
| gpt-image-2 (1024) | $0.006 | $0.053 | $0.211 |
| gpt-image-2 (wide) | $0.009 | $0.080 | $0.317 |
| gpt-image-1.5 (1024) | $0.009 | $0.034 | $0.133 |
| gpt-image-1.5 (wide) | $0.013 | $0.050 | $0.200 |
| gpt-image-1-mini (1024) | $0.005 | $0.011 | $0.036 |
| gpt-image-1-mini (wide) | $0.006 | $0.015 | $0.052 |

---

## 2. xAI (Grok)

**Endpoint:** `POST https://api.x.ai/v1/images/generations`

### Модели

| Модель | ID | Цена |
|--------|----|------|
| Grok Imagine | `grok-imagine-image` | $0.02/изобр. |
| Grok Imagine 2.0 | `grok-imagine-image-2.0` | $0.04/изобр. |
| ~~Grok Imagine Quality~~ | ~~`grok-imagine-image-quality`~~ | выведена xAI 02.11.2026, убрана (W49) |

> `grok-imagine-image-pro` выведен из эксплуатации 15.05.2026 (алиас на `-quality`).
> W49: `grok-imagine-image-quality` выведена 02.11.2026 (docs.x.ai migration guide), оба слага
> редиректят на `grok-imagine-image-2.0` с `quality: low` — дубль 2.0, из сида убрана, строка
> `model_registry` гасится через `RETIRED_XAI_MODELS`.

### Параметры

| Параметр | Значения |
|----------|----------|
| `aspect_ratio` | 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 2:1, 1:2 |
| `resolution` | 1k, 2k |
| `n` | 1-10 |
| `response_format` | b64_json, url |

---

## 3. OpenRouter (агрегатор)

**Endpoints:**
- `POST https://openrouter.ai/api/v1/chat/completions` — chat completions с `modalities: ["image"]` (или `["image","text"]`). Так работают модели из таблицы «Модели» ниже (Gemini, GPT-5 Image, FLUX.2, Seedream 4.5).
- `POST https://openrouter.ai/api/v1/images` — выделенный Images API (окт 2026). Через него ходят **все остальные** модели (таблица «Images API» ниже): часть из них (FLUX.3, Recraft V4 и др.) через chat/completions отвечает 400 `is an image generation model and cannot be used with the chat/completions endpoint`.

Выбор эндпоинта — `usesImagesApi()` в `src/lib/providers/openrouter.ts`: модель из набора `CHAT_COMPLETIONS_MODELS` идёт в chat, всё остальное — в Images API.

### Модели

| Модель | ID | Цена ~  |
|--------|----|---------|
| Gemini 3.1 Flash Image (Nano Banana 2) | `google/gemini-3.1-flash-image` | $0.067 |
| Gemini 3.1 Flash Lite Image (Nano Banana 2 Lite) | `google/gemini-3.1-flash-lite-image` | $0.034 |
| Gemini 3 Pro Image | `google/gemini-3-pro-image` | $0.08 |
| Gemini 2.5 Flash Image ⚠️ off 02.10.2026 | `google/gemini-2.5-flash-image` | $0.039 |
| ~~GPT-5 Image~~ | ~~`openai/gpt-5-image`~~ | пропала с OpenRouter, убрана (W52) |
| GPT-5.4 Image 2 | `openai/gpt-5.4-image-2` | $0.12 |
| FLUX.2 Pro | `black-forest-labs/flux.2-pro` | $0.03 |
| FLUX.2 Max | `black-forest-labs/flux.2-max` | $0.07 |
| FLUX.2 Flex | `black-forest-labs/flux.2-flex` | $0.06 |
| Seedream 4.5 | `bytedance-seed/seedream-4.5` | $0.04 |

> ⚠️ FLUX.2 (`black-forest-labs/flux.2-*`) и Seedream (`bytedance-seed/seedream-4.5`)
> работают на OpenRouter по прямому slug, но **не входят** в дефолтный список
> `?output_modalities=image` (его дёргает `listModels` / авто-обнаружение), поэтому
> зафиксированы в `seed-models.ts` вручную. Проверено через
> `GET /api/v1/models/{slug}/endpoints` (HTTP 200, status 0) — июнь 2026.
> FLUX.2 также доступен напрямую через провайдер BFL (раздел ниже).

> 🔎 **Аудит 2026-W35: дедлайн отключения `gemini-2.5-flash-image` — 02.10.2026.**
> Google подтвердил дату вывода (changelog Gemini API): 2 октября 2026 модель
> отключается, преемник — Nano Banana 2 / Lite (`gemini-3.1-flash-image[-lite]`).
> На дату аудита (24.08) модель ещё жива на OpenRouter и у прямого Google. В
> описания реестра (`seed-models.ts`, обе записи, и `cover-models.ts`) добавлена
> пометка ⚠️. После 02.10 крон `model-check` поймает её исчезновение из `/models`
> — тогда убрать записи из `seed-models.ts`, `cover-models.ts`, `capabilities.ts`
> и `image-edit-dialog.tsx`.

> 🔎 **Аудит 2026-W33: FLUX 3 частично открылась — видео поехало, картинка ещё нет.**
> BFL анонсировала FLUX 3 (23.07.2026, W32) как закрытый ранний доступ. К W33
> **видеочасть уже живёт на OpenRouter** — `black-forest-labs/flux-3-video`
> (канонический слаг `-20260804`, в `/videos/models`), добавлена в `video-models.ts`
> (см. раздел «Видео»). А вот **image-часть FLUX 3 всё ещё без публичного API**:
> `GET /models/black-forest-labs/flux.3-pro|flux.3/endpoints` → 404 (проверено W33).
> Поэтому в image-реестре (`seed-models.ts`) по-прежнему только FLUX.2
> (pro/max/flex/klein) — без дат отключения. Вернуться к FLUX.3 image, когда откроют.

> ⚠️ **Gemini image — preview → GA (миграция завершена):** OpenRouter-записи
> `seed-models.ts` **полностью на GA-id** — `google/gemini-3.1-flash-image` (Nano
> Banana 2) и `google/gemini-3-pro-image` (Nano Banana Pro). Flash мигрировали
> раньше, Pro — последним (задача из аудита W29, применена поверх main отдельным
> коммитом). У **прямого Google API** (провайдер `google`) записи и так на GA-id
> (GA с 28.05.2026). Старые `-preview`-строки в `model_registry` деактивируются
> идемпотентно при сидинге через `RETIRED_OPENROUTER_MODELS` (см. `actions/models.ts`).
>
> Preview-slug'и у прямого Google API отключены **25.06.2026**; на OpenRouter они
> ещё отвечали 200 на 20.07.2026 (проверено `endpoints`), но зависеть от них
> незачем — в реестре не используются. Ключи `*-preview` в таблицах цен
> (`cost-calculator.ts`, `google.ts`) оставлены как безвредный фолбэк для старых
> строк registry. `gemini-2.5-flash-image` (GA) жив на обоих — дедлайн отключения
> **02.10.2026** (мигрировать на 3.1-flash); дата перепроверена в W30, не изменилась.
> ❗ В таблице депрекейшенов Google заменой всё ещё указан `gemini-3.1-flash-image-preview`,
> который сам отключён 25.06.2026 — строка у Google протухла, реальная цель — GA
> `gemini-3.1-flash-image` (у нас уже он). Imagen (`imagen-4.0-*`, отключение
> 17.08.2026) в проекте не используется — проверено grep'ом.

### Images API — модели, добавленные 2026-10-07

Источник правды — `src/lib/providers/openrouter-image-models.ts` (спецификации; из них строятся сид,
`cost-calculator.ts`, карта правок `capabilities.ts` и бейдж «Новинка»). Параметры и цены сверены с
`GET /api/v1/images/models` и `GET /api/v1/images/models/{slug}/endpoints`.

| Модель | ID | Цена за изобр. | Размеры | Референс (правка) |
|--------|----|----------------|---------|-------------------|
| MAI-Image 2.7 (W48) | `microsoft/mai-image-2.7` | $0.035 | — | да |
| MAI-Image 2.7 Flash (W48) | `microsoft/mai-image-2.7-flash` | $0.0103 | — | да |
| Seedream 5.5 (W47) | `bytedance-seed/seedream-5-5` | 1K $0.02 / 2K $0.035 | 1K/2K | да |
| MiniMax H3 Image (W47) | `minimax/minimax-h3-image` | ~$0.025 (токены) | 1K/2K | да |
| Recraft V4.1 Flash v2 (W47) | `recraft/recraft-v4.1-flash-v2` | $0.007 | — | нет |
| GPT Image 2.6 Sunburst (W46) | `openai/gpt-image-2.6-sunburst` | $0.12 | — | да |
| GPT Image 2.6 Flare (W46) | `openai/gpt-image-2.6-flare` | $0.12 | — | да |
| GPT Image 2.5 Sunburst | `openai/gpt-image-2.5-sunburst` | $0.12 | — | да |
| GPT Image 2.5 Flare | `openai/gpt-image-2.5-flare` | $0.12 | — | да |
| FLUX.3 Image | `black-forest-labs/flux-3-image` | 1K $0.048 / 2K $0.1 / 4K $0.607 | 1K/2K/4K | да |
| FLUX 3.1 Image (W50) | `black-forest-labs/flux-3-1-image` | high: 1K $0.015 / 2K $0.03 / 4K $0.14 (low: $0.0075 / $0.02 / $0.055) | 1K/2K/4K | да |
| FLUX.3 Image Klein (W43) | `black-forest-labs/flux-3-image-klein` | 1K $0.009 / 2K $0.014 / 4K $0.036 | 1K/2K/4K | да |
| Seedream 5.0 Pro | `bytedance-seed/seedream-5-0-pro` | 1K $0.045 / 2K $0.09 | 1K/2K | да |
| Seedream 5.0 Lite | `bytedance-seed/seedream-5-0-lite` | $0.035 | 2K/4K | да |
| Seedream 5.0 Flash | `bytedance-seed/seedream-5-0-flash` | $0.018 | 1K/2K | да |
| Grok Imagine Image 2.0 | `x-ai/grok-imagine-image-2.0` | 1K $0.06 / 2K $0.08 | 1K/2K | да |
| Nano Banana 2.1 | `google/gemini-nano-banana-2.1` | 1K $0.034 / 2K $0.051 / 4K $0.113 | 1K/2K/4K | да |
| Nano Banana 3 (W51) | `google/gemini-nano-banana-3` | 1K $0.034 / 2K $0.051 / 4K $0.113 (8K ~$0.34 не выводим) | 1K/2K/4K | да |
| Qwen Image 3 | `qwen/qwen-image-3` | 1K $0.03 / 2K $0.03 | 1K/2K | да |
| Qwen Image 3 Pro | `qwen/qwen-image-3-pro` | 1K $0.04 / 2K $0.075 | 1K/2K | да |
| Qwen Image 2.1 Turbo (W43) | `qwen/qwen-image-2.1-turbo` | $0.0184 | 1K/2K | да |
| Recraft V4 | `recraft/recraft-v4` | $0.04 | — | да |
| Recraft V4 Pro | `recraft/recraft-v4-pro` | $0.25 | — | да |
| Recraft V4 Вектор (SVG) | `recraft/recraft-v4-vector` | $0.08 | — | да |
| Recraft V4 Pro Вектор (SVG) | `recraft/recraft-v4-pro-vector` | $0.3 | — | да |
| Recraft V4.1 | `recraft/recraft-v4.1` | $0.035 | — | да |
| Recraft V4.1 Flash | `recraft/recraft-v4.1-flash` | $0.007 | — | нет |
| Recraft V4.1 Pro | `recraft/recraft-v4.1-pro` | $0.21 | — | да |
| Recraft V4.1 Utility | `recraft/recraft-v4.1-utility` | $0.035 | — | да |
| Recraft V4.1 Utility Pro | `recraft/recraft-v4.1-utility-pro` | $0.21 | — | да |
| Recraft V4.1 Вектор (SVG) | `recraft/recraft-v4.1-vector` | $0.08 | — | да |
| Recraft V4.1 Pro Вектор (SVG) | `recraft/recraft-v4.1-pro-vector` | $0.3 | — | да |
| MAI-Image 2.6 | `microsoft/mai-image-2.6` | $0.039 | — | да |
| MAI-Image 2.6 Flash | `microsoft/mai-image-2.6-flash` | $0.0195 | — | да |
| Krea 2 Large | `krea/krea-2-large` | $0.06 | — | да |
| Krea 2 Medium | `krea/krea-2-medium` | $0.03 | — | да |
| Krea 2 Medium Turbo | `krea/krea-2-medium-turbo` | $0.015 | — | да |
| Meta Muse Image | `meta/muse-image` | $0.01 | — | да |
| Meta Muse Image 2 (W52) | `meta/muse-image-2` | $0.01 | 1K/2K/4K | да |
| Hy Image 3.5 (preview) | `tencent/hy-image-v3.5-preview` | 1K $0.024 / 2K $0.096 | 1K/2K | да |
| Riverflow V2 Fast | `sourceful/riverflow-v2-fast` | 1K $0.02 / 2K $0.04 | 1K/2K | да |
| Riverflow V2 Pro | `sourceful/riverflow-v2-pro` | 1K $0.15 / 2K $0.15 / 4K $0.33 | 1K/2K/4K | да |
| Riverflow V2.5 Fast | `sourceful/riverflow-v2.5-fast` | 1K $0.019 / 2K $0.021 | 1K/2K | да |
| Riverflow V2.5 Pro | `sourceful/riverflow-v2.5-pro` | 1K $0.13 / 2K $0.15 / 4K $0.17 | 1K/2K/4K | да |
| Riverflow V2.6 Pro | `sourceful/riverflow-v2.6-pro` | 1K $0.13 / 2K $0.15 / 4K $0.17 (факт 1K $0.151) | 1K/2K/4K | да |
| Riverflow V2.7 Pro (W53) | `sourceful/riverflow-v2.7-pro` | 1K $0.13 / 2K $0.15 / 4K $0.17 | 1K/2K/4K | да |

Запрос: `{ model, prompt, n: 1, aspect_ratio?, resolution?, quality?, output_format?, input_references? }`
(`image_size` формы → `resolution`, `0.5K` → `512`). Ответ: `data[].b64_json` + `media_type`, `usage.cost`.
- Адаптер делает **`count` параллельных запросов с `n=1`** (многие модели принимают только 1 и режут `n>1`),
  при частичном отказе возвращает удавшиеся и считает деньги только за них.
- Сумма списания берётся из `usage.cost`; цена реестра — оценка для формы и лимитов.
  Если `usage.cost` нет — оценка реестра.
- Векторные модели (`*-vector`) получают `output_format: "svg"`, результат хранится как SVG.
- Правка (`/api/edit` и вложение в форме генерации) идёт в `input_references` как data-URI.
- Реальные размеры берутся из заголовка файла (`image-meta.ts`).

Живая проверка 07.10.2026 (Images API, 1:1): Seedream 5.0 Lite $0.035 (2048×2048 даже при `1K` —
у модели минимум 2K), Krea 2 Medium Turbo $0.015, Hy Image 3.5 1K $0.024 (15000 токенов),
MAI-Image 2.6 Flash $0.0195 (1024 токена на изображение), FLUX.3 Image 1K списал **$0.024** при прайсе
$0.048 (OpenRouter сейчас даёт скидку 50%). Цены Gemini-подобных (`Nano Banana 2.1`), `Hy 2K`, `GPT Image 2.5`,
`MAI 2.5/2.5 Pro` и `Krea Large/Medium`, `Meta Muse` — оценка по токенному тарифу.

Не добавлены намеренно:
- `recraft/recraft-v4-styles`, `-styles-pro`, `-styles-vector`, `-styles-pro-vector` — требуют **минимум 1
  референс-картинку** (`input_references.min = 1`), в text-to-image форме их не вызвать;
- `inclusionai/ming-image-0.1-design-layer` — тоже обязательный входной файл;
- `krea/k3-edit` — только правка, обязательны 1–8 референсов (W43);
- `qwen/qwen-image-2.1-pro` — $0.046, дороже Qwen Image 3 Pro (1K) при старшем поколении (W43);
- ~~`inclusionai/ming-image-0.1-design`~~ — была в реестре, пропала с OpenRouter (404) в W43, деактивирована через `RETIRED_OPENROUTER_MODELS`;
- `openai/gpt-image-2`, `gpt-image-1`, `gpt-image-1-mini`, `x-ai/grok-imagine-image-quality`,
  `black-forest-labs/flux.2-klein-4b`, `recraft/recraft-v3` — уже есть как прямые провайдеры;
- `google/gemini-3-pro-image-preview`, `google/gemini-3.1-flash-image-preview` — есть GA;
- `openrouter/auto`, `openrouter/auto-beta` — роутеры, не модель.

⚠️ `meta/muse-image` отвечает 403 «18+ age confirmation», пока в настройках аккаунта OpenRouter
(`/settings/preferences`) не подтверждён возраст — это действие владельца аккаунта.

> ❗ **Заглушки крона `model-check`.** Все эти модели крон уже успел вставить в `model_registry`
> как `is_active=false` с пустыми `params_schema`/`pricing`; insert-only сид их пропускал.
> `seedModels()` теперь «оживляет» такие заглушки (`planSeeding` в `seed-plan.ts`: неактивная строка
> с пустыми схемой И ценой → обновить данными сида и включить). Вручную отключённые админом модели
> (цена заполнена) не трогаются. То же коснулось `google/gemini-3-pro-image` и
> `openai/gpt-5.4-image-2`, которые сейчас стоят заглушками — после сидирования они станут активными.

> 🔎 **2026-10-07: FLUX 3 image открыта** — `black-forest-labs/flux-3-image` (флагман, до 10 референсов).
> Это снимает заметку W33 «image-часть FLUX 3 без публичного API».

### Параметры

| Параметр | Значения |
|----------|----------|
| `aspect_ratio` | 1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9 |
| `image_size` | 0.5K, 1K, 2K, 4K |

### Автообнаружение и аудит моделей (раз в сутки)

`POST /api/cron/model-check` дёргается cron-контейнером раз в сутки и запускает
**два независимых слоя**:

1. **`checkModelsForUpdates()`** (`model-checker.ts`) — DB-чекер image-провайдеров.
   По `listModels` каждого провайдера сверяет `model_registry`, добавляет новые
   модели (неактивными) и шлёт уведомления о новых/удалённых.
   ```
   GET https://openrouter.ai/api/v1/models?output_modalities=image
   ```
2. **`runRegistryAudit()`** (`registry-audit.ts`) — аудит СТАТИЧЕСКИХ реестров
   (`text-models.ts`, `video-models.ts`, openrouter-image в `seed-models.ts`)
   против живого OpenRouter. Ловит: дрейф цены текстовых моделей (>5% и ≥$0.01),
   их пропажу; новые/исчезнувшие видеомодели; недоступность image-slug'ов —
   причём FLUX/Seedream проверяет точечно через `/models/{slug}/endpoints`
   (они не попадают в дефолтный `?output_modalities=image`).

> ❗ Оба слоя ловят только **механику** (id, цена за токен). «Суждение» —
> описания, русская озвучка, форматы/длительности, даты deprecation из
> changelog'ов провайдеров (как отключение Gemini-preview 25.06.2026, которого
> нет ни в одном API) — это задача периодического **облачного аудит-роутинга**
> (`/schedule`), а не крона.

> 🔎 **Аудит 2026-W35: дефолтный роут DeepSeek снова упал.** `/models` дефолт
> сместился на реселлера StreamLake — нативный DeepSeek-endpoint ушёл из топа.
> `deepseek-v4-pro` $0.66/$1.98 → **$0.53/$1.05**, `deepseek-v4-flash` $0.14/$0.28
> → **$0.057/$0.115** (−20-45%; сверено с живым `/models`). Обновлён `pricing` в
> `text-models.ts` — держим политику «совпадать с дефолтным роутом = источником
> правды cron-аудита». Реселлеры волатильны, следующий аудит сверит снова.
> Остальные текстовые/видео-цены совпали с живым API. Из новых видеомоделей
> `/videos/models` — `black-forest-labs/flux-video-upscale` (апскейлер, не t2v/i2v:
> нет `supported_frame_images`/`durations`/`resolutions`) — **не добавляем**, не
> вписывается в generate-флоу; крон покажет её «новой» — это ожидаемо (как и уже
> отклонённые `seedance-2.5`, `seedance-2.0-mini`, `runway/aleph-2`).

> 🔎 **Аудит 2026-W37 (сверка с живым OpenRouter).**
> - **DeepSeek V4 Pro — снова дрейф вниз.** Дефолтный роут `/models`
>   $1.04226/$2.08452 (W36) → **$0.95526/$1.91052** (−8%). Обновлён `pricing` в
>   `text-models.ts` (0.955/1.911). `deepseek-v4-flash` совпал (0.088606/0.177212 ≈
>   0.089/0.177). Реселлеры волатильны — держим политику «= дефолтный роут».
> - **Claude Sonnet 5 — интро $2/$10 не откатилось.** Ранее анонсировался возврат к
>   $3/$15 после 31.08.2026; срок прошёл, но на 07.09.2026 цена всё ещё $2/$10 (живой
>   `/models`). Комментарий в `text-models.ts` обновлён; цена не меняется.
> - **Все остальные текстовые цены/контексты и ВСЕ video `pricing_skus` совпали** с
>   живым API (снимок `VIDEO_PRICING_SKUS` актуален, drift-аудит не молчит ложно).
> - **Даты deprecation подтверждены по changelog'ам:** OpenAI `gpt-image-1` 23.10.2026,
>   `gpt-image-1.5`/`gpt-image-1-mini` 01.12.2026; Google `gemini-2.5-flash-image`
>   02.10.2026 (модель ещё жива в `/models` — дедлайн в будущем). Правок не требуют.
> - **Картинки:** новых image-output моделей на OpenRouter нет; все slug'и реестра
>   (Nano Banana 2/Lite GA, Gemini 3 Pro GA, GPT-5 Image/Mini, GPT-5.4 Image 2,
>   FLUX.2, Seedream 4.5) живы. Preview-slug'и Gemini (`*-preview`) ещё отвечают, но
>   мы уже на GA — трогать нечего.
> - ⏭️ **`minimax/hailuo-3-max` (H3 Max) — новая в `/videos/models`, НЕ добавлена.**
>   i2v (first/last-кадр), но **без звука** (`generate_audio:false`) и максимум 768p —
>   это сайдгрейд к нашему `minimax/hailuo-3` (2K + звук), а не апгрейд. Цена SKU
>   `duration_seconds` 480p $0.05 / 768p $0.08. Оставлена на усмотрение владельца;
>   крон `model-check` покажет её «новой» — ожидаемо (как и ранее отклонённые
>   `seedance-2.5/2.0-mini`, `wan-3.0-prime`, `runway/aleph-2`, `flux-video-upscale`).
> - 💡 **Появились более свежие текстовые модели, чем в курируемом списке чата**
>   (список — продуктовое решение владельца, автоматически не меняем): Google
>   `gemini-3.8-flash` **$0.75/$3.75** — новее и **вдвое дешевле** нашей «новейшей»
>   `gemini-3.5-flash` ($1.5/$9) при том же 1M-контексте (есть и 3.6/3.7-flash по той
>   же цене); OpenAI `gpt-5.6-luna` $0.20/$1.20 (очень дёшево, 1M) и `gpt-5.6-sol`
>   $2/$10 — новее `gpt-5.5`; `gpt-5.4-mini` $0.75/$4.5. Рекомендация: обновить набор
>   чата (в первую очередь `gemini-3.5-flash` → `gemini-3.8-flash`) — но это меняет
>   UX/тарифы, поэтому оставлено владельцу.
> - **Классификатор мониторинга:** дефолт `anthropic/claude-sonnet-4.6`. Sonnet 5
>   сейчас дешевле (2/10 против 3/15) и умнее — есть смысл перебенчмаркить и, если
>   цифры сойдутся, переключить `DEFAULT_CLASSIFIER`. Не меняем без замера (промпт
>   тюнился под 4.6). Цены-дубли `reddit-search.ts`/`cover-models.ts` совпали с
>   `text-models.ts`/`seed-models.ts` — рассинхрона нет.

> 🔎 **Аудит 2026-W38 (сверка с живым OpenRouter).**
> - **DeepSeek V4 Pro — крупный дрейф вверх.** Дефолтный роут `/models`
>   $0.95526/$1.91052 (W37) → **$1.6/$3.2** (+67%). Обновлён `pricing` в
>   `text-models.ts` (1.6/3.2). `deepseek-v4-flash` совпал (0.0886/0.1772 ≈
>   0.089/0.177 — без изменений). Реселлеры сильно волатильны — держим политику
>   «= дефолтный роут = источник правды cron-аудита».
> - **Все остальные текстовые цены/контексты совпали** с живым API (Sonnet 5 всё
>   ещё $2/$10; Opus 5, GPT-5.4/5.5, Gemini 3.x, Grok 4.x — без изменений).
> - **ВСЕ video `pricing_skus` совпали** с живым `/videos/models` (21 модель,
>   снимок `VIDEO_PRICING_SKUS` актуален, drift-аудит не молчит ложно).
> - **Картинки:** новых image-output моделей на OpenRouter нет; все slug'и реестра
>   живы (Nano Banana 2/Lite GA, Gemini 3 Pro GA, GPT-5 Image/Mini, GPT-5.4 Image 2;
>   FLUX.2 pro/max/flex и Seedream 4.5 — точечно через `/endpoints`, HTTP 200 status 0).
>   `gemini-2.5-flash-image` ещё жива в `/models` (дедлайн 02.10.2026 в будущем).
>   **FLUX.3 image по-прежнему без публичного API** (`/models/flux.3-*/endpoints` → 404).
> - **Даты deprecation** (OpenAI gpt-image-1 23.10.2026, gpt-image-1.5/mini 01.12.2026;
>   Google gemini-2.5-flash-image 02.10.2026) — без изменений, правок не требуют.
> - 💡 **Ещё более свежие текстовые модели** (список чата — продуктовое решение
>   владельца, автоматически не меняем): новая **`deepseek/deepseek-v4.1-flash`
>   $0.15/$0.60** (новее нашей `deepseek-v4-flash`); Google `gemini-3.6/3.7/3.8-flash`
>   всё те же $0.75/$3.75 (вдвое дешевле нашей `gemini-3.5-flash` $1.5/$9); OpenAI
>   `gpt-5.6` Sol/Terra/Luna ($2/$10, $2/$12, $0.2/$1.2). Рекомендация W37 (обновить
>   набор чата) в силе — оставлено владельцу.
> - **Классификатор/Публикации:** дефолт `anthropic/claude-sonnet-4.6` без изменений;
>   цены-дубли `reddit-search.ts` (gpt-5.4/5.5/5-mini) и `cover-models.ts` совпадают с
>   `text-models.ts`/`seed-models.ts` — рассинхрона нет.
> - ⏭️ **Новые в `/videos/models`, НЕ добавлены** (не вписываются в t2v/i2v-флоу):
>   `black-forest-labs/flux-video-edit` (редактирование входного **видео** по промпту —
>   как `runway/aleph-2`, нужен video-input, `cents_per_second_output` 3) и
>   `heygen/avatar-iv` (image-to-video говорящая голова с lip-sync **по аудио**: нужен
>   голосовой вход, наш флоу шлёт только `frame_images`+текст; `duration_seconds` $0.05,
>   720p/1080p). Крон `model-check` покажет их «новыми» — это ожидаемо (как и ранее
>   отклонённые `seedance-2.5/2.0-mini`, `wan-3.0-prime`, `runway/aleph-2`,
>   `minimax/hailuo-3-max`, `flux-video-upscale`).

> 🔎 **Аудит 2026-W39 (сверка с живым OpenRouter).**
> - **DeepSeek V4 Pro — дрейф вниз, откат прошлонедельного всплеска.** Дефолтный роут
>   `/models` $1.6/$3.2 (W38) → **$0.95526/$1.91052** (−40%, ровно уровень W37).
>   Обновлён `pricing` в `text-models.ts` (0.955/1.911). `deepseek-v4-flash` совпал
>   (0.088606/0.177212 ≈ 0.089/0.177 — без изменений). Реселлеры сильно волатильны —
>   держим политику «= дефолтный роут = источник правды cron-аудита».
> - **Все остальные текстовые цены/контексты совпали** с живым API (Sonnet 5 всё ещё
>   $2/$10; Sonnet 4.6, Opus 5/4.8, GPT-5.4/5.5/mini, Gemini 3.x, Grok 4.x — без изменений).
> - **ВСЕ video-модели реестра (21) присутствуют** в живом `/videos/models` (29 всего);
>   `pricing_skus` совпали, снимок `VIDEO_PRICING_SKUS` актуален.
> - **Картинки:** новых image-output моделей на OpenRouter нет; все slug'и реестра живы
>   (Nano Banana 2/Lite GA, Gemini 3 Pro GA, GPT-5 Image/Mini, GPT-5.4 Image 2; FLUX.2
>   pro/max/flex и Seedream 4.5 — точечно через `/endpoints`, HTTP 200 status 0).
>   `gemini-2.5-flash-image` **ещё жива** в `/models` (дедлайн 02.10.2026 — ~11 дней,
>   следующий аудит проверит отключение). Даты deprecation OpenAI без изменений.
> - **Классификатор/Публикации:** дефолт `anthropic/claude-sonnet-4.6` без изменений;
>   цены-дубли `reddit-search.ts` (gpt-5.4/5.5/5-mini) и `cover-models.ts` совпадают с
>   `text-models.ts`/`seed-models.ts` — рассинхрона нет.
> - ⏭️ **Новые в `/videos/models`, стоящие решения прежние, НЕ добавлены:**
>   `seedance-2.5` (720p-потолок и дороже за токен, чем 4K-способная `seedance-2.0`),
>   `seedance-2.0-mini`, `wan-3.0-prime` (премиум-вариант `wan-3.0`), `minimax/hailuo-3-max`
>   (сайдгрейд: 768p, без звука), `runway/aleph-2` + `flux-video-edit` (video-input
>   редактирование), `flux-video-upscale` (апскейл), `heygen/avatar-iv` (lip-sync по аудио).
>   Крон `model-check` покажет их «новыми» — ожидаемо.
> - 💡 **Рекомендация W37/W38 по обновлению набора чата** (свежие/дешёвые текстовые:
>   `gemini-3.8-flash` $0.75/$3.75, `deepseek-v4.1-flash` $0.15/$0.60, `gpt-5.6`) **в силе** —
>   продуктовое решение владельца, автоматически не меняем.

> 🔎 **Аудит 2026-W40 (сверка с живым OpenRouter + changelog'и).**
> - **Новая модель чата: `anthropic/claude-opus-5.5`** (релиз Anthropic 22.09.2026, 1M ctx,
>   vision, **$4/$20** — на 20% дешевле Opus 5). Добавлена в `text-models.ts` (категория
>   smart, `isNew`) и в `VISION_TEXT_MODELS`. Opus 5 → «прошлое поколение» (снят `isNew`),
>   Opus 4.8 → «позапрошлое». В разделе smart теперь три Opus — кандидат на чистку
>   (4.8 retirement у Anthropic не раньше 28.05.2027, работает).
> - **DeepSeek V4 Flash — дрейф вверх:** дефолтный роут $0.0886/$0.1772 → **$0.14/$0.28**
>   (+58%, обратно к уровню W34). Обновлён `pricing`. `deepseek-v4-pro` совпал ($0.95526/$1.91052).
>   Остальные текстовые цены/контексты совпали.
> - ⚠️ **Perplexity: Sonar Chat Completions поддерживается «до 27.09.2026»** (docs.perplexity.ai
>   pricing + гайд migrate-from-sonar), замена — **Agent API** (`POST /v1/agent`, `input`
>   вместо `messages`, ответ — типизированный массив `output`; пресеты: sonar/sonar-pro →
>   `fast`, sonar-reasoning-pro → `low`, sonar-deep-research → `high`, новый `xhigh`).
>   На 28.09.2026 наш `POST /chat/completions` (sonar) ещё отвечает **200** — но дата
>   поддержки прошла, отключение может случиться без предупреждения. Нужна миграция
>   `perplexity-search.ts` + `providers/perplexity.ts` (отдельная задача, не «безопасная правка»).
> - **Видео:** все 21 модель реестра живы, `pricing_skus` совпали со снимком. Изменение
>   метаданных: у `x-ai/grok-imagine-video-1.5` OpenRouter теперь отдаёт
>   `supported_aspect_ratios` (16:9/9:16/1:1/4:3/3:4/3:2/2:3; раньше `null`), а описание
>   модели говорит «из текста, с опциональной стартовой картинкой» — возможно, появился t2v.
>   В реестре оставлено i2v-only + `aspectRatios: []`, пока не проверено живым вызовом
>   (платный тест, ~$0.08). `supported_durations` у многих моделей шире нашего
>   курированного набора (1–15 с) — это осознанный выбор UI, не дрейф.
> - **Картинки:** новых image-output моделей нет; все slug'и живы, FLUX.2 pro/max/flex и
>   Seedream 4.5 — HTTP 200 status 0 через `/endpoints`. `gemini-2.5-flash-image` **ещё жива**
>   (дедлайн 02.10.2026 — через 4 дня). ❗ Аудит W41 должен проверить отключение и убрать
>   модель из `seed-models.ts`/`cover-models.ts`/`image-edit-dialog.tsx`/`capabilities.ts`.
>   OpenAI: даты отключения `gpt-image-1.5`/`gpt-image-1-mini` 01.12.2026 без изменений.
> - **Anthropic (классификатор):** дефолт `claude-sonnet-4.6` активен (retirement не раньше
>   17.02.2027). `claude-haiku-4.5` — «не раньше 15.10.2026» (пока без объявленной даты).
> - **Дубли цен:** `reddit-search.ts` OPENAI_PRICING и `cover-models.ts` совпадают с
>   `text-models.ts`/`seed-models.ts`; `PERPLEXITY_PRICING` совпадает с прайсом.
> - 💡 **Новые текстовые на OpenRouter (не добавлены — продуктовое решение):**
>   `openai/gpt-6-sol` ($2/$10, 1.05M, vision — дешевле GPT-5.4/5.5), `openai/gpt-6-luna`
>   ($0.10/$0.50 — дешевле gpt-5-mini в 2.5–4×), их `-pro` варианты (reasoning.mode=pro),
>   `x-ai/grok-4.7` ($1.6/$4.8, 500K). Рекомендация W37/W38 в силе.

> **Аудит 2026-W41 (05.10.2026).**
> - **Чат:** добавлена `anthropic/claude-sonnet-5.5` (28.09.2026, 1M ctx, vision, $2/$10 —
>   та же цена, что у Sonnet 5; в `VISION_TEXT_MODELS`). Sonnet 5 → прошлое поколение.
>   Дрейф OpenRouter: `deepseek-v4-pro` $0.955/$1.911 → $0.209/$0.418 (−78%);
>   `deepseek-v4-flash` $0.14/$0.28 → $0.03/$1.28 (вход −79%, выход ×4.6 — перекос реселлера).
>   Остальные текстовые цены/контексты совпали.
> - 💡 **Не добавлены (продуктовое решение):** вся линейка GPT-6 (`gpt-6-luna` $0.10/$0.50,
>   `gpt-6-sol`/`6.1-sol` $2/$10, `gpt-6-astra`, `-pro` варианты), `grok-4.5/4.6/4.7`,
>   `gemini-3.5-flash-lite/3.6/3.7/3.8-flash`. Рекомендация: GPT-6 Luna/Sol — самые
>   интересные кандидаты (дешевле gpt-5-mini / gpt-5.4 при vision и 1.05M ctx).
> - **Видео:** все 21 модель реестра живы, цены `pricing_skus` совпадают. Новые на OpenRouter
>   (не добавлены): `bytedance/seedance-2.5` и `-2.0-mini`, `alibaba/wan-3.0-prime`,
>   `minimax/hailuo-3-max`, `runway/aleph-2`, `black-forest-labs/flux-video-edit|upscale`,
>   `heygen/*`. `grok-imagine-video-1.5`: t2v по-прежнему не проверен живым вызовом
>   (`supported_frame_images=["first_frame"]`, описание «из текста, с опциональной картинкой»).
> - **Картинки:** новых image-моделей нет; FLUX.2/Seedream/Gemini-слаги живы.
>   ⚠️ `gemini-2.5-flash-image`: официальная дата отключения Google — **02.10.2026**
>   (замена `gemini-3.1-flash-image`), дата прошла, но на OpenRouter модель ещё в листинге
>   и `/endpoints` отдаёт status 0 (Google, uptime 100%). Не удалена — удалить, когда
>   начнёт отдавать ошибки (затрагивает `seed-models.ts`, `cover-models.ts`,
>   `image-edit-dialog.tsx`, `capabilities.ts`, `google.ts`, `cost-calculator.ts`).
>   Также Gemini 2.5 Flash/Flash-Lite (текст) отключаются 16.10.2026 — в нашем реестре их нет.
> - **Perplexity:** `POST /chat/completions` на 05.10 всё ещё маршрутизируется (401 без ключа,
>   не 404/410), хотя официальная дата Sonar — 27.09.2026. Миграция на Agent API
>   по-прежнему нужна (`sonar-pro` Agent API не принимает) — отдельная задача.
> - **Дубли цен:** `reddit-search.ts` OPENAI_PRICING совпадает с `text-models.ts`.
> - Бэклог невлитых аудит-PR (W36–W40) растёт — владельцу стоит смёржить цепочку.

> **Аудит 2026-W42 (12.10.2026).**
> - **Механический дифф.** Видео: 30 id на OpenRouter, новых нет; не в реестре только осознанно
>   пропущенные `flux-video-edit`/`flux-video-upscale` (нужен входной видеофайл в их формате/апскейл)
>   и `heygen/avatar-iv` (lip-sync по аудио — режима нет). `pricing_skus` всех моделей совпали со снимком.
>   Картинки: 61 id, новых с прошлого аудита нет; вне реестра — те же осознанные пропуски
>   (Recraft V4 Styles и Ming design-layer требуют входной файл, `openai/gpt-image-*`/`recraft-v3`/
>   `grok-imagine-image-quality`/`flux.2-klein-4b` — дубли прямых провайдеров, `*-preview` Gemini —
>   ретайрнуты в пользу GA, `openrouter/auto*` — роутеры). Текст: новая `anthropic/claude-haiku-5.5`.
> - **Чат:** добавлена `anthropic/claude-haiku-5.5` (07.10.2026; $0.10/$0.50, 1M ctx, vision — в 10× дешевле
>   Haiku 4.5; Anthropic retirement не раньше 07.10.2027). Живой вызов через OpenRouter с `temperature`
>   прошёл (200). Служебные вызовы — заголовок чата (`api/chat/route.ts`) и помощник промпта обложки
>   (`cover-image.ts`) — переведены с Haiku 4.5 на Haiku 5.5. Haiku 4.5 — «не раньше 15.10.2026», пока Active.
>   Дрейф OpenRouter: `deepseek-v4-pro` $0.209/$0.418 → $0.955/$1.911 (StreamLake снова дефолт),
>   `deepseek-v4.1-flash` $0.05/$1.20 → $0.15/$0.60 (дефолт — нативный DeepSeek).
>   ❗ OpenRouter проставил `expiration_date` 20.10.2026 у `gemini-2.5-flash/-lite/-pro` (текст) — в реестре их нет.
> - **Картинки:** Google 06.10.2026 выпустил **Nano Banana 2.1** (`gemini-nano-banana-2.1`, GA) и объявил
>   `gemini-3.1-flash-image` устаревшей (дата отключения не названа). Прямой Google: добавлена
>   `gemini-nano-banana-2.1` (1K $0.0336 / 2K $0.0504 / 4K $0.113, новые форматы 1:4/4:1/1:8/8:1),
>   у Nano Banana 2 — пометка о deprecation. OpenRouter-реестр: цена 4K у Nano Banana 2.1 исправлена
>   $0.076 → $0.113 (по прайсу Google). `gemini-2.5-flash-image` всё ещё жива и у Google, и у OpenRouter
>   (дедлайн 02.10 прошёл) — описание смягчено, удалять когда начнёт отвечать ошибкой.
>   xAI: добавлена `grok-imagine-image-2.0` в прямой xAI ($0.04; xAI рекомендует её по умолчанию).
>   OpenAI: `gpt-image-1` отключается **23.10.2026** (подтверждено) — ❗ аудит W44 должен убрать её из
>   `seed-models.ts`/`cost-calculator.ts`/`capabilities.ts` и деактивировать строку в `model_registry`.
> - ⚠️ **Ключи в БД:** прямой Google-ключ — free tier (429 `limit: 0` на любую image-модель, за 60 дней
>   0 генераций), xAI-ключ — исчерпан лимит кредитов (403). Новые модели этих провайдеров живым вызовом
>   не проверены (контракт как у соседних моделей, id подтверждён `/models` Google и docs.x.ai).
> - **Perplexity:** Sonar Chat Completions по-прежнему отвечает (400 на валидации, не 404/410). В changelog
>   за сент.–окт. даты отключения нет. 24.10.2026 из Agent API уходят GPT-5.x — нас не касается.
> - **Видео:** изменений нет; grok-imagine-video 1.5/1.5-lite уже в реестре, новее у xAI нет.
> - **Классификатор:** дефолт `claude-sonnet-4.6` активен (не раньше 17.02.2027); Haiku 5.5 появилась в списке
>   моделей шаблона автоматически. **Дубли цен:** `OPENAI_PRICING` и `cover-models.ts` совпадают.

> **Аудит 2026-W43 (19.10.2026).**
> - ⚠️ **Сервис лежал ~3 дня:** все 4 контейнера стояли `Exited` с 16.10 (SIGTERM/SIGKILL — похоже, рестарт
>   Docker Desktop; `restart: unless-stopped` не поднимает контейнеры, остановленные вместе с демоном при выходе),
>   сайт отдавал 502. Поднято `docker compose up -d` в начале аудита. Диск Docker-VM — 27%, не причина.
> - **Механический дифф.** Видео: 30 id, новых нет; вне реестра — те же осознанные пропуски
>   `flux-video-edit` (теперь кандидат в режим v2v: $0.03/сек, но контракт не проверен живым вызовом),
>   `flux-video-upscale` (апскейл — режима нет), `heygen/avatar-iv` (lip-sync по аудио — режима нет).
>   Картинки: 63 id на `/models?output_modalities=image`. Новые: **добавлены** `black-forest-labs/flux-3-image-klein`
>   (15.10, open-weights, $0.009/$0.014/$0.036 за 1K/2K/4K) и `qwen/qwen-image-2.1-turbo` ($0.0184 за 1K/2K) — обе
>   подтверждены живым вызовом Images API (`usage.cost` совпал). **Пропущены:** `krea/k3-edit` (требует 1–8 референсов),
>   `qwen/qwen-image-2.1-pro` ($0.046 — дороже Qwen Image 3 Pro). Остальные вне реестра — прежние осознанные пропуски.
>   **Убрана** `inclusionai/ming-image-0.1-design` — исчезла с OpenRouter (Images API 404); генераций ею не было.
>   `meta/muse-image`: Images API `/endpoints` пустой, но живой вызов прошёл (200, $0.01) — оставлена.
>   Текст: новая **`google/gemini-4-argon`** (GA 13.10, $2/$10, 1M, vision) — добавлена (живой вызов с `temperature` 200).
>   Пропущены `deepseek/deepseek-v4.1-flash-1017` (датированный снапшот), `*:batch`, `gpt-6.1-sol-pro` (pro-режим).
> - **Чат:** дрейф — `gemini-3.8-flash` $0.75/$3.75 → $0.825/$4.125; `deepseek-v4.1-flash` $0.15/$0.60 → $0.04/$0.08;
>   `deepseek-v4-flash` $0.03/$1.28 → $0.091/$0.182 (реселлеры). Google 08.10 объявил устаревшими `gemini-3.5-flash`
>   (и 3.7 Flash) — запросы в прямом API перенаправляются; на OpenRouter 3.5 Flash ещё в листинге, в описании пометка.
> - **Картинки:** FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги — `/endpoints` 200, status 0.
>   `gemini-2.5-flash-image` по-прежнему жива. Цены всех Images-API спеков совпали с `/endpoints`.
>   OpenAI: `gpt-image-1` отключается **23.10.2026** — ❗ аудит W44 убирает её (`seed-models.ts`/`cost-calculator.ts`/
>   `capabilities.ts` + деактивация строки `model_registry`); `gpt-image-1.5`/`-1-mini` — 01.12.2026. Google: у
>   `gemini-3.1-flash-image` даты отключения всё ещё нет.
> - **Видео:** `flux-3-video` получил 2K ($0.28/сек) и 4K ($0.41/сек) — добавлены в реестр и снимок SKU.
>   `heygen-video-1` подорожал: 768p $0.03 → $0.036, 2K $0.09 → $0.10 (+ `reference_input_images` $0.04).
>   xAI: новее `grok-imagine-video-1.5` нет, депрекейшенов нет.
> - **Классификатор:** `claude-sonnet-4.6` Active (не раньше 17.02.2027); Haiku 4.5 — «не раньше 15.10.2026», дата
>   прошла, но модель всё ещё Active. Sonnet 4.5 уходит 30.11.2026 — в реестре нет.
> - **Perplexity:** даты отключения Sonar Chat Completions в changelog нет; 24.10 из Agent API уходят GPT-5.x — не касается.
> - **Дубли цен:** `OPENAI_PRICING` (reddit-search), `PERPLEXITY_PRICING`, `cover-models.ts` совпадают с живыми ценами.

> **Аудит 2026-W53 (28.12.2026).**
> - **Механический дифф.** Видео: 37 id (+2). **Добавлены** `bytedance/seedance-2.6-flash` (22.12, t2v/i2v по первому/последнему
>   кадру, 4–30 сек, 720p/1080p, со звуком; токены $0.0000047 / 1080p $0.0000042 → $0.1015 / $0.2041 за сек) и `tbc/mischief-2`
>   (21.12, вариант MiniMax H3: t2v/i2v, 5/10/15 сек, 768p, 16:9/9:16, со звуком, $0.02/сек). Прежние пропуски без изменений:
>   `heygen/heygen-avatar-6(-turbo)`, `heygen/avatar-iv` (аватары), `gemini-omni-1.1-flash` (в реестре 1.2),
>   `flux-video-upscale` (апскейла нет), `flux-video-edit` (v2v-кандидат, контракт не проверен). Дрейфа видео-SKU нет.
>   Картинки: 81 id (+2). **Добавлена** `sourceful/riverflow-v2.7-pro` (22.12, тариф за токен как у 2.6 Pro, сетка 1K $0.13 /
>   2K $0.15 / 4K $0.17). **Пропущены** `*:batch` (в т.ч. новый `gemini-nano-banana-3:batch`) и прежние пропуски W52.
>   Gemini `*-preview` по плану W52 должны были исчезнуть 28.12, но `/endpoints` всё ещё живы — сервис их не использует.
>   Текст: **добавлены** `anthropic/claude-sonnet-5.6` ($2/$10) и `anthropic/claude-opus-5.6` ($4/$20) (21.12, цены как у 5.5,
>   1M контекст, vision). **Пропущены** `openai/gpt-6.2-cyber` (доступ только для проверенных исследователей безопасности,
>   $40/$200), `deepseek-v4.1-flash-1214` (датированный снапшот), `:batch`/`:tee`.
> - **Чат:** дрейф `deepseek-v4-pro` → $0.89/$1.5069, `deepseek-v4.1-flash` $0.13/$0.59 → $0.05/$0.24.
>   По сообщениям прессы, заблокированные запросы к 5.6 Anthropic перенаправляет на модель постарше.
> - **Картинки:** ⏳ `gpt-image-2` (дефолт обложек `3d_with_text`) отключается 10.02.2027, замена `gpt-image-2.6-*` — перевести
>   в январе. ⏳ `recraft/recraft-v2` отключается 30.12.2026 (в реестре нет). `gemini-2.5-flash-image` всё ещё отвечает.
> - **Видео:** xAI — новее `grok-imagine-video-1.5` нет. Цены реестра совпадают с живыми SKU.
> - **Классификатор:** `claude-sonnet-4.6` Active, отключение не раньше 17.02.2027; Sonnet 5.6 автоматически доступен в списке.
> - **Публикации:** `OPENAI_PRICING`, `PERPLEXITY_PRICING`, `cover-models.ts` без изменений. ⏳ миграция Perplexity на Agent API
>   и `gemini-3.1-flash-tts-preview` (отключение 30.01.2027) остаются задачами на январь.
> - Новые модели платной генерацией не проверялись: параметры и цены взяты из живого API OpenRouter.

> **Аудит 2026-W52 (21.12.2026).**
> - **Механический дифф.** Видео: 35 id. **Добавлены** `bytedance/seedance-2.6` (18.12, t2v/i2v по первому/последнему кадру,
>   4–30 сек, 720p/1080p/4K, со звуком; цена по токенной формуле) и `meta/muse-video-2` (16.12, 720p, 4–30 сек, $0.08/сек,
>   звук встроен; `supported_frame_images` пуст, поэтому только t2v). Прежние пропуски: `heygen/heygen-avatar-6(-turbo)`,
>   `heygen/avatar-iv` (аватары), `gemini-omni-1.1-flash` (в реестре 1.2), `flux-video-upscale` (апскейла нет),
>   `flux-video-edit` (кандидат в v2v, $0.03/сек против $0.28 у Aleph 2, контракт не проверен живым вызовом).
>   Картинки: 79 id. **Добавлена** `meta/muse-image-2` (16.12, $0.01 за изображение, до 4K, до 10 референсов).
>   ❗ **Убрана** `openai/gpt-5-image`: нет в `/models`, `/endpoints` пустой; строка гасится через `RETIRED_OPENROUTER_MODELS`.
>   **Пропущены:** `recraft/remove-background` (новая, 04.12: утилита, обязателен вход-картинка), `recraft/recraft-v2`
>   (отключается 30.12.2026), `minimax-h3-image-highspeed`, `hy-world-2.1-panorama`, `qwen-image-2.1-pro`, `krea/k3-edit`,
>   Recraft V4 Styles, `*:batch`, дубли прямых провайдеров (`openai/gpt-image-2`, `recraft-v3`, `flux.2-klein-4b`),
>   Gemini `*-preview` (исчезнут с OpenRouter 28.12.2026, сервис их не использует), `openrouter/auto*`.
>   Текст: **добавлена** `google/gemini-helium` (18.12, GA, $1.5/$7.5, преемник Gemini 4 Hydrogen). **Пропущены**
>   `deepseek/deepseek-v4.1-flash-1214` (датированный снапшот, но заметно дешевле, $0.034/$0.60), `google/lyria-4` (музыка),
>   `:batch`/`:tee`/`-pro`/`~latest` и старые поколения.
> - **Чат:** ❗ **убрана `gemini-4-argon`**: с 15.12.2026 Google направляет её запросы в `gemini-4-carbon` по той же цене.
>   Дрейф: `deepseek-v4-pro` → $0.8882/$1.5082, `deepseek-v4.1-flash` $0.0503/$0.48 → $0.13/$0.59.
> - **Картинки:** ⏳ `gpt-image-2` — отключение 10.02.2027 подтверждено, это дефолт обложек `3d_with_text`: перевести в январе.
>   В xAI, BFL и Recraft новых отключений image-моделей не найдено.
> - **Видео:** FLUX.3 Video подешевел: 720p $0.17 → $0.15, 1080p $0.29 → $0.24. HappyWan Prime получил 4K ($0.51/сек),
>   Wan 3.0 и Prime — формат 21:9. FLUX 3.1 Video: скидка BFL 50% до 23.12, затем 25% до 06.01.2027.
> - **Классификатор:** `claude-sonnet-4.6` Active, отключение не раньше 17.02.2027.
> - **Публикации:** в списке обложек `gpt-5-image` заменена на `gpt-5.4-image-2`; `OPENAI_PRICING` без изменений.
>   `PERPLEXITY_PRICING` совпадает с `perplexity/*` на OpenRouter. ⚠️ Поддержка Sonar Chat Completions закончилась 27.09.2026
>   (docs.perplexity.ai, migrate-from-sonar): синхронные и потоковые запросы Perplexity постепенно переводит на Agent API сам,
>   наш поиск потоковый и должен работать, но живым вызовом не проверялось, а фактическая цена может отличаться от нашей
>   оценки. Нужна миграция на `POST /v1/agent` отдельной задачей.
> - **Озвучка:** ⏳ `gemini-3.1-flash-tts-preview` Google отключает 30.01.2027, замена `gemini-3.8-flash-tts`/`-lite-tts`
>   (обе есть на OpenRouter) — перевести до конца января.
> - Новые модели платной генерацией не проверялись: параметры и цены взяты из живого API OpenRouter.

> **Аудит 2026-W51 (14.12.2026).**
> - **Механический дифф.** Видео: 33 id (было 30). **Добавлены** `black-forest-labs/flux-3-1-video` (09.12, t2v/i2v по
>   первому кадру, 5–20 сек, до 4K, со звуком; параметр `quality` low/high сервис не передаёт — оценка по high,
>   до 23.12 у BFL скидка 50%), `alibaba/happywan` и `alibaba/happywan-prime` (07.12, t2v/i2v по первому/последнему кадру,
>   2–45 сек, 480p–1080p, со звуком; тарифы как у Wan 3.0 / Wan 3.0 Prime; задачи edit/extend по входному видео не используем).
>   Вне реестра — прежние осознанные пропуски (`heygen/heygen-avatar-6(-turbo)`, `heygen/avatar-iv` — аватары;
>   `gemini-omni-1.1-flash` — в реестре 1.2; `flux-video-edit`/`flux-video-upscale` — нужно видео на вход).
>   Картинки: 77 id. **Добавлена** `google/gemini-nano-banana-3` (08.12, преемник 2.1, №1 Design Arena по правкам,
>   $30/1М image-токенов как у 2.1, до 14 референсов, `background: transparent`; 8K и форматы 1:4/4:1/1:8/8:1 не выводим).
>   **Пропущены** (как в W50): `recraft/recraft-v2`, `minimax-h3-image-highspeed`, `hy-world-2.1-panorama`, `qwen-image-2.1-pro`,
>   `krea/k3-edit`, Recraft V4 Styles, `*:batch`, дубли прямых провайдеров (`openai/gpt-image-2`, `recraft-v3`, `flux.2-klein-4b`),
>   Gemini `*-preview`, `openrouter/auto*`. Текст (семейства реестра): **добавлена** `openai/gpt-6.3-astra` (11.12, $8/$40 до 272K
>   входа, 1.05M контекста, vision+аудио); 6.2 Astra помечена «прошлый флагман». Пропущены `gpt-6.3-astra:batch`,
>   `qwen/qwen4-35b-a3b` (W50), прочие `*:batch`/`*-pro`/старые снапшоты.
> - **Чат:** ❗ **убран `openai/gpt-5-mini`** — OpenAI отключила 11.12.2026 (на OpenRouter остался только Azure-роут); также
>   убран из `capabilities.ts` и `OPENAI_PRICING`. Дрейф `deepseek-v4-pro` $0.9/$1.5 → $0.8232/$1.5534. Остальные цены совпадают.
> - **Картинки:** ⏳ `gpt-image-2` (прямой OpenAI) — теперь в официальной таблице депрекейшенов: отключение **10.02.2027**,
>   замена `gpt-image-2.6-sunburst`/`-flare` (у Azure — 21.04.2027). Модель пока жива, в W52–W05 мигрировать дефолты.
>   Google/xAI/BFL/Recraft: новых дат отключения нет.
> - **Видео:** ❗ HeyGen Video 1 подешевел: 768p $0.036 → $0.035, 1080p/2K $0.10 → $0.075, `reference_*` и `long_*` ниже;
>   «длинный» тариф сравнялся с обычным, поэтому длительности расширены до 30 сек (`supported_durations` 5–30). xAI:
>   новее `grok-imagine-video-1.5` на OpenRouter нет.
> - **Классификатор:** `claude-sonnet-4.6` в API Active (legacy), отключение не раньше 17.02.2027.
> - **Публикации:** `OPENAI_PRICING` дополнен `gpt-6.3-astra`, `gpt-5-mini` убран; `PERPLEXITY_PRICING` и обложки без изменений.

> **Аудит 2026-W50 (07.12.2026).**
> - **Механический дифф.** Видео: 30 id, состав тот же, что в W49 — новых нет, пропавших нет. Вне реестра — прежние
>   осознанные пропуски (`heygen/*` аватары, `gemini-omni-1.1-flash` — с 03.12 переводится на 1.2, `flux-video-edit`,
>   `flux-video-upscale`). Картинки: 70 id (было 74). **Добавлена** `black-forest-labs/flux-3-1-image` (FLUX 3.1, 03.12.2026,
>   `/endpoints` 200 status 0): режим `quality` high/low, тиры 1K–4K, до 10 референсов. ❗ **Убраны** `microsoft/mai-image-2.5`,
>   `-2.5-pro` и `openai/gpt-5-image-mini`: пропали из `/models`, `/endpoints` отдаёт пустой список; строки `model_registry`
>   гасятся через `RETIRED_OPENROUTER_MODELS`. **Пропущены:** `recraft/recraft-v2` (новый слаг, но это старое поколение Recraft,
>   V4/V4.1 в реестре лучше), прежние пропуски (`minimax-h3-image-highspeed`, `hy-world-2.1-panorama`, `qwen-image-2.1-pro`,
>   `krea/k3-edit`, Recraft V4 Styles, дубли прямых провайдеров `openai/gpt-image-2`, `recraft-v3`, `flux.2-klein-4b`,
>   Gemini `*-preview`, `openrouter/auto*`). Текст: новый `qwen/qwen4-35b-a3b` (03.12, $0.06/$0.36) — пропущен: малая
>   open-weights модель, в «быстрых» уже есть `qwen3.8-flash` и `gpt-6-luna`.
> - **Чат:** ❗ `gemini-4-argon` и `gemini-4-carbon` на стандартном тарифе теперь $4/$20 (было $2/$10; $2/$10 осталось
>   только у flex-эндпоинта AI Studio) — обновлено. Дрейф `deepseek-v4.1-flash` $0.051/$0.567 → $0.0503/$0.48. Остальные
>   цены совпадают. ⏳ `gpt-5-mini` — OpenAI отключает **11.12.2026** (замена `gpt-6.1-terra`); модель ещё жива, оставлена
>   с предупреждением в описании, убрать в W51.
> - **Картинки:** FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги — `/endpoints` 200, status 0. Google:
>   `gemini-3.1-flash-image` deprecated без даты отключения (замена `gemini-nano-banana-2.1`), `gemini-2.5-flash-image` —
>   15.03.2027. OpenAI: `gpt-image-1.5`/`-1-mini` отключены 01.12 (убраны в W49). ⏳ Сторонние трекеры называют 10.02.2027
>   для `gpt-image-2` — на официальной странице не подтверждено, проверять. xAI/BFL/Recraft: новых депрекейшенов нет.
> - **Видео:** изменений нет; xAI новее `grok-imagine-video-1.5` на OpenRouter нет (есть `-1.5-lite`, она в реестре).
> - **Классификатор:** `claude-sonnet-4.6` в API Active, отключение не раньше 17.02.2027 (из приложений Claude уходит
>   08.12 — на API не влияет).
> - **Публикации:** `PERPLEXITY_PRICING` совпадает с `perplexity/*` на OpenRouter; Sonar Chat Completions жив (401 без ключа,
>   не 404/410). `OPENAI_PRICING` (reddit-search) совпадает с `text-models.ts`. Обложки — слаги живы, убранные модели не использовались.

> **Аудит 2026-W49 (30.11.2026).**
> - **Механический дифф.** Видео: 30 id (было 33). ❗ **Убраны** `kwaivgi/kling-v3.0-pro`, `kwaivgi/kling-v3.0-std`,
>   `kwaivgi/kling-video-o1`, `alibaba/wan-2.6`, `alibaba/wan-2.7`: пропали из `/videos/models`, `POST /videos` с ними → 404
>   «No endpoints found» (контроль `seedance-2.0` → 400 на ту же заведомо неверную длительность). Генераций ими в БД нет.
>   Новых id нет; вне реестра — прежние осознанные пропуски: `heygen/heygen-avatar-6` и `-6-turbo` и `heygen/avatar-iv`
>   (говорящий аватар по дорожке — контракт OpenRouter не проверен, режим «Картинка + звук» сделан на fal),
>   `gemini-omni-1.1-flash` (03.12.2026 Google переводит её на 1.2, она в реестре), `flux-video-edit` (v2v-кандидат,
>   контракт не проверен), `flux-video-upscale` (апскейл — режима нет).
>   Картинки: 74 id, новых нет. Вне реестра — прежние пропуски: `minimax-h3-image-highspeed` (та же H3 вдвое дороже),
>   `tencent/hy-world-2.1-panorama` (только 360°), `qwen-image-2.1-pro` (дороже Qwen 3 Pro), `krea/k3-edit` и Recraft V4 Styles
>   (`-styles`, `-pro`, `-vector`, `-pro-vector` — нужен входной файл), дубли прямых провайдеров (`openai/gpt-image-1|1-mini|2`,
>   `recraft-v3`, `flux.2-klein-4b`), Gemini `*-preview` (ретайрнуты), `openrouter/auto|auto-code|auto-beta` (роутеры).
>   Текст: новых id у вендоров реестра с 18.11 нет; пропущены как раньше `*:batch`, `*-pro`, снапшот `deepseek-v4.1-flash-1017`,
>   `gemini-omni-*` (видео), `qwen3.8-max-prime`/`-omni-flash`, `gemini-nano-banana-2.1` (image).
> - **Чат:** дрейф `deepseek-v4.1-flash` $0.0498/$0.1992 → $0.051/$0.567 (выход ×2.8, реселлеры). `deepseek-v4-pro`
>   $0.888/$1.507 против $0.9/$1.5 — в пределах 1.5%, не трогали. ⏳ `gpt-5-mini` — 11.12.2026 (замена `gpt-6.1-terra`).
> - **Картинки:** ❗ OpenAI подтвердил отключение `gpt-image-1.5`/`gpt-image-1-mini` **01.12.2026** — убраны из сида, правок,
>   обложек (`openai:gpt-image-1.5` — не был дефолтом стиля), `cost-calculator.ts`, `capabilities.ts`; строки `model_registry`
>   гасятся через `RETIRED_OPENAI_MODELS`. Прозрачный фон остаётся у OpenRouter-моделей (GPT Image 2.6, Seedream 5.5, MAI-Image 2.7).
>   xAI: `grok-imagine-image-quality` выведена 02.11 (редирект на 2.0 low) — убрана, `RETIRED_XAI_MODELS`. ⚠️ Ключ xAI в сервисе
>   отвечает 403 «used all available credits or reached its monthly spending limit» — прямые Grok Imagine сейчас не работают.
>   FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги — `/endpoints` 200, status 0. Google: `gemini-2.5-flash-image` —
>   15.03.2027, у `gemini-3.1-flash-image`/`3-pro-image` дат нет. BFL/Recraft: новых моделей и депрекейшенов нет.
> - **Видео:** `seedance-2.0-fast` подорожал $0.0000042 → $0.0000056/токен (+33%): 480p $0.0538, 720p $0.121 за сек.
>   У `seedance-2.5` появился 1080p (SKU $0.0000117/токен → $0.5686/сек) — добавлен. Новые соотношения сторон у Wan 3.0 (21:9),
>   Grok 1.5 (21:9, 5:2), FLUX 3 Video (2:1, 9:21) и более мелкий шаг длительностей — не заводили (курированные списки).
>   xAI новее `grok-imagine-video-1.5` нет.
> - **Классификатор:** `claude-sonnet-4.6` Active, не раньше 17.02.2027. Новое у Anthropic: `claude-opus-4.5` уходит 22.01.2027
>   (в реестре нет); Sonnet 4.5 — 30.11.2026 (в реестре нет).
> - **Публикации:** `PERPLEXITY_PRICING` — изменений Sonar нет. `OPENAI_PRICING` (reddit-search) совпадает с `text-models.ts`.
>   Обложки: без `gpt-image-1.5`, остальные слаги живы.

> **Аудит 2026-W48 (23.11.2026).**
> - **Механический дифф.** Видео: 33 id (+3). **Добавлена** `bytedance/seedance-2.5-flash` (15.11): t2v/i2v (первый и
>   последний кадр), 4–30 сек, 480p/720p, со звуком, $0.000007/токен → 480p $0.0673 / 720p $0.1512 за сек (на треть дешевле
>   Seedance 2.5). Живой вызов t2v 4 сек 480p: `usage.cost` $0.2718 при оценке $0.269. **Пропущены** `heygen/heygen-avatar-6`
>   и `-6-turbo` (17.11): говорящий аватар по фото/видео + готовой дорожке, $0.10/$0.05 за сек (1080p). Это сценарий режима
>   «Картинка + звук», но в сервисе он сделан только через fal, контракт OpenRouter для аватаров не проверен. Кандидат на
>   отдельную задачу вместе с `heygen/avatar-iv`. Вне реестра — прежние пропуски (`gemini-omni-1.1-flash` уходит на 1.2 03.12,
>   `flux-video-edit`, `flux-video-upscale`, `heygen/avatar-iv`).
>   Картинки: 74 id (+2). **Добавлены** `microsoft/mai-image-2.7` ($0.035) и `-2.7-flash` ($0.0103) (17.11): правки по 5
>   референсам, `background: transparent`. Живой вызов: 1024 image-токена, `usage.cost` $0.0349 / $0.0103, PNG RGBA с прозрачным
>   фоном. Вне реестра — прежние пропуски (Recraft V4 Styles требуют входной файл, дубли прямых провайдеров, Gemini `*-preview`,
>   `openrouter/auto*`).
>   Текст: **добавлены** `openai/gpt-6.2-sol` (17.11, $2/$10, апгрейд 6.1 Sol по той же цене), `openai/gpt-6.2-astra`
>   (17.11, $8/$40, дешевле GPT-6 Astra), `google/gemini-4-neon` (18.11, $3/$15). Все 1M+ контекста и vision, живой вызов с
>   `temperature` прошёл. Пропущены `gpt-6.2-astra-pro`/`-sol-pro` (pro-режим, расход токенов непредсказуем) и `*:batch`.
> - **Чат:** дрейф `qwen/qwen4-max` $1.5/$4.5 → $1.425/$4.275; `deepseek-v4.1-flash` $0.14/$0.42 → $0.0498/$0.1992.
>   ⏳ `gpt-5-mini` — 11.12.2026, официальная замена OpenAI — `gpt-6.1-terra` (в описании уже есть).
> - **Картинки:** ❗ OpenAI 10.11 объявил отключение `gpt-image-2` (и снапшота `-2026-04-21`) **10.02.2027**, замена —
>   `gpt-image-2.6-sunburst` / `-flare`. Пометка добавлена в описание модели и в подсказку обложки; `gpt-image-2` — дефолт обложки
>   стиля `3d_with_text`, перевести до февраля. `gpt-image-1.5`/`-1-mini` — 01.12.2026 (через неделю), убрать аудитом W49.
>   FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги (вкл. `gemini-2.5-flash-image` — у Google Cloud отключение перенесено
>   на 15.03.2027) — `/endpoints` 200, status 0. BFL/Recraft: депрекейшенов не найдено.
> - **Видео:** xAI новее `grok-imagine-video-1.5` не выпускал, на OpenRouter 1.5 и 1.5-lite уже в реестре.
> - **Классификатор:** `claude-sonnet-4.6` жива, $3/$15, даты отключения нет. Sonnet 4.5 уходит 30.11.2026 — в реестре нет.
> - **Публикации:** `PERPLEXITY_PRICING` совпадает с `perplexity/*` на OpenRouter, депрекейшенов Sonar нет. `OPENAI_PRICING`
>   (reddit-search) совпадает с живыми ценами, дополнен `gpt-6.2-sol`/`gpt-6.2-astra`. Обложки: все слаги живы.

> **Аудит 2026-W47 (16.11.2026).**
> - **Механический дифф.** Видео: 32 id. Новых нет. ❗ **Убрана** `bytedance/seedance-1-5-pro`: пропала из `/videos/models`,
>   `POST /videos` отвечает 404 «No endpoints found». Генераций ею в БД нет. Вне реестра остались прежние осознанные пропуски:
>   `gemini-omni-1.1-flash` (уходит на 1.2 03.12), `flux-video-edit` (v2v-кандидат, контракт не проверен), `flux-video-upscale`
>   и `heygen/avatar-iv` (режимов нет).
>   Картинки: 72 id (+6). **Добавлены** `bytedance-seed/seedream-5-5` (12.11, 1K $0.02 / 2K $0.035, до 10 референсов, прозрачный
>   фон), `minimax/minimax-h3-image` (10.11, токенный тариф, живой вызов 1K $0.0231 / 2K $0.0233 → оценка $0.025, 1–16
>   референсов) и `recraft/recraft-v4.1-flash-v2` (13.11, $0.007). Все три проверены живым вызовом Images API.
>   **Пропущены** `minimax/minimax-h3-image-highspeed` (та же модель вдвое дороже, выигрыш только в скорости),
>   `recraft/recraft-v4.1-flash-v2:free` (бесплатный дубль с лимитами), `tencent/hy-world-2.1-panorama` (только 360°-панорама,
>   без параметров, просмотра панорам в сервисе нет). Остальное вне реестра — прежние пропуски (Recraft V4 Styles, дубли
>   прямых провайдеров, Gemini `*-preview`, `openrouter/auto*`, `krea/k3-edit`, `qwen-image-2.1-pro`).
>   ❗ Крон `model-check` уже вставил новые id заглушками (`is_active=false`, пустая схема). `seedModels()` оживляет их при
>   открытии `/generate`.
>   Текст: **добавлены** `anthropic/claude-fable-5.2` (09.11, $8/$40, дешевле Fable 5.1), `google/gemini-4-carbon`
>   (10.11, $2/$10), `google/gemini-4-hydrogen` (12.11, $1.5/$7.5), `qwen/qwen4-max` (15.11, $1.5/$4.5). Все 1M контекста
>   и vision, живой вызов с `temperature` прошёл (200). Пропущены `*:batch`.
> - **Чат:** дрейф DeepSeek (реселлеры): `deepseek-v4-pro` → $0.9/$1.5, `deepseek-v4.1-flash` → $0.14/$0.42,
>   `deepseek-v4-flash` → $0.09/$0.18. Остальные цены и контексты совпали.
> - **Картинки:** ❗ `gpt-image-1.5`/`-1-mini` отключаются **01.12.2026** (официальная замена OpenAI — `gpt-image-2`, но
>   прозрачный фон она не умеет). Прозрачный фон перенесён на OpenRouter-модели (см. таблицу отключений выше). Сами
>   1.5/1-mini (сид, правки, обложки `openai:gpt-image-1.5`) убрать аудитом W49 или сразу после 01.12. FLUX.2 pro/max/flex,
>   Seedream 4.5, все Gemini-слаги, `gpt-5-image*`: `/endpoints` 200, status 0. Google: новых image-депрекейшенов нет.
> - **Видео:** у `heygen-video-1` появились SKU `long_reference_duration_seconds_*` (длинный клип с референсом). Снимок
>   обновлён, оценка за секунду не меняется. xAI новее `grok-imagine-video-1.5` не выпускал.
> - **Классификатор:** `claude-sonnet-4.6` жива, $3/$15; отключение не раньше 17.02.2027.
> - **Публикации:** `PERPLEXITY_PRICING` и `OPENAI_PRICING` (reddit-search) совпадают с живыми ценами. Обложки: все слаги
>   живы. ⚠️ `openai:gpt-image-1.5` в списке обложек перестанет работать 01.12 (не дефолт ни одного стиля).

> **Аудит 2026-W46 (09.11.2026).**
> - **Механический дифф.** Видео: 33 id (+2). **Добавлена** `google/gemini-omni-1.2-flash` (GA 05.11): t2v/i2v, 3–15 сек,
>   360p/720p/1080p/4K, 16:9 и 9:16, $0.023/$0.07/$0.104/$0.209 за сек. В `pricing_skus` только тариф со звуком, поэтому цена
>   одна. Платный живой вызов не делался: русская озвучка и поведение `generate_audio:false` не проверены (`russianSpeech: partial`).
>   **Пропущена** `google/gemini-omni-1.1-flash`: у Google 03.12.2026 переводится на 1.2, а 1.2 дешевле на 30% и длиннее.
>   Вне реестра — прежние `flux-video-edit` (v2v-кандидат, контракт не проверен), `flux-video-upscale` (апскейл — режима нет),
>   `heygen/avatar-iv` (lip-sync — режима нет).
>   Картинки: 66 id (+2). **Добавлены** `openai/gpt-image-2.6-sunburst` и `-flare` (04.11, Images API, тариф как у 2.5).
>   Вне реестра — прежние: `recraft-v4-styles-pro|-vector|-pro-vector` (нужен входной файл), `openai/gpt-image-1|1-mini`,
>   `recraft/recraft-v3`, `flux.2-klein-4b` (дубли прямых провайдеров), Gemini `*-preview` (ретайрнуты), `openrouter/auto-code|auto-beta` (роутеры).
>   Текст: новых id у вендоров реестра нет, кроме `gemini-omni-*` (это видеомодели, пропущены); `*:batch`, `-pro` и снапшот `-1017` пропущены как раньше.
> - **Чат:** дрейф `deepseek-v4-pro` $1.6/$3.2 → $0.9553/$1.9105; `deepseek-v4.1-flash` $0.045/$0.50 → $0.051/$0.567.
>   Google автоматически перенаправляет прямые запросы `gemini-3.5-flash` на 3.6 с 08.10; на OpenRouter слаг жив, цена прежняя.
>   ⏳ `gpt-5-mini` — 11.12.2026 (без изменений).
> - **Картинки:** ❗ через 3 недели, **01.12.2026**, отключаются `gpt-image-1.5` и `gpt-image-1-mini`; OpenAI теперь называет заменой `gpt-image-2.6-*`.
>   Живой `/images/models/.../endpoints` показывает `background: transparent` у `gpt-image-2.5-*` и `2.6-*`, но наш спек
>   параметр `background` не передаёт: чтобы не потерять прозрачный фон, его нужно завести до 01.12. FLUX.2 pro/max/flex, Seedream 4.5, все
>   Gemini-слаги — `/endpoints` 200, status 0. BFL: записей за ноябрь нет, депрекейшенов FLUX.2 нет. Recraft: страница цен без
>   пометок об отключении, changelog по старому адресу отдаёт 404. xAI: цены Grok Imagine без изменений, депрекейшенов нет.
> - **Видео:** дрейф `heygen-video-1` — появился 1080p $0.10 (добавлен) и `long_duration_seconds_*` дороже обычных, API принимает до 30 сек;
>   порог «длинного» не опубликован, длительности остаются 5/10/15. xAI новее `grok-imagine-video-1.5` не выпускал.
> - **Классификатор:** `claude-sonnet-4.6` Active (не раньше 17.02.2027). Sonnet 4.5 уходит 30.11.2026 — в реестре нет.
> - **Публикации:** `PERPLEXITY_PRICING` совпадает с ценами `perplexity/*` на OpenRouter (страница цен Perplexity их больше не перечисляет); даты отключения
>   Sonar нет. `OPENAI_PRICING` (reddit-search) совпадает с живыми ценами. Обложки — без изменений, слаги живы.

> **Аудит 2026-W45 (02.11.2026).**
> - **Механический дифф.** Видео: 31 id (+1). **Добавлена** `tbc/mischief-1` (The Biological Computing Co., 23.10):
>   ТОЛЬКО i2v (без `frame_images` — 400 «requires exactly one frame_images entry with frame_type first_frame»),
>   3/5 сек, 480p/720p, только 16:9, без звука, $0.005/$0.01 за сек — живой вызов i2v 3 сек 480p = `usage.cost` $0.015.
>   Новый вендор `tbc` в `VideoVendor`/цветах. Вне реестра — прежние пропуски `flux-video-edit` (v2v-кандидат,
>   контракт не проверен), `flux-video-upscale` (апскейл — режима нет), `heygen/avatar-iv` (lip-sync — режима нет);
>   fal-модели Motion Control — не OpenRouter. `pricing_skus` всех моделей совпали со снимком.
>   Картинки: 64 id (+1). **Добавлена** `sourceful/riverflow-v2.6-pro` (29.10, Images API, SKU как у 2.5 Pro:
>   $0.13/$0.15/$0.17). ❗ Живой вызов 1K: `usage.cost` $0.151 (у 2.5 Pro в тот же день — $0.246 при тех же 4175
>   image-токенах) — фактическое списание Riverflow Pro выше листинга, оценка в UI занижена. Riverflow 2.6 Pro
>   заявляет `background: transparent` — кандидат на замену прозрачного фона после отключения `gpt-image-1.5`
>   (наш спек параметр `background` пока не передаёт). Остальные вне реестра — прежние осознанные пропуски
>   (`qwen-image-2.1-pro`, `krea/k3-edit`, Recraft V4 Styles, дубли прямых провайдеров, Gemini `*-preview`, `openrouter/auto*`).
>   Текст: **добавлена** `openai/gpt-6.1-terra` (26.10, $1/$5, 1.05M, vision; живой вызов 200). Пропущены
>   `gpt-6.1-terra-pro` (pro-режим), `*:batch`, `~openai/gpt-terra-latest` (плавающий алиас).
> - **Чат:** дрейф `deepseek-v4-pro` $0.955/$1.911 → $1.6/$3.2; `deepseek-v4.1-flash` $0.02/$1.00 → $0.045/$0.50.
>   ⏳ `gpt-5-mini` отключается у OpenAI **11.12.2026** (замена `gpt-5.6-terra`) — дата добавлена в описание модели.
> - **Картинки:** FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги (вкл. `gemini-2.5-flash-image` и `*-preview`) —
>   `/endpoints` 200, status 0. Google: новых депрекейшенов нет (`gemini-3.1-flash-image` устарела 06.10, даты нет).
>   OpenAI: новых image-депрекейшенов нет; `gpt-image-1.5`/`-1-mini` — 01.12.2026 (через 4 недели), прозрачный фон
>   пропадёт. BFL: 22.10 у FLUX 3 Image — произвольные width/height и `match_input`, цены те же; FLUX.2 без даты.
>   Recraft: V4.1 Flash уже в реестре, депрекейшенов нет. xAI: прайс Grok Imagine без изменений, депрекейшенов нет.
> - **Видео:** xAI новее `grok-imagine-video-1.5` не выпускал (1.5 и 1.5-lite уже в реестре).
> - **Классификатор:** `claude-sonnet-4.6` Active (не раньше 17.02.2027). Sonnet 4.5 уходит 30.11.2026 — в реестре нет.
>   Haiku 4.5 — «не раньше 15.10.2026», всё ещё Active.
> - **Публикации:** Perplexity — даты отключения Sonar Chat Completions нет; цены `sonar`/`sonar-pro`/`sonar-deep-research`
>   совпадают с `PERPLEXITY_PRICING`. `OPENAI_PRICING` (reddit-search) совпадает с живыми ценами, дополнен `gpt-6.1-terra`; ❗ `gpt-5-mini` там
>   же — после 11.12 Reddit-поиск с этой моделью начнёт падать (дефолт рубрик — `gpt-5.4`, не задет).
>   Обложки — без изменений, все слаги живы.

> **Аудит 2026-W44 (26.10.2026).**
> - **Механический дифф.** Видео: 30 id, новых нет; вне реестра — прежние осознанные пропуски
>   `flux-video-edit` (v2v-кандидат, контракт не проверен), `flux-video-upscale` (апскейл — режима нет),
>   `heygen/avatar-iv` (lip-sync по аудио — режима нет). `pricing_skus` всех моделей совпали со снимком.
>   Картинки: 63 id на `/models?output_modalities=image` (61 на `/images/models`), новых с W43 нет; вне реестра —
>   прежние пропуски (`qwen-image-2.1-pro` дороже Qwen 3 Pro, `krea/k3-edit` и Recraft V4 Styles требуют входной
>   файл, `openai/gpt-image-1|1-mini|2`/`recraft-v3`/`grok-imagine-image-quality`/`flux.2-klein-4b` — дубли прямых
>   провайдеров, Gemini `*-preview` — ретайрнуты, `openrouter/auto*` — роутеры). Цены Images API всех спеков
>   совпали с `/images/models/{id}/endpoints`. Текст: новых id у вендоров реестра с W43 нет (свежайший —
>   `deepseek-v4.1-flash-1017`, датированный снапшот, пропущен); `*:batch`/`-pro` — пропущены как раньше.
> - **Чат:** дрейф `deepseek-v4.1-flash` $0.04/$0.08 → $0.02/$1.00 (листинг берёт самого дешёвого по входу
>   реселлера, OpenInference). ❗ Anthropic в API-версии `2026-10-21` убрал `temperature`/`top_p`/`top_k`
>   (400; для Claude 4.7+ — и на старых версиях при не-дефолтном значении). Через OpenRouter у нас всё
>   работает: живые вызовы Haiku 5.5 / Sonnet 4.6 / Sonnet 5.5 с `temperature:0.3, top_p:0.9` — 200
>   (OpenRouter сам снимает параметры). При переходе на прямой Anthropic API параметры надо убрать.
> - **Картинки:** OpenAI `gpt-image-1` отключена 23.10 (живой вызов: 400 «The model 'gpt-image-1' does not exist»,
>   хотя в `/v1/models` ещё числится) — убрана из `seed-models.ts`/`cost-calculator.ts`/`capabilities.ts`,
>   строка `model_registry` деактивирована (и `RETIRED_OPENAI_MODELS` в `actions/models.ts` для идемпотентности).
>   Генераций ею не было. Google: `gemini-3.1-flash-image` устарела (06.10, даты нет), `gemini-2.5-flash-image`
>   всё ещё жива на OpenRouter (status 0). FLUX.2 pro/max/flex, Seedream 4.5, все Gemini-слаги — живы.
>   BFL: новых моделей кроме FLUX.3 Image/Klein (уже в реестре) нет, депрекейшенов FLUX.2 нет.
> - **Видео:** изменений нет; xAI новее `grok-imagine-video-1.5` не выпускал, депрекейшенов нет.
> - **Классификатор:** `claude-sonnet-4.6` Active (не раньше 17.02.2027). Haiku 4.5 — «не раньше 15.10.2026»,
>   по-прежнему Active. Sonnet 4.5 уходит 30.11.2026 — в реестре нет.
> - **Публикации:** обложки — добавлена **Nano Banana 2.1** (`google/gemini-nano-banana-2.1`, Images API, живой
>   вызов 1K 16:9 = $0.036) и стала дефолтом стиля «минимализм» вместо устаревшей Nano Banana 2 ($0.067).
>   Perplexity: Sonar Chat Completions жив (`sonar-pro` / `sonar-deep-research` — 200), в changelog даты
>   отключения нет; новое ограничение — `max_tokens` ≥ 16 (наш `validateKey` шлёт 1 → 400, но 400 и так
>   считается «ключ ОК»). `OPENAI_PRICING` (reddit-search) и `PERPLEXITY_PRICING` совпадают с живыми ценами.

---

## Recraft (прямой API) — вектор

В реестре одна модель: `recraft-v3-vector` (SVG, $0.08/изобр.).

> 🔎 **Обновление 2026-10-07 (тексты, сверка с живым `/models`).**
> - **Добавлены флагманы:** `openai/gpt-6.1-sol` ($2/$10, 1.05M), `openai/gpt-6-astra` ($10/$50),
>   `openai/gpt-6-luna` ($0.1/$0.5), `anthropic/claude-fable-5.1` ($10/$50, 1M), `google/gemini-3.8-flash`
>   ($0.75/$3.75), `x-ai/grok-4.7` ($2/$6, 500K), `deepseek/deepseek-v4.1-flash` ($0.05/$1.2, vision),
>   `qwen/qwen3.8-max-0902` ($2/$6, 1M) и `qwen/qwen3.8-flash` ($0.15/$0.47) — новый вендор `qwen` в
>   `text-models.ts`. `-pro`-варианты GPT-6 (`reasoning.mode: pro`, «тратит заметно больше») не добавлены.
>   Qwen 3.8 Max взят в dated-слаге `-0902` (стабильного `qwen3.8-max` в списке нет; `max-prime` — отдельный
>   дорогой SKU $4/$12): если слаг уберут, аудит покажет `missing`.
> - **Дрейф цены:** `deepseek/deepseek-v4-pro` $0.955/$1.911 → **$0.209/$0.418** (в W41 дрейф был
>   отмечен в заметке, но `pricing` не обновили). После правки `auditTextPricing` по всему реестру пуст.
> - Описания GPT-5.4/5.5, Gemini 3.5 Flash, Grok 4.3 больше не называют себя «новейшими».
> - `reddit-search.ts` `OPENAI_PRICING` дополнен `gpt-6.1-sol`, `gpt-6-sol`, `gpt-6-astra`, `gpt-6-luna`;
>   `cover-models.ts` без изменений (все его slug'и живы, цены совпадают).
> - Не менялось (продуктовые решения): `DEFAULT_TEXT_MODEL` остаётся `claude-sonnet-4.6`
>   (Sonnet 5.5 сейчас дешевле и новее), дефолт классификатора мониторинга.

> 🔎 **Аудит 2026-W30:** у Recraft вышла линейка **V4.1**, и она дешевле V4 при
> том же назначении: V4.1 Vector $0.08 (= V3), V4.1 растр $0.035 против $0.04 у V4,
> V4.1 Pro растр $0.21 против $0.25 у V4 Pro. Депрекейшенов **нет вообще** — всё
> от V2 до V4.1 продолжает работать, так что `recraft-v3-vector` не горит.
> Апгрейд на `recraft-v4.1-vector` — по желанию владельца (цена та же, качество
> новее); не делаем автоматически, т.к. точный id модели в API не подтверждён
> живым вызовом (нужен ключ recraft.ai).

---

## Сравнение цен (1024x1024, стандарт)

| Модель | Цена |
|--------|------|
| OpenAI gpt-image-1-mini (low) | $0.005 |
| OpenAI gpt-image-1-mini (medium) | $0.011 |
| xAI Grok Imagine | $0.020 |
| FLUX.2 Pro | $0.030 |
| OpenAI gpt-image-1.5 (medium) | $0.034 |
| Gemini 2.5 Flash | $0.039 |
| Seedream 4.5 | $0.040 |
| xAI Grok Imagine Quality | $0.050 |
| FLUX.2 Flex | $0.060 |
| Gemini 3 Pro | $0.080 |
| GPT-5 Image (OpenRouter) | $0.100 |
| OpenAI gpt-image-1.5 (high) | $0.133 |

---

## 4. Perplexity (контент-pipeline)

**Endpoint:** `POST https://api.perplexity.ai/chat/completions` (streaming)

Используется только в разделе «Публикации» для шага Deep Research —
сбора свежего веб-контекста по рубрике.

### Модели

| Модель | ID | Назначение |
|--------|-----|-----------|
| Sonar Deep Research | `sonar-deep-research` | Глубокий веб-ресёрч за окно дней (по умолчанию) |
| Sonar Pro | `sonar-pro` | Быстрее и дешевле, ниже глубина |
| Sonar | `sonar` | Минимальный, для проверки ключа |

### Параметры

| Параметр | Значения |
|----------|----------|
| `reasoning_effort` | `low` / `medium` / `high` |
| `web_search_options.search_type` | `pro` |
| `web_search_options.search_context_size` | `low` / `medium` / `high` |
| `return_citations` | true (всегда) |
| `stream` | true (всегда, чтение SSE) |

Ценообразование считается грубо по prompt/completion-токенам (см.
`PERPLEXITY_PRICING` в `src/lib/content/perplexity-search.ts`) — учитывается
в `user.totalSpent` как и остальные провайдеры.

> 🔎 **Аудит 2026-W32.** Цены трёх наших моделей у Perplexity не изменились
> (sonar $1/$1, sonar-pro $3/$15, sonar-deep-research $2 in / $8 out + reasoning $3/M
> — совпадает с `PERPLEXITY_PRICING`). В прайсе появился **новый тир
> `sonar-reasoning-pro` ($2 in / $8 out)** — reasoning-модель между pro и
> deep-research; в реестр (`perplexity.ts` listModels + `PERPLEXITY_PRICING`)
> **не добавлен** — расширение выбора моделей в UI это продуктовое решение владельца.
> Также Perplexity переименовала «Chat Completions» → **Agent API** (миграция
> интерфейса, не отключение). Наш `POST /chat/completions` пока работает — следить,
> не появится ли дата отключения старого пути.
>
> ⚠️ **Аудит 2026-W40: дата появилась — Sonar Chat Completions поддерживается до
> 27.09.2026.** На 28.09 путь ещё отвечает 200, но нужна миграция на Agent API
> (`/v1/agent`, пресеты `fast`/`low`/`high`) — см. заметку аудита W40 выше.

---

## 6. OpenRouter — классификатор «Мониторинга»

В разделе «Мониторинг» (режим `topics`) используется AI-классификатор: для
каждого собранного из Telegram/сайта поста определяет одно из трёх —
`close` (близкое совпадение с темой), `indirect` (косвенное), `none`.
С каждым ответом возвращает короткое обоснование («почему модель так решила»).

**Дефолт:** `anthropic/claude-sonnet-4.6` — выбран по итогам реальных тестов
на 487 постах с двумя темами:

| Модель | Время | Цена | Найдено | Точность close |
|--------|-------|------|---------|----------------|
| Haiku 4.5 | 6.8 мин | $0.48 | 72 | средняя (либеральный) |
| **Sonnet 4.6** | **10.5 мин** | **$1.15** | 46 | **высокая** |
| Gemini 3.1 Pro | 26 мин | $2.16 | 36 | очень высокая, но дорого/медленно |

Пользователь может переключить модель в настройках шаблона на любую из
доступных (Haiku 4.5, Sonnet 4.6, Opus 4.7, GPT-5-mini, GPT-5.4, GPT-5.5,
Gemini 3 Flash, Gemini 3.5 Flash, Gemini 3.1 Pro, Grok 4.3, Grok 4.20).

> 🔎 **Кандидат на смену дефолта (аудит 2026-W30):** вышла `anthropic/claude-sonnet-5`
> — на OpenRouter $2/$10 против $3/$15 у Sonnet 4.6, то есть новее И дешевле
> (вводная цена до 31.08.2026, потом возврат к $3/$15). Дефолт классификатора
> **намеренно не меняли**: таблица выше — результат замеров на 487 постах, и
> переключать модель без повторного замера значит потерять это обоснование.
> Прогнать тот же бенчмарк на Sonnet 5 и решить по цифрам.

- **Endpoint:** `POST https://openrouter.ai/api/v1/chat/completions`
- **Параметры:** `temperature: 0` (без `response_format` — несовместимо с Gemini через OpenRouter)
- **Батчи:** 8 постов на один запрос (`classifier.batchSize`)
- **Промпт:** строгий тематический фильтр, явный запрет расширять тему
  (страна/площадка/предмет должны совпадать со специфическим описанием темы)
- **Прогресс:** инкрементальные обновления `monitoring_runs.artifacts.classifierLog`
  после каждого батча для UI-прогресс-бара с оценкой оставшегося времени

## 5. OpenAI Responses API (Reddit-поиск)

**Endpoint:** `POST https://api.openai.com/v1/responses`

Используется в pipeline «Публикаций» для опционального шага сбора
Reddit-обсуждений: запускается web-search-tool, модель сама ходит
по тредам и возвращает структурированный отчёт.

Модели — те же, что используются в чате (`gpt-5.4`, `gpt-5.5`, GPT-6.x). `gpt-5-mini` убран в W51 (OpenAI отключила 11.12.2026).
Учёт стоимости — по `input_tokens` / `output_tokens` из ответа.

> ✅ **W51: `gpt-5-mini` убран** из `OPENAI_PRICING`, чата и capabilities (все рубрики на `gpt-5.4`). История:
> **`gpt-5-mini` — на исходе.** Датированный снапшот `gpt-5-mini-2025-08-07`
> отключается **11.12.2026**. ❗ Замена в таблице депрекейшенов OpenAI теперь —
> **`gpt-5.6-terra`** (в W31 значилась `gpt-5.4-mini`; сверено W32: вся базовая
> линейка gpt-5 / -mini / -nano / -pro уходит на GPT-5.6 Sol/Terra/Luna).
> Покрыт ли тем же сроком голый алиас `gpt-5-mini` (а мы пиним именно его), OpenAI
> явно не пишет — считаем, что резолвится в отключаемый снапшот, и мигрируем заранее.
> Цены в `OPENAI_PRICING` (`reddit-search.ts`) сверены с `text-models.ts` —
> расхождений нет. У `gpt-5.4`/`gpt-5.5` дат отключения не объявлено, но
> обе съехали в legacy: актуальная линейка — GPT-5.6 (Sol $5/$30, Terra $2.5/$15,
> Luna $1/$6, все на OpenRouter). Кураторское решение по 5.6 — за владельцем.

Шаг можно отключить per-рубрика в UI (вкладка «Параметры» → Reddit-поиск),
тогда OpenAI-ключ не требуется.

---

## Видео (OpenRouter)

Генерация видео идёт через OpenRouter **тем же API-ключом**, что картинки и чат
(`provider = "openrouter"`). Провайдер асинхронный (job → polling).

### API
- `POST /api/v1/videos` → `{ id, polling_url, status: "pending" }`
- `GET /api/v1/videos/{id}` → `{ status: pending|in_progress|completed|failed, unsigned_urls[], usage: { cost } }`
- `GET /api/v1/videos/{id}/content?index=0` → сырые байты mp4
- Заголовки те же: `Authorization: Bearer`, `HTTP-Referer`, `X-Title`
- Тело: `model`, `prompt`, `duration`, `resolution`, `aspect_ratio`, `generate_audio`, `frame_images` (i2v), `seed`
- ❗ `frame_images` — массив **объектов**, не строк. Каждый: `{ type: "image_url", image_url: { url }, frame_type: "first_frame" | "last_frame" }`. `url` принимает data:-URI или ссылку. Передача массива строк → 400 `expected object, received string` (i2v молча падает, t2v работает). См. `src/lib/providers/video/openrouter-video.ts`.

### Модели (курировано; цена ≈ за секунду, биллинг по факту `usage.cost`)
| Модель | t2v/i2v | Звук | Длит., сек | Разрешение | ≈$/сек |
|--------|---------|------|------------|------------|--------|
| `bytedance/seedance-2.0` | оба | да | 4/8/12 | 480p/720p/1080p/4K | ~0.07 |
| `alibaba/happyhorse-1.1` | оба | нет¹ | 4/8/12 | 720p/1080p | ~0.099 |
| `google/veo-3.1` | оба | да | 4/6/8 | 720p/1080p/4K | ~0.40 |
| `google/veo-3.1-fast` | оба | да | 4/6/8 | 720p/1080p/4K | ~0.12 |
| `google/veo-3.1-lite` | оба | да | 4/6/8 | 720p/1080p | ~0.05 |
| `minimax/hailuo-3` | оба | да³ | 5/10 | 2K | ~0.13 |
| `runway/gen-4.5` | оба | нет | 5/10 | 720p | ~0.12 |
| `black-forest-labs/flux-3-video` | оба | да⁴ | 5/10/15/20 | 720p/1080p/2K/4K | ~0.15–0.41 (W52) |
| `black-forest-labs/flux-3-1-video` (W51) | оба | да⁴ | 5–20 | 720p/1080p/2K/4K | ~0.12–0.41 (high) |
| `minimax/hailuo-3-max` | оба | нет | 5/10/15 | 480p/768p | ~0.05–0.08 |
| `minimax/hailuo-2.3` | оба | нет | 6/10 | 1080p | ~0.082 |
| `alibaba/wan-3.0` | оба | да | 5–30 | 480p/720p/1080p | ~0.10 |
| `alibaba/wan-3.0-prime` | оба | да | 5–30 | 480p/720p/1080p | ~0.14 |
| `alibaba/happywan` (W51) | оба | да | 2–45 | 480p/720p/1080p | ~0.05–0.20 |
| `alibaba/happywan-prime` (W51) | оба | да | 2–45 | 480p/720p/1080p/4K (W52) | ~0.068–0.51 |
| `bytedance/seedance-2.6` (W52) | оба | да | 4–30 | 720p/1080p/4K | ~0.25–1.01 |
| `bytedance/seedance-2.6-flash` (W53) | оба | да | 4–30 | 720p/1080p | ~0.10–0.20 |
| `meta/muse-video-2` (W52) | только t2v | встроен | 4–30 | 720p | ~0.08 |
| `bytedance/seedance-2.5` | оба | да | 4–30 | 480p/720p/1080p (W49) | ~0.10–0.57 |
| `bytedance/seedance-2.5-flash` (W48) | оба | да | 4–30 | 480p/720p | ~0.067–0.15 |
| `bytedance/seedance-2.0-fast` | оба | да | 4/8/12 | 480p/720p | ~0.054–0.12 (W49) |
| `bytedance/seedance-2.0-mini` | оба | да | 4/8/12 | 480p/720p | ~0.034–0.076 |
| `x-ai/grok-imagine-video` | оба | нет | 5/10 | 480p/720p | ~0.06 |
| `x-ai/grok-imagine-video-1.5` | оба² | нет² | 5/10 | 480p/720p/1080p | ~0.08–0.25 |
| `x-ai/grok-imagine-video-1.5-lite` | оба | нет | 5/10/15 | 480p/720p/1080p | ~0.02–0.14 |
| `heygen/heygen-video-1` | оба | встроен⁵ | 5–30 (W51) | 480p/768p/1080p/2K | ~0.02–0.075 (W51) |
| `google/gemini-omni-1.2-flash` (W46) | оба | да (в цене) | 3/5/8/10/12/15 | 360p/720p/1080p/4K | ~0.023–0.209 |
| `tbc/mischief-1` | только i2v | нет | 3/5 | 480p/720p (16:9) | ~0.005–0.01 |
| `tbc/mischief-2` (W53) | оба | да | 5/10/15 | 768p (16:9/9:16) | 0.02 |

W49: Kling 3.0 Pro/Std, Kling O1, Wan 2.6 и Wan 2.7 пропали с OpenRouter (`POST /videos` → 404
«No endpoints found») и убраны из реестра. Wan 2.7 в режиме «Картинка + звук» идёт через fal — не затронута.

Источник правды — `src/lib/providers/video-models.ts`. Цены за секунду — ориентир для UI;
точная сумма берётся из ответа OpenRouter (`usage.cost`) после генерации.

> 🆕 **Обновление 2026-10-07 (по запросу владельца, сверка с живым `GET /videos/models`, 30 моделей).**
> - **Добавлены:** `x-ai/grok-imagine-video-1.5-lite` (480p $0.02 / 720p $0.03 / 1080p $0.14, 1–15 сек, t2v+i2v),
>   `minimax/hailuo-3-max` (480p $0.05 / 768p $0.08, 5–15 сек, first/last-кадр, без звука),
>   `alibaba/wan-3.0-prime` (480p $0.068 / 720p $0.14 / 1080p $0.28, 2–30 сек, звук),
>   `bytedance/seedance-2.0-mini` ($0.0000035/токен → 480p $0.0336 / 720p $0.0756),
>   `bytedance/seedance-2.5` ($0.0000107/токен → 480p $0.1028 / 720p $0.2311, 4–30 сек),
>   `heygen/heygen-video-1` (480p $0.02 / 768p $0.03 / 2K $0.09, 5–15 сек; новый вендор `heygen`).
>   Seedance считается по формуле из `video-models.ts` (ширина × высота × 0.0234375 × цена токена).
>   Это отменяет заметки выше «НЕ добавлена» для `seedance-2.5`, `seedance-2.0-mini`, `wan-3.0-prime`
>   и `hailuo-3-max` (там — историческое обоснование; решение владельца изменилось).
> - **Удалена:** `openai/sora-2-pro` — исчезла из `/videos/models`, `GET /models/openai/sora-2-pro/endpoints` → `endpoints: []`.
> - **Исправлено:** `x-ai/grok-imagine-video-1.5` теперь отдаёт `supported_aspect_ratios` (16:9, 9:16, 1:1, 4:3, 3:4, 3:2, 2:3),
>   а его описание на OpenRouter — «из текстовых промптов, с опциональным стартовым кадром», поэтому режим расширен
>   до t2v+i2v (ниже примечание ² про «только i2v» устарело). ⚠️ Реальной генерацией t2v не проверялось.
>   Описание `alibaba/wan-3.0`: Prime — «быстрый режим» (по описанию OpenRouter), а не «премиум».
> - Остальные записи сверены с живыми capabilities (длительности/разрешения/форматы — подмножества живых,
>   `pricing_skus` совпали со снимком, дрейф `auditVideoPricing` пуст).
> - **Не добавлены (нужен входной ВИДЕО-файл):** `runway/aleph-2`, `black-forest-labs/flux-video-edit`,
>   `black-forest-labs/flux-video-upscale` — отдельная фича. `heygen/avatar-iv` — фото → говорящая голова:
>   нет `supported_frame_images`/длительностей, цена `duration_seconds` $0.05, параметры только
>   `voice_id`/`voice_settings`/`motion_prompt`/… — не вписывается в форму `prompt + frame_images`
>   (нужен звук/голос на входе). Крон `model-check` будет показывать эти четыре как «новые» — ожидаемо.
> - ⁵ `heygen/heygen-video-1`: звук (диалоги, фон, эффекты) генерируется всегда, `generate_audio:false`
>   (параметра нет), поэтому `supportsAudio:false`, `builtInAudio:true` — в UI «Звук встроен и не отключается».
>   Отдельные SKU `reference_duration_seconds_*` ($0.04/$0.06/$0.18) — тариф с референсами, в оценку не входит.

> ³ **Новинки аудита 2026-W32:** `minimax/hailuo-3` (MiniMax H3 — 2K-only, длит. 5–15,
> `generate_audio:true`, i2v по first/last-кадру; SKU `duration_seconds` $0.13 + `reference_images`
> $0.04 за i2v-кадр) и `runway/gen-4.5` (Runway, t2v+i2v по первому кадру, 720p, без звука,
> `cents_per_second_output` 12 → $0.12/сек). У hailuo-3 звук есть, но **русская озвучка не
> подтверждена** (`russianSpeech:"partial"`).
>
> ⁴ **Новинка аудита 2026-W33: `black-forest-labs/flux-3-video`** (BFL, канонический слаг
> `-20260804`) — первая видеомодель линейки FLUX. t2v + i2v по опорным кадрам (первый/последний)
> + продолжение клипа, 720p/1080p, длит. 5–20 сек, `generate_audio:true`. Цена по SKU
> `cents_per_second_output`: 720p 17¢ → $0.17/сек, 1080p 29¢ → $0.29/сек (продолжение клипа
> дороже — 41/53¢, в оценку за секунду не входит). Звук есть, но **русская речь не подтверждена**
> (`russianSpeech:"partial"`). Это делает нашу же пометку W32 «FLUX 3 без публичного API»
> частично устаревшей — видеочасть открылась (image-часть FLUX 3 всё ещё 404, см. раздел
> OpenRouter выше).
>
> ✅ **`runway/aleph-2` добавлен 2026-10-07 как режим «Видео → видео»** (см. подраздел ниже) —
> раньше сознательно пропускался, пока пайплайн не принимал входное видео.
>
> ⏭️ **`bytedance/seedance-2.5` (07.08.2026) — новая, но пока НЕ добавлена (решение владельца).**
> Появилась в `/videos/models` (канонический слаг `-20260807`). Это t2v/i2v (first/last-кадр),
> но **сайдгрейд к нашему дефолту `seedance-2.0`, а не апгрейд**: максимум 720p (у 2.0 — до 4K)
> и дороже за секунду (`video_tokens` $0.0000107 → 720p ≈ $0.23/сек против $0.15 у 2.0). Плюс —
> длинный формат (до 30 сек), мультиреференс, редактирование и продолжение видео. Добавлять
> имеет смысл только если нужен именно long-form/editing; иначе плодит путаницу («2.5» хуже «2.0»
> по разрешению). Крон `model-check` будет показывать её как «новую» — это ожидаемо.
>
> 🔎 **Аудит 2026-W34: дрейф цены ByteDance-семейства (правка `price` + снимок SKU).**
> ByteDance пересобрал токенные тарифы Seedance (сверено живым `GET /videos/models`):
> `seedance-2.0-fast` подешевел `video_tokens` $0.0000056 → $0.0000042 (−25%; 720p оценка
> $0.121 → $0.0907, 480p $0.0538 → $0.0404); у дефолтного `seedance-2.0` появился
> поресольюшн-тариф — 1080p $0.0000077, 4K $0.000004, из-за чего **4K подешевел почти
> вдвое** ($1.36 → $0.78/сек), 1080p чуть подрос ($0.34 → $0.37). Обновлены `price` и снимок
> `VIDEO_PRICING_SKUS` (иначе drift-аудит молчал бы ложно). База 480p/720p ($0.000007) не менялась.
>
> ⏭️ **`bytedance/seedance-2.0-mini` (W34) — новая, но НЕ добавлена.** Появилась в `/videos/models`:
> t2v/i2v (first/last-кадр), звук, до 720p, длит. 4–15 сек, `video_tokens` $0.0000035 (720p ≈ $0.076,
> 480p ≈ $0.034). Дешевле `seedance-2.0-fast` лишь на ~17% и ниже качеством; ультрабюджетную нишу
> уже держит `seedance-1-5-pro` (~$0.01–0.06). Добавление плодит дубли в списке — оставлено на
> владельца. Крон `model-check` будет показывать её как «новую» — это ожидаемо.

> 🆕 **Аудит 2026-W36: добавлена `alibaba/wan-3.0`** (канонический слаг `-20260824`) — новейшее
> поколение Wan и прямой апгрейд к нашим `wan-2.6`/`wan-2.7`. Проверено живым `GET /videos/models`:
> t2v/i2v (только `first_frame`), `generate_audio:true`, разрешения **480p/720p/1080p** (добавился
> дешёвый 480p), длительности **2–30 сек** (в реестре курировано `5/10/15/20/30` — длинный формат),
> aspect 16:9/9:16/1:1/4:3/3:4. Цена по SKU `duration_seconds_Xp`: 480p $0.05, 720p $0.10, 1080p $0.20
> (1080p вдвое дороже плоских $0.10 у 2.7 — на высоком разрешении оценка выше). Звук отдельного SKU
> не имеет → в цену включён; русская речь не подтверждена (`russianSpeech:"partial"`). Снимок SKU
> добавлен в `VIDEO_PRICING_SKUS` для drift-аудита.
>
> ⏭️ **`alibaba/wan-3.0-prime` (27.08.2026) — НЕ добавлена (премиум-вариант).** Те же форматы и
> длительности, что у `wan-3.0`, но дороже: 480p $0.068 / 720p $0.14 / 1080p $0.28. Оставлена на
> усмотрение владельца, чтобы не плодить дубли Wan (уже 2.6/2.7/3.0); документирована здесь как
> ожидаемая «новая» в кроне `model-check`.

> ❗ **Звук влияет на цену.** У моделей со звуком цена в таблице — с включённым
> звуком (он включён по умолчанию): Kling 3.0 Pro $0.112→$0.168, Std $0.084→$0.126.
> Seedance/Wan за звук берут столько же; Veo считает звук по отдельному тарифу.
> `alibaba/wan-2.6` теперь **генерирует звук** (`generate_audio:true` в API — раньше было
> `false`; обновлено в аудите 2026-W27), но русская озвучка не гарантирована.
>
> ¹ `alibaba/happyhorse-1.1` (лидер слепых тестов арены, ~июнь 2026) у вендора заявлен
> с нативным звуком/lip-sync, но на OpenRouter `generate_audio` не выставляется
> (`null`), а i2v принимает только первый кадр — поэтому в реестре `supportsAudio:false`.

> ² **Grok Imagine Video 1.5** (исторически: на момент W30 — «только i2v»; с 07.10.2026 в реестре t2v+i2v, см. выше) — появилась на OpenRouter 19.07.2026 (канонический слаг
> `x-ai/grok-imagine-video-1.5-20260719`) и добавлена в реестр в аудите 2026-W30.
> ❗ Это **image-to-video ONLY**: карточка модели на docs.x.ai описывает её как «оживить
> кадр по текстовому промпту», а reference-to-video прямо не поддерживается («requires
> `grok-imagine-video`»). Поэтому `modes: ["i2v"]`, а в `/api/video/generate` есть
> зеркальная проверка: запрос без картинки → 400 с понятным текстом (иначе ушёл бы
> как t2v и упал у провайдера).
>
> Звук: xAI в официальных доках про звук у 1.5 **молчит**, OpenRouter отдаёт
> `generate_audio: null` и не имеет audio-SKU → в реестре `supportsAudio: false`
> (как у happyhorse-1.1). Сторонние агрегаторы заявляют нативный lip-sync, но
> противоречат друг другу — не кодируем как факт без живой проверки.
>
> `supported_aspect_ratios` у 1.5 — `null` (формат наследуется от стартового кадра),
> поэтому `aspectRatios: []` и параметр `aspect_ratio` в API не отправляется.
> Цена по SKU OpenRouter: 480p $0.08 / 720p $0.14 / 1080p $0.25 за секунду
> (прямой прайс xAI — плоские $0.080/сек).

### Видео → видео (`runway/aleph-2`, режим `v2v`)

Заменяет персонажа, одежду или обстановку в загруженном ролике, сохраняя движения и мимику.
Проверено живым вызовом 2026-10-07.

- **Запрос:** `POST /api/v1/videos` с `{ model, prompt, aspect_ratio, input_references: [{ type: "video_url", video_url: { url } }] }`.
  Полей `duration`/`resolution`/`generate_audio` нет — длина результата ≈ длине исходника, звук исходника сохраняется.
  Поддерживаются `seed` и passthrough `contentModeration`, `keyframes` (у нас не используются).
  Соотношения сторон: 16:9, 4:3, 3:2, 1:1, 2:3, 3:4, 9:16, 21:9.
- ❗ `url` ДОЛЖЕН быть публичным HTTPS. `data:`-URI отвергаются («Only HTTPS URLs are allowed»). Поэтому исходник
  кладётся в MinIO и отдаётся провайдеру по временной ссылке `https://<домен>/api/media-link/<токен>/source.mp4`
  (токен 256 бит, в БД только SHA-256, TTL 24 ч, отзыв при завершении задачи). Публичный адрес — `BETTER_AUTH_URL`
  (запасной `NEXT_PUBLIC_APP_URL`), оба в `.env` = `https://mediagenerator.sanktum.net`; не-https — ошибка.
- **Цена:** живой SKU `cents_per_second_output: 28` ($0.28/сек), `minimum_cents_per_generation: 56` ($0.56 минимум).
  ❗ Замеры: исходник 7.2 сек → `usage.cost` $1.40; исходник 4.0 сек (E2E через наше приложение) → тоже $1.40
  (= ровно 5 × $0.28: Runway тарифицирует минимум 5 сек, а не $0.56 из SKU). Поэтому оценка в UI = max($1.40, секунды × $0.28);
  для длинных исходников ставка $0.28/сек замером не подтверждена. Биллинг — по факту `usage.cost`.
- **Модерация:** откровенные формулировки про фигуру/одежду («busty», «curvy», «low-cut») → задача `failed` с
  `Runway video generation was rejected by content moderation: SAFETY.INPUT.MULTIMODAL...`; нейтральные («элегантное
  вечернее платье») проходят. Упавшая задача не тарифицируется. Пользователю показывается русская подсказка
  (`humanize-error.ts`).
- **Выход:** ~612×1088 для исходника 9:16, со звуком исходника.

### fal.ai (Kling Motion Control, замена голоса Chatterbox HD) — подготовлено, без ключа спит

Подробная инструкция по подключению — `docs/FAL_SETUP.md`. Адаптер `src/lib/providers/video/fal-video.ts` работает
через queue REST API (`POST https://queue.fal.run/<model-id>` → `status_url` → `response_url`, заголовок
`Authorization: Key <ключ>`), входные файлы — публичные HTTPS-ссылки того же `/api/media-link`.
**Живым вызовом не проверено** (ключа fal в системе нет): контракт взят из документации и `llms.txt` моделей.

| Функция | fal model id | Цена (fal.ai, 2026-10-07) |
|---|---|---|
| Kling Motion Control, standard | `fal-ai/kling-video/v3/standard/motion-control` | $0.126 / сек выходного видео |
| Kling Motion Control, pro | `fal-ai/kling-video/v3/pro/motion-control` | $0.168 / сек |
| Замена голоса, Chatterbox HD | `resemble-ai/chatterboxhd/speech-to-speech` | $0.02 за начатую мин |

ElevenLabs через fal (`fal-ai/elevenlabs/voice-changer`, $0.30 за начатую минуту) больше не используется: fal не
даёт выбрать модель, русская речь выходила с английским акцентом. Замена голоса ElevenLabs теперь напрямую — ниже.

Kling MC: `image_url` (персонаж) + `video_url` (движение) + `character_orientation` (`video` — видео до 30 сек,
`image` — до 10 сек) + опц. `prompt`. fal не отдаёт стоимость в ответе — биллинг по оценке (секунды × цена).

### ElevenLabs (замена голоса) — напрямую

Подключение — `docs/ELEVENLABS_SETUP.md`. Модуль `src/lib/providers/elevenlabs.ts`, заголовок `xi-api-key`.
`POST https://api.elevenlabs.io/v1/voice-changer/{voice_id}?output_format=mp3_44100_128` (multipart: `audio`,
`model_id=eleven_multilingual_sts_v2`, `voice_settings` JSON-строкой, `remove_background_noise`, опц. `seed`) — синхронно,
тело ответа = mp3 (7 сек звука ≈ 2-5 сек ответа). Отрезок до 5 минут. Голоса — любой voice_id библиотеки
(`GET /v1/shared-voices`) или стандартные (`GET /v1/voices`), добавлять в аккаунт не нужно. Цена ≈ $0.12 за минуту звука
пропорционально длине (22 сек = 216 кредитов при тарифе 40 000 кредитов). Проверено живыми вызовами 2026-10-25.

Озвучка (`/voice`): `POST /v1/text-to-speech/{voice_id}?output_format=mp3_44100_128`, JSON `{text, model_id,
voice_settings, language_code?, seed?}` → mp3. Модели `eleven_v4` ($0.08/1к симв., до 10 000), `eleven_v4_turbo`
($0.04, до 10 000), `eleven_v3` ($0.08, до 5 000), `eleven_multilingual_v2` ($0.08, до 10 000; единственная из них с
`style` и `use_speaker_boost`). `speed` 0.7–1.2 принимают все четыре (проверено живыми вызовами).

### Поток
`POST /api/video/generate` (submit) → `GET /api/video/[id]/status` (polling, скачивание mp4 в S3 при `completed`)
→ `GET /api/videos/[id]` (раздача mp4 с Range). Подробнее — в `ARCHITECTURE.md`.

---

## Безопасность API ключей

- Ключи шифруются AES-256-GCM перед сохранением в БД
- Клиент видит только hint (последние 4 символа)
- Расшифровка происходит только на сервере при генерации
- При регистрации новый юзер получает копии ключей админа (зашифрованные)
- Fallback: если у юзера нет ключа — используется ключ админа
