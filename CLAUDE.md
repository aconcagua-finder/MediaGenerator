@AGENTS.md

# MediaGenerator

Веб-приложение для генерации изображений через API нейросетей.
Подробности в `docs/`.

## Ключевые файлы документации

- `docs/ARCHITECTURE.md` — стек, структура проекта, схема БД, потоки данных
- `docs/ROADMAP.md` — фазы реализации с задачами и критериями проверки
- `docs/PROVIDERS.md` — описание API провайдеров, модели, параметры, цены
- `docs/PROGRESS.md` — трекер выполнения (обновлять после каждой задачи!)

## Правила для сессий разработки

1. **Перед началом работы** — прочитай `docs/PROGRESS.md` чтобы понять что уже сделано
2. **Выбери задачу** из `docs/ROADMAP.md` (идти по порядку фаз)
3. **После завершения задачи** — обнови `docs/PROGRESS.md` (поставь [x] и добавь строку в таблицу завершённых)
4. **Коммить** после каждой логически завершённой задачи
5. **Тестируй** — каждая фаза имеет секцию "Проверка" в ROADMAP.md

## Стек (кратко)

- Next.js 15 (App Router) + React 19 + TypeScript
- PostgreSQL 16 + Drizzle ORM
- shadcn/ui + Tailwind CSS 4 (тёмная тема)
- Better Auth (роли: admin/user)
- MinIO S3 (хранилище изображений)
- Docker Compose (деплой)

## Язык интерфейса

Русский. Все тексты в UI на русском языке.

## Эксплуатация (деплой и типовые сбои)

Проект работает в Docker **локально на маке**, наружу торчит через cloudflared-туннель
(`mediagenerator.sanktum.net` → `localhost:3001`). Никакого удалённого сервера нет -
`postgres`, `minio`, `app`, `cron` крутятся в Docker Desktop.

**Сбой: MinIO отдаёт "Storage backend has reached its minimum free drive threshold.
Please delete a few objects to proceed."**
Это НЕ про объём картинок в бакете (сам бакет обычно ~сотни МБ). MinIO живёт на диске
Docker-VM (`/dev/vda1`, потолок ~58 ГБ), и когда VM забивается до ~99%, MinIO включает
защиту минимального свободного места и отказывается писать. Совет из ошибки "удалите
объекты" вводит в заблуждение - удалять в бакете нечего.

Диагностика и фикс:
```sh
docker run --rm alpine df -h /                    # свободное место в Docker-VM
docker exec mediagenerator-minio-1 df -h /data    # то же глазами MinIO
docker system df                                  # кто занял: обычно Build Cache + Images
docker builder prune -af                          # регенерируемый кэш, данные не трогает
docker image prune -f                             # только висячие образы
```
Build cache легко нарастает до 30-40 ГБ от повторных сборок этого и соседних проектов
(mixbreaker, tilda, pc) - они делят один Docker-VM. НЕ делать `docker volume prune`
и `docker system prune -a`: снесёт тома/образы остановленных pc_* контейнеров.
Проверка фикса - тестовая запись в бакет через `mc` внутри контейнера minio.

## Подсказки по разделам

### Мониторинг (`/monitoring`)

Раздел собирает посты из Telegram-каналов и сайтов по интервалам,
опционально классифицирует их AI-моделью.

**Ключевые файлы:**
- `src/lib/monitoring/pipeline.ts` — оркестратор, `safeRunPipeline`, `computeNextRunAt`
- `src/lib/monitoring/sources/telegram.ts` — парсер `t.me/s/{handle}` (без авторизации)
- `src/lib/monitoring/sources/website.ts` — RSS/Atom + windows-1251 + извлечение дат из URL
- `src/lib/monitoring/sources/infer-date.ts` — fallback-парсинг дат когда RSS не отдал
- `src/lib/monitoring/classifier.ts` — батч-классификация через OpenRouter
- `src/lib/monitoring/seed.ts` — встроенный шаблон «Ольга»
- `src/lib/monitoring/categorize-source.ts` — мессенджер/соцсеть/сайт
- `src/components/monitoring/*` — UI (shell, run-detail, sources/topics/schedule панели, фильтры, избранное)

