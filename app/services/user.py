from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.user import User, UserRole
from app.schemas.user import UserCreate, UserUpdate
from app.security import hash_password


async def get_all_users(db: AsyncSession) -> Sequence[User]:
    result = await db.execute(
        select(User).options(selectinload(User.employee)).order_by(User.user_id)
    )
    return result.scalars().all()


async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
    result = await db.execute(
        select(User)
        .options(selectinload(User.employee))
        .where(User.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.username == username))
    return result.scalar_one_or_none()


async def create_user(db: AsyncSession, data: UserCreate) -> User:
    user = User(
        username=data.username,
        password_hash=hash_password(data.password),
        role=data.role,
        employee_id=data.employee_id,
    )
    db.add(user)
    await db.flush()
    result = await db.execute(
        select(User)
        .options(selectinload(User.employee))
        .where(User.user_id == user.user_id)
    )
    return result.scalar_one()


async def update_user(
    db: AsyncSession, user_id: int, data: UserUpdate
) -> Optional[User]:
    user = await get_user_by_id(db, user_id)
    if not user:
        return None
    if data.username is not None:
        user.username = data.username
    if data.password is not None:
        user.password_hash = hash_password(data.password)
    if data.role is not None:
        user.role = data.role
    if data.employee_id is not None:
        user.employee_id = data.employee_id
    if data.is_active is not None:
        user.is_active = data.is_active
    await db.flush()
    result = await db.execute(
        select(User)
        .options(selectinload(User.employee))
        .where(User.user_id == user_id)
    )
    return result.scalar_one()


async def delete_user(db: AsyncSession, user_id: int) -> bool:
    user = await get_user_by_id(db, user_id)
    if not user:
        return False
    await db.delete(user)
    return True


async def ensure_admin_exists(
    db: AsyncSession, username: str, password: str
) -> None:
    result = await db.execute(select(User))
    if result.scalars().first() is None:
        admin = User(
            username=username,
            password_hash=hash_password(password),
            role=UserRole.admin,
        )
        db.add(admin)
        await db.commit()
