from typing import AsyncGenerator

from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import async_session
from app.security import require_auth


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def get_current_user(
    token_data: dict = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
):
    from app.models.user import User

    user_id = int(token_data["sub"])
    result = await db.execute(
        select(User)
        .options(selectinload(User.employee))
        .where(User.user_id == user_id)
    )
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Пользователь не найден или деактивирован",
        )
    return user


async def require_admin(current_user=Depends(get_current_user)):
    from app.models.user import UserRole

    if current_user.role not in (UserRole.admin, UserRole.hr):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Недостаточно прав",
        )
    return current_user
