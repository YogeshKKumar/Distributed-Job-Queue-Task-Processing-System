from functools import lru_cache
from pydantic import AnyHttpUrl, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Distributed Job Queue Platform"
    environment: str = "development"
    api_prefix: str = "/api/v1"
    secret_key: str = Field(default="change-me-in-production")
    access_token_minutes: int = 30
    refresh_token_days: int = 14
    backend_cors_origins: list[AnyHttpUrl | str] = ["http://localhost:5173", "http://localhost:8080"]

    database_url: str = "postgresql+asyncpg://queue:queue@postgres:5432/queue"
    sync_database_url: str = "postgresql+psycopg://queue:queue@postgres:5432/queue"
    redis_url: str = "redis://redis:6379/0"
    celery_broker_url: str = "redis://redis:6379/1"
    celery_result_backend: str = "redis://redis:6379/2"

    first_admin_email: str = "admin@queue.local"
    first_admin_password: str = "Admin12345!"


@lru_cache
def get_settings() -> Settings:
    return Settings()
