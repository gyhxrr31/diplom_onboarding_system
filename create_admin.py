"""
python create_admin.py
Creates admin@onboarding.local / admin123 if no users exist.
"""
import asyncio
from app.database import async_session
from app.services.user import ensure_admin_exists


async def main():
    async with async_session() as session:
        await ensure_admin_exists(session, "admin@onboarding.local", "admin123")
    print("Admin user ready: admin@onboarding.local / admin123")


if __name__ == "__main__":
    asyncio.run(main())
