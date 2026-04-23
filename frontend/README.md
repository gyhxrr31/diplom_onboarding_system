# Frontend Onboarding System

## Запуск

1. Установите зависимости:
   - `npm install`
2. Создайте `.env` на основе `.env.example` при необходимости.
3. Запустите dev-сервер:
   - `npm run dev`

## Что реализовано

- Дашборд с вкладками:
  - Сотрудники
  - Шаблоны задач
  - Назначения и прогресс
- Интеграция с FastAPI:
  - `/api/employees`
  - `/api/departments`
  - `/api/positions`
  - `/api/task-categories`
  - `/api/onboarding-tasks`
  - `/api/employees/{employee_id}/tasks`
