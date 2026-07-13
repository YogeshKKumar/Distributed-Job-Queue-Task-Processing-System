from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.database.session import Base, engine
from app.middlewares.request_logging import RequestLoggingMiddleware
from app.models import entities
from app.schemas.common import UserCreate
from app.services.auth import AuthService
from app.database.session import AsyncSessionLocal
from app.websocket.routes import router as websocket_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    settings = get_settings()
    async with AsyncSessionLocal() as session:
        service = AuthService(session)
        await service.ensure_roles()
        if not await service.users.by_email(settings.first_admin_email):
            await service.register(UserCreate(email=settings.first_admin_email, full_name="Platform Admin", password=settings.first_admin_password, role=entities.RoleName.admin))
    yield


settings = get_settings()
app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin) for origin in settings.backend_cors_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router, prefix=settings.api_prefix)
app.include_router(websocket_router)
