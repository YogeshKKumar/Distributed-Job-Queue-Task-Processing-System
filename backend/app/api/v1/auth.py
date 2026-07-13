from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_session
from app.dependencies.auth import current_user
from app.models.entities import User
from app.schemas.common import LoginRequest, RefreshRequest, TokenPair, UserCreate, UserOut
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserOut, status_code=201)
async def register(payload: UserCreate, session: AsyncSession = Depends(get_session)):
    try:
        user = await AuthService(session).register(payload)
        return UserOut(id=user.id, email=user.email, full_name=user.full_name, is_active=user.is_active, role=user.role.name)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.post("/login", response_model=TokenPair)
async def login(payload: LoginRequest, session: AsyncSession = Depends(get_session)):
    try:
        return await AuthService(session).authenticate(payload.email, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc


@router.post("/refresh", response_model=TokenPair)
async def refresh(payload: RefreshRequest, session: AsyncSession = Depends(get_session)):
    try:
        return await AuthService(session).refresh(payload.refresh_token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc


@router.get("/profile", response_model=UserOut)
async def profile(user: User = Depends(current_user)):
    return UserOut(id=user.id, email=user.email, full_name=user.full_name, is_active=user.is_active, role=user.role.name)
