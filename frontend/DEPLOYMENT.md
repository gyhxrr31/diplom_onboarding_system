# Развертывание

## Docker Compose

Приложение полностью готово к развертыванию через Docker Compose.

### Структура

```
onboarding-system/
├── backend/                 # FastAPI backend
│   ├── app/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/               # React + Vite frontend (этот проект)
│   ├── src/
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── compose.yaml
└── .env
```

### Сервисы

1. **db** (PostgreSQL 18)
   - Порт: 5432
   - Хранилище: volume `postgres_data`
   - Healthcheck для безопасного запуска backend

2. **backend** (FastAPI)
   - Порт: 8000
   - Ждет готовности БД
   - Использует переменные из `.env`

3. **frontend** (React + Nginx)
   - Порт: 3000
   - Nginx проксирует `/api/*` на backend
   - Собирается multi-stage build

### Запуск

```bash
# Из корня проекта (где compose.yaml)
docker compose up -d

# Или с пересборкой
docker compose up --build -d

# Логи
docker compose logs -f

# Остановка
docker compose down

# Полная очистка (включая volumes)
docker compose down -v
```

### Переменные окружения

Создайте файл `.env` в корне:

```env
# PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=onboarding

# Backend
POSTGRES_HOST=db
SECRET_KEY=your_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Доступ

После запуска:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **PostgreSQL**: localhost:5432

### Проверка работоспособности

```bash
# Проверить статус контейнеров
docker compose ps

# Проверить здоровье БД
docker compose exec db pg_isready -U postgres

# Проверить backend
curl http://localhost:8000/docs

# Проверить frontend
curl http://localhost:3000
```

## Миграции БД

Если используете Alembic для миграций:

```bash
# Запустить миграции внутри backend контейнера
docker compose exec backend alembic upgrade head

# Или добавить в Dockerfile backend:
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

## Production рекомендации

1. **Безопасность**:
   - Используйте secrets для паролей (Docker Swarm/Kubernetes)
   - Настройте HTTPS (nginx-proxy, traefik, или certbot)
   - Ограничьте доступ к БД только для backend

2. **Производительность**:
   - Увеличьте workers для uvicorn: `--workers 4`
   - Настройте connection pooling для PostgreSQL
   - Добавьте Redis для кеширования

3. **Мониторинг**:
   - Добавьте healthcheck endpoints
   - Настройте логирование в ELK/Loki
   - Используйте Prometheus + Grafana

4. **Резервное копирование**:
   ```bash
   # Backup
   docker compose exec db pg_dump -U postgres onboarding > backup.sql
   
   # Restore
   docker compose exec -T db psql -U postgres onboarding < backup.sql
   ```

## Кастомизация Nginx

Файл `nginx.conf` содержит:
- Proxy для API запросов к backend
- Gzip сжатие
- Кеширование статики
- Security headers
- SPA fallback routing

Можете изменить под ваши нужды.

## Troubleshooting

### Frontend не может подключиться к backend

```bash
# Проверить сеть
docker compose exec frontend ping backend

# Проверить nginx конфиг
docker compose exec frontend nginx -t
```

### Backend не может подключиться к БД

```bash
# Проверить переменные
docker compose exec backend env | grep POSTGRES

# Проверить подключение
docker compose exec backend python -c "import psycopg2; conn = psycopg2.connect('host=db user=postgres password=... dbname=onboarding')"
```

### Пересборка после изменений

```bash
# Пересобрать конкретный сервис
docker compose build frontend
docker compose up -d frontend

# Пересобрать все
docker compose up --build -d
```
