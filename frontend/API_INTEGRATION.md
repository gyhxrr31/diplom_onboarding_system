# API Integration Guide

Этот фронтенд готов к интеграции с вашим API онбординга. Ниже описаны все используемые endpoints и формат данных.

## Конфигурация

Все запросы отправляются на относительные URL (например, `/api/auth/login`). 

### Режим разработки (Development)

Для локальной разработки создайте файл `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Proxy уже настроен в `vite.config.ts` для перенаправления запросов к `/api/*` на ваш backend.

### Режим продакшена (Production / Docker)

В Docker окружении:
1. Nginx проксирует `/api/*` запросы на `backend:8000`
2. Переменная `VITE_API_BASE_URL` устанавливается в `/api`
3. Фронтенд доступен на порту 3000
4. Backend доступен на порту 8000

### Graceful degradation

Если API недоступен:
1. Приложение покажет пустые состояния (нет задач, курсов, документов)
2. Ошибки логируются в консоль как warnings
3. Проверяется Content-Type перед парсингом JSON
4. Пользователь может войти (для демо)

## Используемые API Endpoints

### Аутентификация

#### POST /api/auth/login
Авторизация пользователя.

**Request:**
```json
{
  "username": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Сотрудники

#### GET /api/employees/
Получить список всех сотрудников (используется для получения данных текущего пользователя после логина).

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "employee_id": 1,
    "first_name": "Иван",
    "last_name": "Петров",
    "email": "ivan.petrov@company.ru",
    "phone": "+7 (999) 123-45-67",
    "hire_date": "2026-05-01",
    "department_id": 1,
    "position_id": 1,
    "mentor_id": null
  }
]
```

### Задачи онбординга

#### GET /api/employees/{employee_id}/tasks
Получить все задачи сотрудника.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "employee_id": 1,
    "task_id": 1,
    "status": "pending",
    "due_date": "2026-05-10",
    "completed_at": null,
    "comment": null,
    "task": {
      "task_id": 1,
      "title": "Заполнить анкету нового сотрудника",
      "description": "Заполните все обязательные поля",
      "mandatory": true,
      "category_id": 1
    }
  }
]
```

**Статусы задач:** `pending`, `in_progress`, `completed`

#### PATCH /api/employees/{employee_id}/tasks/{task_id}
Обновить статус задачи.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "status": "completed",
  "completed_at": "2026-05-01T10:30:00Z"
}
```

**Response:**
```json
{
  "employee_id": 1,
  "task_id": 1,
  "status": "completed",
  "due_date": "2026-05-10",
  "completed_at": "2026-05-01T10:30:00Z",
  "comment": null
}
```

### Курсы

#### GET /api/courses/
Получить все курсы с темами и видео.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "course_id": 1,
    "title": "Введение в компанию",
    "description": "Узнайте об истории компании",
    "topics": [
      {
        "topic_id": 1,
        "course_id": 1,
        "title": "История компании",
        "markdown_content": "# История\n\nТекст в Markdown...",
        "order_index": 0,
        "videos": [
          {
            "video_id": 1,
            "topic_id": 1,
            "title": "Приветственное видео CEO",
            "video_url": "https://example.com/video.mp4"
          }
        ]
      }
    ]
  }
]
```

### Документы

#### GET /api/employees/{employee_id}/documents
Получить все документы сотрудника.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
[
  {
    "employee_id": 1,
    "document_id": 1,
    "status": "pending",
    "signed_at": null,
    "comment": null,
    "document": {
      "document_id": 1,
      "name": "Трудовой договор",
      "type": "contract",
      "file_path": "/documents/contract_001.pdf",
      "version": 1
    }
  }
]
```

**Статусы документов:** `pending`, `signed`

#### PATCH /api/employees/{employee_id}/documents/{document_id}
Обновить статус документа (подписать).

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "status": "signed",
  "signed_at": "2026-05-01T09:00:00Z"
}
```

**Response:**
```json
{
  "employee_id": 1,
  "document_id": 1,
  "status": "signed",
  "signed_at": "2026-05-01T09:00:00Z",
  "comment": null
}
```

## Обработка ошибок

Все API запросы обрабатывают ошибки и выводят их в консоль. В случае ошибки:

- **Авторизация**: Отображается сообщение об ошибке на форме входа
- **Загрузка данных**: Устанавливаются пустые массивы, показывается пустое состояние
- **Обновление данных**: Показывается alert с сообщением об ошибке

## CORS

Убедитесь, что ваш API сервер настроен для обработки CORS запросов от фронтенда:

```python
# FastAPI example
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Формат дат

Все даты передаются в формате ISO 8601:
- Дата: `"2026-05-01"`
- Дата и время: `"2026-05-01T09:00:00Z"`

## Авторизация

JWT токен сохраняется в `localStorage` под ключом `auth_token` и отправляется в заголовке:

```
Authorization: Bearer {token}
```

## Настройка подключения к API

### Вариант 1: Использование proxy (рекомендуется для разработки)

Proxy уже настроен в `vite.config.ts`. Создайте файл `.env` в корне проекта:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Или используйте `.env.example` как шаблон.

### Вариант 2: Прямое подключение к API

Если ваш API работает на другом домене, убедитесь что:
1. CORS правильно настроен на бэкенде
2. В `.env` указан полный URL: `VITE_API_BASE_URL=https://api.example.com`

### Централизованный API клиент

Все запросы проходят через `/src/app/api/client.ts`, который:
- Автоматически добавляет JWT токен к запросам
- Проверяет Content-Type перед парсингом
- Обрабатывает ошибки единообразно
- Поддерживает TypeScript типизацию

Пример использования:
```typescript
import { apiClient } from './api/client';

// GET запрос
const tasks = await apiClient.get<Task[]>('/api/tasks', token);

// POST запрос
const result = await apiClient.post('/api/login', { username, password });

// PATCH запрос
await apiClient.patch(`/api/tasks/${id}`, { status: 'completed' }, token);
```

## Требования к API

1. Все endpoints должны возвращать JSON
2. HTTP статусы должны корректно отражать результат операции:
   - `200` - успешный GET/PUT/PATCH
   - `201` - успешный POST (создание)
   - `204` - успешный DELETE
   - `401` - не авторизован
   - `422` - ошибка валидации
3. Bearer token аутентификация через HTTP заголовок
4. Поддержка CORS для разработки
