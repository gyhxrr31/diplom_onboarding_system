# Руководство по интеграции фронтенда

## Шаг 1: Структура проекта

Переместите этот фронтенд в папку `frontend` вашего проекта:

```bash
cd /path/to/your/onboarding-project

# Создайте папку frontend
mkdir frontend

# Скопируйте все файлы этого фронтенда в frontend/
cp -r /path/to/frontend-code/* frontend/
```

Итоговая структура:

```
onboarding-project/
├── app/                    # Ваш FastAPI backend
│   ├── main.py
│   ├── models.py
│   └── ...
├── alembic/               # Миграции (если есть)
├── frontend/              # ← ЭТОТ ФРОНТЕНД
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   └── App.tsx
│   │   └── styles/
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.ts
├── requirements.txt       # Backend зависимости
├── Dockerfile             # Backend Dockerfile
├── compose.yaml           # Ваш Docker Compose
└── .env
```

## Шаг 2: Проверка compose.yaml

Убедитесь, что в вашем `compose.yaml` секция frontend правильно указывает на папку:

```yaml
services:
  # ... db и backend

  frontend:
    build:
      context: ./frontend  # ← Путь к папке с фронтендом
      dockerfile: Dockerfile
      args:
        VITE_API_BASE: /api
    container_name: onboarding_frontend
    depends_on:
      - backend
    ports:
      - "3000:80"
```

## Шаг 3: Настройка Backend CORS (если нужно)

Если планируете локальную разработку (не Docker), добавьте CORS в `app/main.py`:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS для локальной разработки
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # Frontend в Docker
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ... остальной код
```

**Важно**: При использовании nginx proxy CORS не обязателен, т.к. фронтенд и бэкенд на одном домене.

## Шаг 4: Переменные окружения

### Для Docker (Production)

Ничего не нужно - уже настроено через `args` в compose.yaml.

### Для локальной разработки

Создайте `frontend/.env`:

```bash
cd frontend
cat > .env << EOF
VITE_API_BASE_URL=http://localhost:8000
EOF
```

## Шаг 5: Запуск

### Вариант A: Полный стек в Docker

```bash
# Из корня проекта
docker compose up --build -d

# Проверить статус
docker compose ps

# Логи
docker compose logs -f
```

Доступ:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Docs: http://localhost:8000/docs

### Вариант B: Локальная разработка фронтенда

```bash
# Backend в Docker
docker compose up db backend -d

# Frontend локально
cd frontend
pnpm install
pnpm dev
```

Доступ:
- Frontend (dev): http://localhost:5173
- Backend: http://localhost:8000

## Шаг 6: Проверка работоспособности

### 1. Откройте фронтенд

```
http://localhost:3000  (Docker)
или
http://localhost:5173  (локально)
```

### 2. Попробуйте войти

Используйте любой логин/пароль (если API недоступен, сработает демо-режим).

Если у вас есть реальные пользователи в БД:
- Логин: email из таблицы `employee`
- Пароль: настроенный в вашем backend

### 3. Проверьте API запросы

Откройте DevTools → Network и проверьте:
- ✅ Запросы идут на `/api/*`
- ✅ Ответы приходят с кодом 200
- ✅ Content-Type: application/json

## Шаг 7: Миграции БД (если нужны)

Если у вас Alembic:

```bash
# Внутри backend контейнера
docker compose exec backend alembic upgrade head

# Или локально
cd /path/to/backend
alembic upgrade head
```

Если используете другой способ миграций, выполните их перед первым запуском.

## Типичные проблемы

### ❌ Frontend не может подключиться к API

**Причина**: Backend недоступен или неправильный URL.

**Решение**:

```bash
# Проверить что backend запущен
docker compose ps backend

# Проверить логи backend
docker compose logs backend

# Проверить API вручную
curl http://localhost:8000/api/courses/

# Если в Docker, проверить из frontend контейнера
docker compose exec frontend wget -O- http://backend:8000/docs
```

### ❌ CORS ошибки

**Причина**: CORS не настроен в FastAPI.

**Решение**: Добавьте CORS middleware (см. Шаг 3).

### ❌ 404 при обновлении страницы

**Причина**: Nginx не настроен для SPA.

**Решение**: `nginx.conf` уже содержит `try_files $uri $uri/ /index.html;`

Если проблема осталась, проверьте что используете правильный nginx.conf.

### ❌ База данных недоступна

**Причина**: БД не запустилась или healthcheck не прошел.

**Решение**:

```bash
# Проверить статус БД
docker compose ps db

# Проверить healthcheck
docker compose exec db pg_isready -U postgres

# Логи БД
docker compose logs db
```

## Настройка под вашу БД

Фронтенд уже соответствует вашей модели БД:

```
✅ Employee (department_id, position_id, mentor_id)
✅ Department
✅ Position
✅ OnboardingTask (mandatory, category_id)
✅ TaskCategory
✅ EmployeeTask (status: pending/in_progress/completed)
✅ Document (name, type, version)
✅ EmployeeDocument (status: pending/signed)
✅ Course → CourseTopic → TopicVideo
✅ HRManager
✅ EmployeeHR
✅ Reminder
```

Но если нужно что-то изменить:

1. **Типы**: редактируйте `frontend/src/app/App.tsx`
2. **API endpoints**: редактируйте `frontend/src/app/api/client.ts`
3. **Компоненты**: в `frontend/src/app/components/`

## Дополнительная настройка

### Логотип компании

Замените иконку в header:

```tsx
// frontend/src/app/components/DashboardScreen.tsx
<div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
  <img src="/logo.png" alt="Logo" />  {/* ← Ваш логотип */}
</div>
```

### Название компании

```tsx
// frontend/src/app/components/LoginScreen.tsx
<h1 className="text-3xl text-slate-800 dark:text-white mb-2">
  Ваша Компания - Онбординг  {/* ← Измените название */}
</h1>
```

### Цветовая схема

Цвета задаются в `frontend/src/styles/theme.css` через CSS переменные.

## Поддержка

Документация:
- [API_INTEGRATION.md](./API_INTEGRATION.md) - интеграция с API
- [DEPLOYMENT.md](./DEPLOYMENT.md) - развертывание
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Docker конфигурация
- [THEME.md](./THEME.md) - темная тема
- [README.md](./README.md) - общая документация

## Готово! 🎉

Ваша система онбординга готова к работе.

Успешной интеграции!
