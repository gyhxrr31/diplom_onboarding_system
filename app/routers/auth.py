from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, get_current_user, require_admin
from app.models.user import User
from app.schemas.auth import LoginRequest, LoginResponse, UserMeResponse
from app.schemas.user import UserCreate, UserResponse
from app.security import verify_password, create_access_token
from app.services.user import get_user_by_username, create_user

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == data.username))
    user = result.scalar_one_or_none()

    if not user or not user.is_active or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
        )

    token = create_access_token(user.user_id, user.role.value)
    return LoginResponse(
        access_token=token,
        role=user.role.value,
        user_id=user.user_id,
    )


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(
    data: UserCreate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    existing = await get_user_by_username(db, data.username)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Пользователь с таким логином уже существует",
        )
    return await create_user(db, data)


@router.get("/me", response_model=UserMeResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserMeResponse(
        user_id=current_user.user_id,
        username=current_user.username,
        role=current_user.role.value,
        employee_id=current_user.employee_id,
        employee=current_user.employee,
    )