**Архитектурные принципы:**
1. **Manual «Запустить сейчас» НЕ двигает `next_run_at`** — иначе пользователь сбивает scheduled
2. **Cron-tick каждые 15 минут** — догоняет пропущенные scheduled-запуски (после выключения docker)
3. **Concurrency: 2 для Telegram, 5 для website** — TG банит при множественном TLS handshake с одного IP
4. **Кэш items** — при topics-прогоне в течение 6 часов после feed-прогона ТОГО ЖЕ шаблона не делается повторный fetch (`reusedFromRunId`)
5. **Layout overflow** — используем CSS-grid `minmax(0,1fr)` + `overflow-x-hidden` на корне страницы. Чистый flex с `flex-wrap` нестабилен в Tailwind 4 с длинным контентом
6. **TZ**: drizzle хранит timestamp без TZ, передаёт JS Date в UTC. При выводе через `AT TIME ZONE` нужны явные преобразования
7. **Engagement-score** = `views + reactions*15 + forwards*20 + comments*30`. Подобрано чтобы активный отклик весил в десятки раз больше пассивных просмотров. Порог «горячее» = 1500. Хранится отдельной колонкой `engagement_score` (int) для индекса по `(run_id, engagement_score)` — клиентская сортировка по этому полю работает за O(1).
8. **Reactions из TG**: парсятся из `<span class="tgme_reaction"><b>EMOJI</b>1</span>`. ❗ Важно: после `replace(/<[^>]+>/g, "")` число оказывается ПОСЛЕ эмодзи, поэтому `parseCompactNumber` нужно применять к **хвосту** строки (regex `/([\d.,]+\s*[KMBkmb]?)\s*$/`), не к началу.
9. **URL в TG-постах** содержат `#:~:text=%D0%A2...` (scroll-to-text fragment с процент-кодировкой кириллицы). `cleanUrlForDisplay()` в `telegram.ts` срезает этот фрагмент через `replace(/[#&]:~:text=[^#&]*/i, "")` и декодирует через `decodeURI`. Применяется в `htmlToPlainText` при разборе тега `<a href>`.
10. **Title для TG-постов НЕ заполняется** — у TG нет понятия заголовка, первая строка content и так выводится сверху карточки. Раньше парсер ставил `title = b.text.split("\n")[0].slice(0, 200)` → визуальный дубль. UI ещё дополнительно скрывает title если он совпадает с началом content (`titleDuplicatesContent`) — для старых записей в БД и RSS-постов с дубль-описанием.
11. **`computeNextRunAt` — «следующий день в hourUtc», не «через interval после now»**. Если scheduled-запуск опоздал (cron подвис, запустился в 08:47 вместо 06:00), старый алгоритм отдавал `+2 дня`, пропуская сутки. Новый: «ближайший момент в hourUtc, который ≥ baseTime», с шагом `ceil(interval/24)` дней. Покрыто `tests/monitoring-pipeline.test.ts`. Принимает опциональный `baseTime` для детерминированных тестов.
12. **Cron-контейнер в docker-compose**: `command` зашит inline через `entrypoint: /bin/sh; command: -c "..."`. ❗ Важно: при изменении этой команды `docker compose up -d` НЕ пересоздаёт контейнер (он привязан к image, а image не поменялся). Нужно явно `docker compose up -d --force-recreate cron`. Иначе шаблоны со scheduled расписанием будут молча не запускаться.

**Дефолтная модель классификатора:** `anthropic/claude-sonnet-4.6` ($1.15 на 500 постов, ~10 минут). Менять в `DEFAULT_CLASSIFIER` (см. classifier.ts) если решения по моделям меняются.

**ВКонтакте парсинг** не реализован — нужен VK API service_token. VK-источники в шаблонах помечаются `disabled: true`.

**Telegram CDN-картинки** (`cdn4.telesco.pe/...`) имеют TTL ~24-48 часов — для долгосрочного архива нужно скачивать в S3 при сборе.

### Видео (`/video`)

Генерация видео через OpenRouter (`POST /api/v1/videos`, асинхронно: job → polling),
тем же ключом, что картинки/чат. Реестр моделей — `src/lib/providers/video-models.ts`.

**Ключевые файлы:**
- `src/lib/providers/video/openrouter-video.ts` — адаптер (submit/poll/fetchVideo)
- `src/lib/providers/video-models.ts` — реестр моделей (зеркалит `GET /api/v1/videos/models`)
- `src/lib/video/finalize.ts` — `finalizeVideoGeneration` + `reconcileStaleVideoJobs` (общий код)
- `src/app/api/video/[id]/status/route.ts` — клиентский поллинг (тонкий, зовёт finalize)
- `src/app/api/cron/video-reconcile/route.ts` — cron-дочистка зависших задач
- `src/app/api/video/history/route.ts` + `src/lib/video/{history,history-query}.ts` — «Мои генерации» под формой
  (оболочка, хук страниц и кирпичики карточек — общие с /voice и /generate: `src/components/history-feed/*`, `src/lib/history/merge.ts`)

