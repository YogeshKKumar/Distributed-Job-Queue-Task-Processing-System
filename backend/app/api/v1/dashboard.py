from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_session
from app.dependencies.auth import current_user
from app.models.entities import Notification, QueueStats, WorkerStatus
from app.schemas.common import DashboardStats, NotificationOut, WorkerOut
from app.services.dashboard import DashboardService

router = APIRouter(tags=["Monitoring"])


@router.get("/dashboard/stats", response_model=DashboardStats)
async def dashboard_stats(_: object = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await DashboardService(session).stats()


@router.get("/workers", response_model=list[WorkerOut])
async def workers(_: object = Depends(current_user), session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(WorkerStatus).order_by(desc(WorkerStatus.heartbeat_at)))
    return list(result.scalars())


@router.get("/queue/stats")
async def queue_stats(_: object = Depends(current_user), session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(QueueStats).order_by(desc(QueueStats.captured_at)).limit(40))
    return [
        {
            "queue_name": row.queue_name,
            "length": row.length,
            "processing": row.processing,
            "failed": row.failed,
            "captured_at": row.captured_at.isoformat(),
        }
        for row in result.scalars()
    ]


@router.get("/analytics")
async def analytics(_: object = Depends(current_user), session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(QueueStats).order_by(desc(QueueStats.captured_at)).limit(30))
    rows = list(reversed(result.scalars().all()))
    return [{"time": row.captured_at.isoformat(), "queued": row.length, "running": row.processing, "failed": row.failed} for row in rows]


@router.get("/notifications", response_model=list[NotificationOut])
async def notifications(user=Depends(current_user), session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Notification).where(Notification.user_id == user.id).order_by(desc(Notification.created_at)).limit(50))
    return list(result.scalars())


@router.get("/health")
async def health(session: AsyncSession = Depends(get_session)):
    return await DashboardService(session).stats()
