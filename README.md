# MedServicePrice.kz

Платформа для сравнения цен на медицинские услуги в Казахстане. Проект собирает прайс-листы клиник, нормализует названия услуг, хранит историю изменений цен и показывает пользователю понятную выдачу: клиники, цены, рейтинг доверия, карту, сравнение и подписки на изменение стоимости.

## Что Уже Есть

- Поиск медицинских услуг и клиник.
- Нормализация разных названий услуг в единый справочник.
- Сравнение цен по клиникам.
- Карточки клиник с адресом, рейтингом, фото, источниками и маршрутом.
- Карта клиник с маркерами.
- История изменения цен.
- Подписка на снижение или изменение цены.
- Dashboard пользователя: избранное, история, подписки, уведомления.
- Clinic Trust Index: понятная формула доверия к клинике.
- Smart Recommendation после поиска.
- Ежедневный scheduler для перезапуска активных парсеров.
- 2GIS enrichment/discovery для расширения справочника клиник.

## Архитектура

```text
MedServicePrice.kz/
  backend/                  FastAPI API, база, парсеры, нормализация
    app/
      api/                  HTTP endpoints
      models/               SQLAlchemy models
      parsers/              Excel, PDF, DOCX, HTML, JSON и site parsers
      normalization/        правила и fuzzy matching услуг
      repositories/         слой доступа к данным
      scheduler/            ежедневные фоновые задачи
      services/             бизнес-логика
      schemas/              Pydantic-схемы
    scripts/                seed, enrichment, discovery, maintenance
    tests/                  unit tests
  frontend/                 Next.js web app
    app/                    routes
    components/             UI и доменные компоненты
    lib/                    API-клиент, helpers, trust/recommendation logic
    store/                  localStorage stores
    types/                  frontend-типы
    public/images/          визуальные ассеты
  docker-compose.yml        web + api
```

## Backend

Backend построен на FastAPI, SQLAlchemy и PostgreSQL.

Основные модули:

- `app/api/v1/search.py` — поиск услуг и цен.
- `app/api/v1/clinics.py` — справочник клиник.
- `app/api/v1/prices.py` — цены и история.
- `app/api/v1/scheduler.py` — ручной запуск парсеров и логи.
- `app/services/price_service.py` — загрузка и обновление цен.
- `app/services/normalization_service.py` — нормализация сырых услуг.
- `app/services/parser_service.py` — запуск parser sources.
- `app/scheduler/scheduler.py` — ежедневный запуск всех активных источников.

### Парсеры

Поддерживаются форматы:

- Excel
- CSV
- PDF
- DOCX
- HTML
- JSON

Site parsers лежат в `backend/app/parsers/sites/`.

Активные источники запускаются scheduler-ом каждый день по cron:

```text
0 3 * * *
```

Настройка находится в `backend/app/config/settings.py`:

```python
scheduler_cron_sources = "0 3 * * *"
```

### 2GIS Enrichment

Для обновления данных клиник из 2GIS:

```bash
cd backend
python -m scripts.enrich_2gis
```

Для расширения справочника клиник до нужного количества:

```bash
cd backend
python -m scripts.discover_2gis_clinics --target 100
```

Скрипт добавляет реальные карточки клиник: название, адрес, координаты, рейтинг, сайт, фото, если 2GIS API возвращает эти поля. Цены не создаются искусственно: они появляются только через официальные parser sources.

## Frontend

Frontend построен на Next.js App Router.

Основные страницы:

- `/` — главная страница.
- `/search` — поиск услуг и клиник.
- `/map` — карта клиник.
- `/clinic/[id]` — карточка клиники.
- `/prices/[serviceId]` — цены по конкретной услуге.
- `/compare` — сравнение клиник.
- `/dashboard` — кабинет пользователя.
- `/support`, `/partners`, `/company`, `/legal` — служебные страницы.

Основные компоненты:

- `components/home/HeroSection.tsx`
- `components/search/ServiceCard.tsx`
- `components/search/SmartRecommendationPanel.tsx`
- `components/search/SearchFilters.tsx`
- `components/clinic/ClinicSourceMenu.tsx`
- `components/trust/TrustScore.tsx`
- `components/map/MapView.tsx`

## Запуск Локально

### Backend

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend будет доступен на стандартном Next.js порту, backend — на `http://localhost:8000`.

## Docker

```bash
docker compose up -d --build
```

После запуска:

- Web: `http://localhost:8081`
- API: `http://localhost:8000`
- API docs: `http://localhost:8000/api/docs`

Остановить контейнеры:

```bash
docker compose down
```

## Проверка

Frontend:

```bash
cd frontend
npm run build
```

Backend tests:

```bash
python -m pytest backend/tests
```

Точечная проверка нормализации:

```bash
python -m pytest backend/tests/unit/test_normalizer.py
```

## Данные

В проекте используются два типа данных:

- Реальные данные из базы: клиники, parser sources, цены, история цен, нормализованные услуги.
- Локальные frontend-данные для демонстрационных UI-состояний, где backend endpoint еще не подключен напрямую.

Текущий целевой принцип: пользовательская выдача должна опираться на реальные данные, а mock-данные должны оставаться только для безопасных fallback-сценариев и пустых UI-состояний.

## Переменные Окружения

Backend использует `backend/.env`.

Важные переменные:

```env
DATABASE_URL=postgresql+asyncpg://...
DATABASE_URL_SYNC=postgresql+psycopg2://...
DGIS_API_KEY=...
SCHEDULER_ENABLED=true
SCHEDULER_CRON_SOURCES=0 3 * * *
```

`DGIS_API_KEY` нужен для enrichment/discovery клиник.

## Состояние Системы

На текущем наборе данных:

- справочник клиник расширяется через 2GIS discovery;
- рейтинги и координаты подтягиваются из 2GIS;
- цены обновляются через активные parser sources;
- scheduler ежедневно перезапускает парсеры;
- история цен сохраняется для сравнения и подписок.

## Принципы Кода

- Backend разделен на API, services, repositories, parsers и schemas.
- Frontend разделен на routes, components, lib, store и types.
- Парсеры не должны создавать фейковые цены.
- UI не должен показывать неподтвержденные числа как реальные.
- Новые источники добавляются через `ParserSource` и отдельный parser class.
- Нормализация должна проходить через общий сервис, а не через локальные ad hoc-правила.
