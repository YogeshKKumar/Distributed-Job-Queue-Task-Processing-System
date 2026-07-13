from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.entities import JobPriority, JobStatus, JobType, QueueType, RoleName


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=160)
    password: str = Field(min_length=8)
    role: RoleName = RoleName.user


class UserOut(ORMModel):
    id: str
    email: EmailStr
    full_name: str
    is_active: bool
    role: RoleName


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class JobCreate(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    description: str | None = None
    type: JobType
    priority: JobPriority = JobPriority.medium
    queue: QueueType = QueueType.fifo
    payload: dict[str, Any] = Field(default_factory=dict)
    max_retries: int = Field(default=3, ge=0, le=20)
    retry_delay_seconds: int = Field(default=30, ge=1, le=86400)
    scheduled_for: datetime | None = None


class JobUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=180)
    description: str | None = None
    priority: JobPriority | None = None
    payload: dict[str, Any] | None = None
    max_retries: int | None = Field(default=None, ge=0, le=20)
    retry_delay_seconds: int | None = Field(default=None, ge=1, le=86400)


class JobOut(ORMModel):
    id: str
    name: str
    description: str | None
    type: JobType
    status: JobStatus
    priority: JobPriority
    queue: QueueType
    payload: dict[str, Any]
    result: dict[str, Any] | None
    max_retries: int
    retry_count: int
    retry_delay_seconds: int
    scheduled_for: datetime | None
    started_at: datetime | None
    finished_at: datetime | None
    created_at: datetime
    updated_at: datetime
    owner_id: str


class JobLogOut(ORMModel):
    id: int
    job_id: str
    level: str
    message: str
    data: dict[str, Any]
    created_at: datetime


class DashboardStats(BaseModel):
    total_jobs: int
    pending_jobs: int
    running_jobs: int
    completed_jobs: int
    failed_jobs: int
    cancelled_jobs: int
    retry_count: int
    average_processing_time: float
    longest_running_job: float
    fastest_job: float
    worker_count: int
    queue_length: int
    redis_status: str
    database_status: str


class WorkerOut(ORMModel):
    id: str
    hostname: str
    status: str
    active_jobs: int
    cpu_usage: int
    memory_usage: int
    heartbeat_at: datetime


class NotificationOut(ORMModel):
    id: int
    kind: str
    title: str
    message: str
    read: bool
    created_at: datetime
