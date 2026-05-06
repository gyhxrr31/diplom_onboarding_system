# Docker Setup для фронтенда

## Интеграция с вашим compose.yaml

Фронтенд готов к работе в вашей Docker Compose конфигурации.

### Текущая структура

```yaml
services:
  db:
    image: postgres:18-alpine
    # ... ваша конфигурация

  backend:
    build:
      context: .
      dockerfile: Dockerfile
    # ... ваша конфигурация

  frontend:
    build:
      context: ./frontend  # <- папка с этим фронтендом
      dockerfile: Dockerfile
      args:
        VITE_API_BASE: /api
    container_name: onboarding_frontend
    depends_on:
      - backend
    ports:
      - "3000:80"
```

## Расположение файлов

Переместите этот фронтенд в папку `frontend` рядом с вашим backend:

```
onboarding-system/
├── app/                    # Backend FastAPI код
├── requirements.txt        # Backend зависимости
├── Dockerfile              # Backend Dockerfile
├── frontend/               # ← ЭТОТ ПРОЕКТ
│   ├── src/
│   ├── package.json
│   ├── Dockerfile          # Создан
│   ├── nginx.conf          # Создан
│   └── .dockerignore       # Создан
├── compose.yaml            # Ваш существующий
└── .env                    # Общие переменные
```

## Как это работает

### 1. Multi-stage Build

```dockerfile
# Stage 1: Build фронтенда с Node.js
FROM node:20-alpine AS builder
# ... сборка React приложения

# Stage 2: Nginx для production
FROM nginx:alpine
# ... копирование собранных файлов
```

### 2. Nginx конфигурация

`nginx.conf` настроен для:

- **SPA routing**: все запросы идут на `index.html`
- **API proxy**: `/api/*` → `http://backend:8000/api/*`
- **Статика**: кеширование JS/CSS/images на год
- **Security headers**: защита от XSS, clickjacking
- **Gzip**: сжатие текстовых файлов

### 3. Сетевое взаимодействие

```
User Browser
    ↓
Frontend (nginx:80) → localhost:3000
    ↓
    /api/* → Backend (uvicorn:8000)
              ↓
              Database (postgres:5432)
```

Все контейнеры в одной Docker сети, общаются по имени сервиса.

## Запуск

### Из корня проекта (где compose.yaml)

```bash
# Первый запуск (с загрузкой образов)
docker compose up -d

# С пересборкой
docker compose up --build -d

# Только frontend
docker compose up --build frontend -d
```

### Проверка

```bash
# Статус контейнеров
docker compose ps

# Логи фронтенда
docker compose logs -f frontend

# Проверить nginx конфиг внутри контейнера
docker compose exec frontend nginx -t

# Проверить доступность API из фронтенда
docker compose exec frontend wget -O- http://backend:8000/docs
```

## URL доступа

После `docker compose up -d`:

- **Фронтенд**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Переменные окружения

### Build-time (ARG)

```dockerfile
ARG VITE_API_BASE=/api
```

Устанавливается при сборке через `compose.yaml`:

```yaml
args:
  VITE_API_BASE: /api
```

### Runtime (ENV)

Nginx не нуждается в runtime переменных, т.к. вся конфигурация статична.

## Обновление кода

### Разработка

Не нужен Docker - используйте `pnpm dev` локально.

### Production

После изменений в коде:

```bash
# Пересобрать и перезапустить
docker compose up --build frontend -d

# Или остановить, очистить, пересобрать
docker compose down frontend
docker compose up --build frontend -d
```

## Отладка

### Фронтенд не загружается

```bash
# Проверить логи
docker compose logs frontend

# Зайти внутрь контейнера
docker compose exec frontend sh

# Проверить файлы
ls -la /usr/share/nginx/html

# Проверить nginx конфиг
cat /etc/nginx/conf.d/default.conf
```

### API запросы не работают

```bash
# Проверить что backend доступен из frontend
docker compose exec frontend ping backend

# Проверить API напрямую
docker compose exec frontend wget -O- http://backend:8000/api/courses/
```

### Проблемы с CORS

Если видите CORS ошибки:
1. Убедитесь что backend разрешает origin `http://localhost:3000`
2. Проверьте что nginx корректно проксирует заголовки

В FastAPI:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Но если используете nginx proxy, CORS не нужен (same-origin).

## Оптимизация

### Уменьшение размера образа

Уже оптимизировано:
- ✅ Multi-stage build (node → nginx)
- ✅ Alpine base images
- ✅ .dockerignore для node_modules
- ✅ Frozen lockfile при установке

Текущий размер: ~50MB (nginx:alpine + статика)

### Кеширование слоев

Docker кеширует слои. Для ускорения:

```dockerfile
# Сначала копируем только package файлы
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install

# Потом копируем код (меняется чаще)
COPY . .
RUN pnpm build
```

Если меняете только код, не переустанавливаются зависимости.

## Production советы

1. **CDN**: Выгружайте статику на CDN (Cloudflare, AWS CloudFront)
2. **Monitoring**: Добавьте healthcheck в compose.yaml
3. **Logging**: Отправляйте nginx логи в centralized logging
4. **SSL**: Используйте traefik или nginx-proxy для HTTPS
5. **Scaling**: Frontend можно масштабировать горизонтально

### Healthcheck пример

```yaml
frontend:
  # ... остальное
  healthcheck:
    test: ["CMD", "wget", "-q", "--spider", "http://localhost:80"]
    interval: 30s
    timeout: 3s
    retries: 3
```

## Альтернативы

Если не хотите использовать nginx:

### Serve (Node.js статик сервер)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist .
RUN npm install -g serve
CMD ["serve", "-s", ".", "-l", "3000"]
```

Но nginx лучше для production (производительность, кеширование).
