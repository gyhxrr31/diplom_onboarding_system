# Система онбординга сотрудников - Frontend

Современный веб-интерфейс для системы онбординга новых сотрудников, построенный на React, TypeScript, Tailwind CSS и Motion.

## Возможности

✨ **Основной функционал**:
- 🔐 Авторизация с JWT токенами
- 📋 Управление задачами онбординга (pending → in_progress → completed)
- 📚 Курсы с темами и видео-материалами
- 📄 Подписание документов
- 📊 Визуализация прогресса онбординга
- 🌓 Светлая/темная тема с автоматическим определением системной темы

🎨 **UI/UX**:
- Адаптивный дизайн для desktop и mobile
- Плавные анимации и переходы
- Интуитивный интерфейс
- Градиентные акценты и современная типографика

## Технологии

- **React 18** - UI библиотека
- **TypeScript** - типобезопасность
- **Vite** - быстрая сборка
- **Tailwind CSS v4** - стилизация
- **Motion (Framer Motion)** - анимации
- **Lucide Icons** - иконки

## Быстрый старт

### Локальная разработка

```bash
# Установка зависимостей
pnpm install

# Создание .env файла
cp .env.example .env

# Запуск dev сервера
pnpm dev
```

Приложение будет доступно на http://localhost:5173

### Docker

```bash
# Сборка образа
docker build -t onboarding-frontend .

# Запуск контейнера
docker run -p 3000:80 onboarding-frontend
```

Приложение будет доступно на http://localhost:3000

### Docker Compose (полный стек)

```bash
# Из корня проекта (где backend + frontend)
docker compose up -d
```

## Структура проекта

```
src/
├── app/
│   ├── api/
│   │   └── client.ts          # API клиент
│   ├── components/
│   │   ├── LoginScreen.tsx    # Экран входа
│   │   ├── DashboardScreen.tsx # Главный дашборд
│   │   ├── TasksList.tsx      # Список задач
│   │   ├── CoursesList.tsx    # Список курсов
│   │   ├── DocumentsList.tsx  # Список документов
│   │   ├── ThemeProvider.tsx  # Контекст темы
│   │   └── ThemeToggle.tsx    # Переключатель темы
│   └── App.tsx                # Главный компонент
├── styles/
│   ├── theme.css              # CSS переменные и тема
│   └── fonts.css              # Шрифты
└── imports/                   # Ресурсы из Figma (если есть)
```

## API Интеграция

Фронтенд интегрируется с FastAPI backend через следующие endpoints:

- `POST /api/auth/login` - авторизация
- `GET /api/employees/` - список сотрудников
- `GET /api/employees/{id}/tasks` - задачи сотрудника
- `PATCH /api/employees/{id}/tasks/{taskId}` - обновление статуса задачи
- `GET /api/courses/` - список курсов
- `GET /api/employees/{id}/documents` - документы сотрудника
- `PATCH /api/employees/{id}/documents/{docId}` - подписание документа

Подробнее см. [API_INTEGRATION.md](./API_INTEGRATION.md)

## Конфигурация

### Переменные окружения

```env
# .env для разработки
VITE_API_BASE_URL=http://localhost:8000

# .env.production для продакшена
VITE_API_BASE_URL=/api
```

### Vite Config

Proxy уже настроен в `vite.config.ts` для перенаправления `/api/*` запросов на backend.

## Темы

Приложение поддерживает:
- 🌞 Светлую тему
- 🌙 Темную тему
- 💻 Системную тему (автоматически)

Выбор сохраняется в localStorage. Подробнее в [THEME.md](./THEME.md)

## Развертывание

Полная документация по развертыванию в [DEPLOYMENT.md](./DEPLOYMENT.md)

### Production build

```bash
pnpm build
```

Собранные файлы будут в папке `dist/`

### Nginx

Используйте `nginx.conf` для настройки проксирования к backend и SPA routing.

## Разработка

### Типы

Все API типы определены в `src/app/App.tsx`:
- `Employee`
- `EmployeeTask`
- `Course`, `CourseTopic`, `TopicVideo`
- `EmployeeDocument`

### Добавление новых компонентов

```tsx
// src/app/components/NewComponent.tsx
export function NewComponent() {
  return <div>...</div>
}

// Импорт в App.tsx или другом компоненте
import { NewComponent } from './components/NewComponent';
```

### Работа с API

```tsx
import { apiClient } from './api/client';

// GET запрос
const data = await apiClient.get<Type[]>('/api/endpoint', token);

// POST запрос
const result = await apiClient.post('/api/endpoint', { data }, token);

// PATCH запрос
await apiClient.patch('/api/endpoint', { updates }, token);
```

## Соответствие модели БД

Фронтенд полностью соответствует схеме БД FastAPI backend:

- ✅ Employee (с department_id, position_id, mentor_id)
- ✅ Department
- ✅ Position  
- ✅ TaskCategory
- ✅ OnboardingTask
- ✅ EmployeeTask (status: pending/in_progress/completed)
- ✅ Document
- ✅ EmployeeDocument (status: pending/signed)
- ✅ Course, CourseTopic, TopicVideo
- ✅ HRManager
- ✅ Reminder

## Лицензия

MIT

## Контакты

Для вопросов и предложений создавайте Issues в репозитории.
