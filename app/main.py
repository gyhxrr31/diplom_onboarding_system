import os
import uvicorn
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.routers import (
    auth,
    courses,
    departments,
    positions,
    employees,
    hr_managers,
    task_categories,
    onboarding_tasks,
    employee_tasks,
    documents,
    employee_documents,
    reminders,
    users,
    onboarding_plans,
    employee_courses,
)
import app.models  # noqa: F401
from app.database import Base, engine
from app.security import require_auth
from app.config import settings

app = FastAPI(
    title="Onboarding API",
    description="API системы онбординга сотрудников",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.on_event("startup")
async def startup():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
        # Idempotent column additions for existing databases
        await connection.execute(text(
            "ALTER TABLE employees ADD COLUMN IF NOT EXISTS middle_name VARCHAR(50)"
        ))

    from app.database import async_session
    from app.services.user import ensure_admin_exists

    async with async_session() as session:
        await ensure_admin_exists(session, settings.AUTH_USERNAME, settings.AUTH_PASSWORD)


app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(
    users.router,
    prefix="/api/users",
    tags=["Users"],
)
app.include_router(
    courses.router,
    prefix="/api/courses",
    tags=["Courses"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    departments.router,
    prefix="/api/departments",
    tags=["Departments"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    positions.router,
    prefix="/api/positions",
    tags=["Positions"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    employees.router,
    prefix="/api/employees",
    tags=["Employees"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    hr_managers.router,
    prefix="/api/hr-managers",
    tags=["HR Managers"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    task_categories.router,
    prefix="/api/task-categories",
    tags=["Task Categories"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    onboarding_tasks.router,
    prefix="/api/onboarding-tasks",
    tags=["Onboarding Tasks"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    employee_tasks.router,
    prefix="/api/employees",
    tags=["Employee Tasks"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    documents.router,
    prefix="/api/documents",
    tags=["Documents"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    employee_documents.router,
    prefix="/api/employees",
    tags=["Employee Documents"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    reminders.router,
    prefix="/api/reminders",
    tags=["Reminders"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    onboarding_plans.router,
    prefix="/api/onboarding-plans",
    tags=["Onboarding Plans"],
    dependencies=[Depends(require_auth)],
)
app.include_router(
    employee_courses.router,
    prefix="/api/employees",
    tags=["Employee Courses"],
    dependencies=[Depends(require_auth)],
)

if __name__ == "__main__":
    uvicorn.run(app)
