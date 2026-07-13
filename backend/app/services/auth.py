from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import create_token, decode_token, hash_password, verify_password
from app.models.entities import Role, RoleName, User
from app.repositories.users import UserRepository
from app.schemas.common import TokenPair, UserCreate


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.users = UserRepository(session)
        self.settings = get_settings()

    async def ensure_roles(self) -> None:
        for role in RoleName:
            if not await self.users.role_by_name(role):
                self.session.add(Role(name=role))
        await self.session.commit()

    async def register(self, data: UserCreate) -> User:
        await self.ensure_roles()
        if await self.users.by_email(data.email):
            raise ValueError("Email is already registered")
        role = await self.users.role_by_name(data.role)
        if role is None:
            raise ValueError("Role does not exist")
        user = User(email=data.email, full_name=data.full_name, password_hash=hash_password(data.password), role_id=role.id)
        await self.users.add(user)
        await self.session.commit()
        await self.session.refresh(user, ["role"])
        return user

    async def authenticate(self, email: str, password: str) -> TokenPair:
        user = await self.users.by_email(email)
        if not user or not user.is_active or not verify_password(password, user.password_hash):
            raise ValueError("Invalid credentials")
        return self.tokens_for(user)

    def tokens_for(self, user: User) -> TokenPair:
        access = create_token(
            user.id,
            "access",
            timedelta(minutes=self.settings.access_token_minutes),
            {"role": user.role.name.value, "email": user.email},
        )
        refresh = create_token(user.id, "refresh", timedelta(days=self.settings.refresh_token_days))
        return TokenPair(access_token=access, refresh_token=refresh)

    async def refresh(self, refresh_token: str) -> TokenPair:
        payload = decode_token(refresh_token, "refresh")
        user = await self.users.get(payload["sub"])
        if not user or not user.is_active:
            raise ValueError("Invalid refresh token")
        await self.session.refresh(user, ["role"])
        return self.tokens_for(user)