**Архитектурные принципы:**
1. **i2v: `frame_images` — массив ОБЪЕКТОВ**, не строк: `{ type:"image_url", image_url:{ url }, frame_type:"first_frame"|"last_frame" }`. `url` принимает data:-URI. Массив строк → 400 `expected object, received string`. Текст-промпт уходит всегда (`{model,prompt}`), картинка — поверх.
2. **`poll()`: упавшая задача = `{ status:"failed", error:"<строка-причина>" }` при HTTP 200**. `error`-строка (часто контент-фильтр Veo: «content may have been filtered») — это ПРИЧИНА фейла, НЕ транспортная ошибка. ❗ Нельзя бросать исключение при `data.error` — иначе фейл ловится как транзиентный и задача крутится вечно, не финализируясь. Бросаем только если `!status && !response.ok`.
3. **Финализация — единый `finalize.ts`** для клиентского поллинга и cron. Claim `processing → saving` (UPDATE с `where status='processing'`) защищает от двойного скачивания при гонке клиент/cron.
4. **Поллинг статуса целиком клиентский** (браузер дёргает `/status`). Если вкладку закрыли — задачу дочищает cron `video-reconcile` (каждые 15 мин): опрашивает провайдера, скачивает mp4 в S3 при успехе или ставит `error`. Без него закрытая вкладка = вечный `processing`. ❗ Добавление в cron-команду требует `--force-recreate cron` (см. п.12 мониторинга).
5. **Биллинг — только за успех.** `user.totalSpent` растёт лишь в ветке `done`; упавшая задача → `cost = NULL`. OpenRouter за `failed` денег не берёт (нет `usage.cost`, политика Zero Completion Insurance).
6. **История под формой — из БД, не из состояния вкладки.** `GET /api/video/history` отдаёт свои (у админа тоже только свои)
   генерации всех режимов страницами по 8 (+ `total` для заголовка), новые сверху; склейки не входят. Секция «Мои генерации»
   (`video-history-section.tsx`, карточки `video-job-card.tsx`) догружает страницы при прокрутке (сторож IntersectionObserver,
   «Показать ещё» — запасной путь). ❗ Медиа ленивые: `<video preload="none">` монтируется, только когда карточка в 200px от
   экрана; до этого — заглушка, mp4 не запрашивается. Постер (JPG ≤ 640×640, первый кадр на 0.3 с) делает `finalize.ts`
   (`lib/video/poster.ts`) → `videos/{genId}/poster.jpg`, ключ в `videos.metadata.posterKey`, отдаёт `/api/videos/{id}/poster`;
   у старых видео постера нет — видимая карточка берёт `preload="metadata"`. Переозвучка после v2v (`params.parent_generation_id`)
   отдельной карточкой не идёт: `buildVideoHistory` кладёт её видео главным в карточку родителя (связь через
   `params.voice_over.generation_id`), ручная «Заменить голос» — своя карточка. Карточки истории превращаются в те же задачи
   формы и сливаются со свежими без повторов (`mergeJobsById`); незавершённые после перезагрузки опрашиваются тем же
   `/api/video/[id]/status`, включая ожидание переозвучки. «Повторить с этим промптом» заполняет модель, промпт и параметры;
   у v2v — ещё переозвучку и исходник, если он жив (< 24 ч, просмотр владельцем — `GET /api/video/source?id=`).
   Подпись переозвученного видео — «Переозвучка: <голос> · <исходный промпт>» (`voiceOverLabel`, промпт родителя берётся
   join'ом в `getVideos`, строки в БД не переписываются). Библиотека открывается на нужной вкладке по `?tab=videos|audios`.

#### Видео → видео (Runway Aleph 2, Kling Motion Control) и замена голоса

На `/video` переключатель режима «Текст / картинка → видео» | «Видео → видео». В v2v пользователь грузит
своё видео (mp4/mov/webm, ≤ 30 сек, ≤ 100 МБ), описывает, что изменить; результат — обычное видео в библиотеке.
Модели: `runway/aleph-2` (OpenRouter, заменяет персонажа/одежду/обстановку, сохраняя движения и мимику) и,
только при активном ключе fal, `fal-ai/kling-video/v3/{standard,pro}/motion-control` (движения из видео →
персонаж с картинки). Пост-шаг «Заменить голос» на готовом видео: ElevenLabs напрямую (ключ ElevenLabs) или
Chatterbox HD через fal (ключ fal). В v2v можно сразу заказать автопереозвучку (блок «Звук»: «Исходный» /
«Переозвучить» + голос ElevenLabs). Подключение: fal — `docs/FAL_SETUP.md`, ElevenLabs — `docs/ELEVENLABS_SETUP.md`.

**Ключевые файлы:**
- `src/lib/providers/video-models.ts` — режим `v2v`, модель `provider: "fal"`, `estimateV2VCost`, `modelsForMode`
- `src/lib/providers/video/openrouter-video.ts` — `buildOpenRouterVideoBody` (v2v: `input_references`)
- `src/lib/providers/video/fal-video.ts` — адаптер fal queue REST (submit/poll/fetch), `validateFalKey`
- `src/lib/providers/voice-change-models.ts` — движки замены голоса (ElevenLabs, Chatterbox HD), голоса, настройки, цены
- `src/lib/providers/elevenlabs.ts` — прямой API ElevenLabs (voice changer, каталог с кэшем 1 ч, проверка ключа);
  `elevenlabs-voices.ts` — DTO каталога (чистые функции, общие с UI); `video/elevenlabs-video.ts` — провайдер для `finalize.ts`
- `src/app/api/video/voice-change/voices/route.ts` — каталог голосов (прокси, ключ наружу не уходит)
- `src/lib/media-link/{token,serve,links}.ts` + `src/app/api/media-link/[...slug]/route.ts` — публичные ссылки
- `src/app/api/video/source/route.ts` — загрузка исходника (сырое тело → диск → ffprobe → S3)
- `src/app/api/video/voice-change/route.ts` — ручная замена голоса (тонкая обёртка над `startVoiceChange` в `src/lib/video/voice-change.ts`);
  `src/lib/video/{ffmpeg-audio,result-video,probe,limits,source-limits,voice-over}.ts`
- `src/components/video/{source-upload,voice-change-button,voice-preset-picker}.tsx`; выбор голоса ElevenLabs —
  `elevenlabs-voice-picker.tsx` поверх общих `src/components/elevenlabs/{voice-chooser,voice-catalog-dialog,voice-settings-panel,voice-prefs}` (общие с «Озвучкой»);
  миграция `0017_video_sources_media_links`

**Архитектурные принципы:**
1. **Провайдеру нужен ПУБЛИЧНЫЙ HTTPS-URL** (`data:` и http отвергаются: «Only HTTPS URLs are allowed»). MinIO снаружи
   недоступен, поэтому файл отдаётся через публичный маршрут `/api/media-link/{токен}/{имя}`: токен 256 бит
   (`public_media_links`, в БД только SHA-256), TTL 24 ч, отзыв (`revoked_at`) при завершении задачи
   (`releaseGenerationResources` в `finalize.ts`), любой отказ — одинаковый 404, поддержка Range/HEAD.
   Базовый адрес — `BETTER_AUTH_URL` (запасной `NEXT_PUBLIC_APP_URL`), оба `https://mediagenerator.sanktum.net`; не-https = ошибка.
   Маршрут добавлен в `publicPaths` в `proxy.ts`.
2. **`/api/video/source` исключён из matcher'а `proxy.ts`.** ❗ proxy буферизует тело запроса в памяти и **молча режет на
   10 МБ** (`proxyClientMaxBodySize`) — видео до 100 МБ оказалось бы обрезано. Маршрут принимает СЫРОЕ тело (не multipart),
   стримит на диск, проверяет ffprobe, грузит в S3 потоком (`uploadFile`), сам проверяет сессию. Лимиты (≤30 сек, ≤100 МБ)
   проверяются и в браузере (`source-limits.ts`), и на сервере.
3. **Исходник живёт 24 ч** (`video_sources`, крон `video-reconcile` чистит) и переиспользуется: после отказа модерации
   пользователь правит промпт и повторяет без новой загрузки. Ссылка же создаётся на каждую задачу и отзывается по её завершении.
4. **Aleph 2: нет duration/resolution/audio** — длина результата ≈ длине исходника, звук исходника сохраняется. Живой
   SKU: $0.28/сек, минимум $0.56. ❗ Но замеры: исходник 4.0 сек И исходник 7.2 сек оба дали `usage.cost` $1.40 (= 5 × $0.28),
   поэтому нижняя граница оценки — $1.40 (`minPerGeneration`), выше — 0.28 × секунды (для длинных не подтверждено, консервативно).
   Биллинг — по `usage.cost`. Оценка v2v = длительность исходника × цена (`estimateV2VCost`). `params.duration` v2v-задачи = секунды исходника.
5. **Модерация Runway** (`SAFETY.INPUT.MULTIMODAL…` — «busty», «curvy», «low-cut») → `failed`, не тарифицируется;
   `humanizeVideoError` показывает русскую подсказку «уберите откровенные формулировки про фигуру/одежду».
6. **fal.ai спит без ключа:** провайдер `fal` в `api_keys` (шифрование как у остальных), модели `provider:"fal"` скрыты
   (`modelsForMode`), в «Заменить голос» Chatterbox серый (`GET /api/video/voice-change` → `engines`; кнопка не рисуется,
   только когда нет ни ключа fal, ни ключа ElevenLabs), submit без ключа = 400.
   Реестр аудита OpenRouter сверяет только модели OpenRouter (fal-модели не «пропали»). ❗ **Адаптер fal НЕ проверен живым
   вызовом** (ключа нет): контракт из документации. Адрес статуса fal строится по первым двум сегментам model id
   (`fal-ai/kling-video`), но берём `status_url`/`response_url` из ответа submit (`params.providerState`).
7. **Замена голоса — обычная строка `video_generations`** (`mode:"voice"`, `provider` = провайдер движка, `model` = endpoint движка):
   - Chatterbox (`provider:"fal"`): ffmpeg вынимает звук → `video-sources/{genId}/audio.mp3` + публичная ссылка → очередь fal.
   - ElevenLabs (`provider:"elevenlabs"`, `model:"eleven_multilingual_sts_v2"`): API синхронный, поэтому `startVoiceChange`
     сам шлёт звук (multipart, таймаут 120 с, звук > 300 с отклоняется), кладёт mp3 в `video-sources/{genId}/converted.mp3`
     и пишет ключ в `params.providerState.convertedKey` + `providerJobId`. Провайдер `elevenlabs` в реестре лишь отвечает
     «готово» и отдаёт этот файл из S3 (`pollsWithoutKey`), так что `finalize`/cron/биллинг/автопереозвучка не различают движки.
   Дальше в `finalize.ts` результат (аудио) подкладывается под исходное видео (`-c:v copy`, `result-video.ts`) и сохраняется
   как НОВОЕ видео (`videos.video_generation_id`), поэтому владелец-join'ы, статус, cron и биллинг общие.
   `releaseGenerationResources` удаляет `audio.mp3` и `converted.mp3` — только после сохранения видео или при ошибке.
   Стоимость — оценка (ни fal, ни ElevenLabs не отдают стоимость): режим биллинга движка — `per_started_minute`
   (fal, округление вверх) или `prorated` (ElevenLabs, $0.12/мин по факту длины). Ошибки ElevenLabs (`ElevenLabs <http> <код>: …`)
   переводит `humanize-error.ts` по коду (`invalid_api_key`, `quota_exceeded`, `voice_not_found`, …).
8. `finalize.ts` для v2v/voice берёт реальные размеры/длительность/наличие звука из ffprobe результата, а не из
   параметров; `VideoProvider.poll/fetchVideo` получают `ctx` (`model`, `params`) — нужен fal.
9. **Автопереозвучка (ElevenLabs напрямую): v2v и текст/картинка → видео со звуком.** OpenRouter speech-to-speech не умеет (проверено 2026-10-08).
   t2v/i2v: только если модель отдаёт звук (`modelProducesAudio`: «Со звуком» или встроенный звук), оценка — видео + замена
   голоса на заказанную длительность (`estimateGenerationCost`), `finalize.ts` запускает её для режимов `AUTO_VOICE_OVER_MODES`
   и смотрит ffprobe результата, есть ли звук на самом деле. ❗ Умолчания настроек зависят от происхождения звука
   (`defaultVoiceSettingsFor`): у сгенерированного (t2v/i2v) **без чистки фона** — так звучит эталон заказчика (0.5/0.75/0/усиление,
   remove_background_noise=false), у записи (v2v, ручная замена) — с чисткой. В форме настройки хранятся раздельно
   (`mg_video_voice_over_settings` / `mg_video_voice_over_generated_settings`), голос общий.
   `POST /api/video/generate` принимает `voiceOver: {voice, voiceName, settings}` → `params.voice_over = {engine, voice,
   voice_name, settings}` (санитизирует `parseVoiceOver`), оценка включает переозвучку, нужен звук в исходнике и ключ
   ElevenLabs (иначе 400). `finalize.ts`, сохранив v2v-видео (`status=done`), сам
   вызывает `startVoiceChange` (`skipLimits`, лимиты проверены при запуске) и точечно дописывает в `params.voice_over`
   `generation_id` или `error` (❗ ключи snake_case, читает `voice-over.ts`). Ошибка переозвучки не валит генерацию.
   Статус отдаёт `voiceOver`, клиент поллит дочернюю задачу и подменяет видео в карточке (оригинал остаётся в библиотеке).
   Если процесс упал между done и запуском, реконсилятор через 10 мин пишет `voice_over.error`.
10. **Голоса ElevenLabs — динамические.** Любой voice_id библиотеки (`/^[A-Za-z0-9]{20}$/`) + имя от клиента (≤ 80 символов,
   только для подписи). По умолчанию Marina (жен.) и Nikolay (муж.) — самые используемые русские голоса, проверенные на STS.
   Каталог (`GET /api/video/voice-change/voices`): `scope=ru` (по умолчанию, по популярности, 30 на страницу), `library`
   (все языки), `standard` (premade), фильтры `gender`/`age`/`search`/`page`; `?popular=1` — по 8 жен./муж. для полосы
   «Популярные». Превью — публичные mp3 ElevenLabs (русская запись для STS, если есть). Голоса в аккаунт добавлять
   не нужно. Тонкие настройки (`stability`, `similarity_boost`, `style`, `use_speaker_boost`, `remove_background_noise`,
   по умолчанию 0.5 / 0.75 / 0 / вкл / вкл) зажимаются на сервере и пишутся в `params.voice_settings` / `voice_over.settings`.
   Последний голос и настройки — в localStorage (`mg_video_voice_over_*`); старое имя пресета fal («Jessica») → Marina.
11. **Seed замены голоса фиксирован** (`ELEVENLABS_VOICE_CHANGE_SEED`, пишется в `params.voice_seed`): без него каждый вызов
   сэмплирует заново. Повтор на том же ролике с теми же настройками даёт тот же результат.
12. **Стартовая картинка в форме видео остаётся после запуска** (как и промпт): серии роликов делают с одного кадра, а сброс
   молча превращал следующий запуск в t2v с другим персонажем. Слот на одну картинку (`maxCount: 1` в
   `useImageAttachments`) новую картинку ставит вместо старой.

#### Картинка + звук → видео (режим `a2v`)

Третья вкладка на `/video`: картинка + готовая дорожка (mp3/wav/m4a/ogg, 2–15 сек, ≤ 10 МБ) + необязательное описание сцены.
Две модели на fal (ключ fal), длина видео = длина дорожки (`a2vDurationSeconds`), биллинг по оценке (fal стоимость не отдаёт):
- **Wan 3.0** `alibaba/wan-3.0/reference-to-video` (по умолчанию): картинка и звук идут референсами (`reference_image_urls`,
  `reference_audio_urls`), звук модель генерирует заново. $0.05/0.10/0.20 за сек (480p/720p/1080p).
- **Wan 2.7** `fal-ai/wan/v2.7/image-to-video` с `audio_url`: дорожка остаётся бит в бит, движения скованнее. $0.10/0.15 (720p/1080p).

1. **Wan 3.0 держит слова только по инструкции в промпте.** Тест 2026-11-09 с коротким промптом: модель взяла манеру голоса и
   сказала свой текст (корреляция 0.07). Тест 2026-11-10 с промптом заказчицы ("Use Audio 1 as the sole source of speech…
   Preserve every word… lip sync"): корреляция 0.98, текст слово в слово. Поэтому `buildWan3AudioPrompt` ВСЕГДА дописывает
   инструкцию и переводит обозначения Syntx (`@image`, `@audio`) в обозначения Wan (`Image 1`, `Audio 1`). Картинка у Wan 3.0
   референс, а не первый кадр: соотношение сторон route подбирает по размерам картинки (`WAN3_ASPECT_RATIOS`).
   OpenRouter пробрасывает `audio` только у Wan 2.6/2.7 (у 2.7 максимум 10 секунд), у Wan 3.0 там поля для звука нет.
2. **m4a/ogg переводятся в mp3 при загрузке** (`/api/video/source`): Wan принимает только mp3 и wav.
3. Файлы идут провайдеру через `createMediaLink` (цели `a2v-audio`, `a2v-image`), ссылки отзываются в `finalize.ts`, дорожка живёт 24 ч
   для «Повторить». Размеры результата `finalize.ts` берёт из ffprobe: соотношение сторон задаёт картинка, параметра у модели нет.
4. **Озвучка из Библиотеки** (кнопка «Взять из «Озвучки»», `library-audio-picker.tsx` поверх `GET /api/voice/history`):
   `POST /api/video/source/from-audio {audioId}` копирует файл озвучки в `video-sources/{id}/sample.{mp3|wav}` и заводит
   обычную строку `video_sources` (24 ч, общий суточный лимит `MAX_ACTIVE_SOURCES`), ответ как у загрузки + `name`.
   Длина 2–15 сек (`a2vAudioLengthProblem`): Wan 3.0 на fal берёт до 15 сек звука суммарно (`reference_audio_urls`).
   Зачем: голос из «Озвучки» одинаковый во всех роликах, а речь, которую Wan генерирует сам, каждый раз новая, и
   переозвучка ElevenLabs это не выравнивает (STS берёт темп, интонацию и высоту из исходника; разбор 2026-12-08).

#### Редактор склейки (`/video/editor`)

Базовый видеоредактор: выбрать несколько готовых клипов, задать порядок, подрезать,
склеить в один файл. Рендер — **локальный ffmpeg** (не провайдер), поэтому **бесплатно**.
Вход: «Склеить» в bulk-actions библиотеки (2+ выбранных), «Склеить готовые» в результатах
генерации, кнопка «Редактор склейки» на `/video`, или прямой переход.

**Ключевые файлы:**
- `src/lib/video/compose-graph.ts` — чистый построитель ffmpeg-команды (покрыт `tests/compose-graph.test.ts`)
- `src/lib/video/compose.ts` — воркер: `runComposeJob` + `reconcileStaleCompositions`, in-process мьютекс
- `src/app/api/video/compose/route.ts` — submit (валидация владения + eager-запуск рендера)
- `src/app/api/video/compose/[id]/status/route.ts` — поллинг (+подталкивает рендер)
- `src/app/api/cron/video-compose/route.ts` — дочистка зависших + осиротевших `/tmp`
- `src/components/video/editor/*` — UI (дорожка, обрезка, пикер, предпросмотр, карточка рендера)

**Архитектурные принципы:**
1. **ВСЕГДА `filter_complex` + полный re-encode + нормализация.** Клипы от разных моделей различаются по разрешению/fps/pixfmt/звуку. Быстрый concat-демультиплексор (`-c copy`) на них **молча выдаёт битый выход** (зелёные кадры, фризы, рассинхрон) — не используем. Нормализация каждого сегмента: `trim`→`setpts=PTS-STARTPTS`→`scale:force_original_aspect_ratio=decrease`+`pad`(чёрные поля, без искажений)→`setsar=1`→`fps`→`format=yuv420p`.
2. **Звук: anullsrc на каждый немой/мьютнутый сегмент.** `concat=...:a=1` требует аудиопоток в КАЖДОМ сегменте. Для клипов с `hasAudio=false` или `mute` подмешиваем отдельный lavfi-`anullsrc` вход длиной ровно в обрезанную длительность (иначе аудио уезжает на стыках). Ветка реальный-звук/тишина — по `videos.hasAudio` из БД. `audio=false` → вообще без аудио (`-an`).
3. **Память на 768М: `-threads 1` обязателен** (libx264 по умолчанию множит фрейм-буферы по ядрам, +400-600МБ) + `-preset veryfast` + потолок холста 720p. **Один ffmpeg за раз** — in-process мьютекс (деплой = один app-контейнер) + DB-claim `processing→saving`.
4. **Job-флоу зеркалит `finalize.ts`.** Рендер запускается eager из submit (`void runComposeJob`), клиент опрашивает статус. Зависшие добивает cron `video-compose` (перезапуск `processing`, ошибка для `saving` старше 15 мин). ❗ Cron-строка требует `--force-recreate cron` (см. п.12 мониторинга).
5. **Данные.** Job-таблица `video_compositions` + нормализованный EDL `video_composition_segments` (миграция `0015`). Результат кладётся в общую `videos` через `videos.composition_id` (FK + XOR-CHECK `videos_owner_xor`: ровно один из `video_generation_id`/`composition_id`), поэтому склейка появляется в библиотеке как обычное видео. `cost = NULL`, `totalSpent` не трогаем. ❗ **Любой запрос, определяющий владельца видео, обязан left-join'ить ОБА источника** (`video_generations` И `video_compositions`), а не inner-join только генерацию — иначе у склейки `video_generation_id IS NULL` и строка теряется. Это касается `getVideos`/`moveVideos`/`deleteVideos`, отдающего mp4 роута `/api/videos/[id]` (иначе плеер получает 404, видео «есть в библиотеке, но не играет») и пикера.
6. **Холст по ориентации задаёт сервер** (16:9 → 1280×720, 9:16 → 720×1280) — контроль памяти, клиент не диктует произвольный размер. S3-ключ результата: `compositions/{id}/output.mp4`.
7. **ffprobe для длительности.** Реальную длительность каждого входа берём из `ffprobe` (fallback на `videos.durationSeconds`), чтобы тишина точно совпадала с видео. Alpine-пакет `ffmpeg` ставит и `ffmpeg`, и `ffprobe` (`apk add ffmpeg` в Dockerfile).

### Озвучка (`/voice`)

Синтез речи из текста (TTS): ElevenLabs напрямую (`POST /v1/text-to-speech/{voice_id}`, ключ `elevenlabs`, 4 модели,
лучший русский, идут первыми) и OpenRouter `POST /api/v1/audio/speech` (OpenAI-совместимый, тем же ключом, что
картинки/видео/чат, 9 моделей). Реестр — `src/lib/providers/voice-models.ts`. Подключение ElevenLabs — `docs/ELEVENLABS_SETUP.md`.

**Ключевые файлы:**
- `src/lib/providers/voice-models.ts` — реестр моделей/голосов + `estimateVoiceCost`, `resolveVoice`, `clampSpeed`
- `src/lib/providers/voice/openrouter-voice.ts` — адаптер (`synth` + `fetchCost`) + `pcmToWav`
- `src/lib/providers/voice/elevenlabs-voice.ts` — адаптер ElevenLabs (запрос строит `elevenlabs.ts`: `buildTextToSpeechRequest`)
- `src/components/elevenlabs/*` — выбор голоса ElevenLabs, общий с заменой голоса (каталог, «Популярные», настройки, prefs)
- `src/lib/voice/generate.ts` — `runVoiceGeneration` (синтез→S3→запись→списание), claim `processing→saving`
- `src/app/api/voice/generate/route.ts` — submit (валидация/лимиты + СИНХРОННЫЙ синтез в том же запросе)
- `src/app/api/audios/[id]/route.ts` — отдача аудио из S3 (Range)
- `src/lib/actions/audios.ts` — `getAudios`/`moveAudios`/`deleteAudios` для библиотеки
- `src/components/voice/*` — UI (форма, селекторы модели и голоса)
- `src/components/library/audio-{grid,library}.tsx` — вкладка «Озвучка» в библиотеке

**Архитектурные принципы:**
1. **TTS СИНХРОННЫЙ — НЕТ job/poll/cron.** В отличие от видео, `/audio/speech` сразу отдаёт байты аудио. Поэтому `/api/voice/generate` синтезирует, кладёт в S3 и списывает стоимость прямо в обработчике POST; клиент получает готовый файл в ответе. Нет `provider_job_id`, нет реконсиляции, нет cron.
2. **Биллинг — только за успех, в одном месте** (`runVoiceGeneration`, ветка `done`, `cost>0`). Claim `processing→saving` (UPDATE с `where status='processing'`) защищает от двойного списания при повторном вызове. Submit-роут только гейтит оценку против `costLimit` (429), не списывает. Зеркалит `video/finalize.ts`.
3. **Цена TTS не приходит стабильно через `/generation`** (для TTS `total_cost` часто `null`). Поэтому биллинг — по **оценке из числа символов** (`estimateVoiceCost = символы/1000 × pricePer1kChars`); `fetchCost` пробуется best-effort, но обычно null. Суммы копеечные.
4. **Gemini TTS принимает ТОЛЬКО `response_format=pcm`** (на `mp3` отвечает 400). Сырой PCM (24кГц/моно/16-бит, без заголовка) заворачиваем в WAV (`pcmToWav`, 44-байтный заголовок) — иначе браузерный `<audio>` не играет. У модели `requestFormat:"pcm"`, `outputFormat:"wav"`; у остальных — mp3. Длительность для WAV считаем из размера PCM.
5. **Русский уверенно тянут 3 из 9** (`russianSpeech:"good"`): `microsoft/mai-voice-2` (родные голоса `ru-RU-Masha`/`ru-RU-Lev`, требуют суффикс `:MAI-Voice-2`), `google/gemini-3.1-flash-tts-preview`, `x-ai/grok-voice-tts-1.0` (авто-определение языка). Остальные — английский/др. языки (`none`).
6. **Голоса валидируются по реестру** (`resolveVoice` → дефолт при невалидном; `clampSpeed` зажимает скорость, 1 для моделей без скорости). Списки голосов подтверждены живым вызовом (см. `tests/voice-models.test.ts`), т.к. OpenRouter их не перечисляет.
7. **`mistralai/voxtral-mini-tts-2603` у провайдера сейчас отдаёт 404** → `available:false`, в селекторе отключена, submit-роут возвращает 400. Если провайдер починят — снять флаг.
8. **Данные.** `voice_generations` (job) + `audios` (файл), миграция `0016`. Источник ОДИН (озвучка), поэтому `audios.voice_generation_id` NOT NULL, без XOR — владелец берётся простым join'ом на `voice_generations.userId` (в отличие от видео). S3-ключ: `audios/{voiceGenerationId}/0.{mp3|wav}`.
9. **ElevenLabs.** `VoiceModel.provider` (`openrouter` | `elevenlabs`) выбирает ключ (`getDecryptedApiKey(userId, provider)`)
   и адаптер; id модели в реестре — `elevenlabs/<model_id>`. Голос — любой voice_id библиотеки (`dynamicVoices`),
   в `voice_generations.voice` — voice_id, подпись — `params.voice_name` (её показывает библиотека). Настройки в
   `params.settings`, зажимаются под модель `sanitizeTtsSettings`: style и speaker boost только у Multilingual v2
   (`can_use_style`/`can_use_speaker_boost` в `/v1/models`), скорость 0.7–1.2 у всех. Стоимость в ответе нет —
   оценка из символов (v4/v3/v2 $0.08, v4 Turbo $0.04 за 1к). Ошибки — общий разбор `elevenlabs-errors.ts`
   (подсказки для TTS свои). «Русский проверен» — по `verified_languages` для модели (у v3 записей нет → `verifiedAs: eleven_v4`),
   «Популярные» — `?popular=1&model=…`. Без ключа ElevenLabs модели серые («нужен ключ ElevenLabs»).
10. **«Мои озвучки» под формой — из БД** (`GET /api/voice/history`, `lib/voice/{history,history-query}.ts`, карточки
   `components/voice/voice-job-card.tsx`): свои озвучки страницами по 8, догрузка при прокрутке, плеер `<audio preload="none">`
   монтируется только рядом с экраном. Синтез синхронный, реконсилятора нет: запись «в работе» после перезагрузки
   досматривается точечными запросами `?ids=`, а старше 15 минут показывается ошибкой (`syncJobStatus`). Длительность mp3
   теперь пишется при сохранении через ffprobe (`lib/voice/audio-duration.ts`; старые записи — null).

**Изображения (`/generate`) — «Мои картинки» под формой из БД:** `GET /api/generate/history` поверх того же
`getGenerations`, что у /history (только свои), сборка карточек — `lib/images/history.ts` (ошибки провайдеров переводит
`humanizeImageError`), карточки — `components/generate/image-job-card.tsx`. Миниатюр нет — грузится оригинал, но `<img>`
появляется только рядом с экраном. «Повторить» восстанавливает стиль из суффикса промпта (`splitStyleSuffix`), референс
(правки) — заново.

**Картинки — Nano Banana 2 / 2 Lite:** `google/gemini-3.1-flash-image` (GA, Nano Banana 2) и `google/gemini-3.1-flash-lite-image` (Lite) добавлены в `seed-models.ts` (секция OpenRouter). Старый preview-слаг `google/gemini-3.1-flash-image-preview` мигрирован на GA везде (edit-диалог, cover-модели, capabilities) и деактивируется в `seedModels()` через `RETIRED_OPENROUTER_MODELS`. Цена в `cost-calculator.ts` — по размеру (flash 1K≈$0.067, lite 1K≈$0.034); ❗ ветка `flash-lite-image` идёт ПЕРЕД `flash-image`. Дефолтная модель картинок — Lite (`PREFERRED_DEFAULT` в `generate-form.tsx`; сохранённый выбор в localStorage имеет приоритет). ❗ **Готча:** крон `model-check` авто-обнаруживает новые image-модели OpenRouter и вставляет их в `model_registry` как `is_active=false` с пустыми `params_schema`/`pricing`. Если это случилось ДО `seedModels()`, наш insert-only сид их пропустит — модель останется скрытой с пустыми параметрами. `gemini-3.1-flash-image` так и «спрятался»; чинится UPDATE'ом строки (активация + правильные `params_schema`/`pricing`/`display_name`).
