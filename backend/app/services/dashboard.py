from redis.asyncio import Redis
from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.entities import Job, JobStatus, WorkerStatus
from app.repositories.jobs import JobRepository
from app.schemas.common import DashboardStats


class DashboardService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.jobs = JobRepository(session)

    async def stats(self) -> DashboardStats:
        counts = await self.jobs.status_counts()
        duration_expr = func.extract("epoch", Job.finished_at - Job.started_at)
        durations = await self.session.execute(select(func.avg(duration_expr), func.max(duration_expr), func.min(duration_expr)).where(Job.finished_at.is_not(None), Job.started_at.is_not(None)))
        avg_time, longest, fastest = durations.one()
        workers = await self.session.execute(select(func.count(WorkerStatus.id)))
        redis_status = "online"
        try:
            redis = Redis.from_url(get_settings().redis_url)
            await redis.ping()
            await redis.aclose()
        except Exception:
            redis_status = "offline"
        database_status = "online"
        try:
            await self.session.execute(text("select 1"))
        except Exception:
            database_status = "offline"
        return DashboardStats(
            total_jobs=sum(counts.values()),
            pending_jobs=counts.get(JobStatus.pending.value, 0) + counts.get(JobStatus.queued.value, 0),
            running_jobs=counts.get(JobStatus.running.value, 0),
            completed_jobs=counts.get(JobStatus.completed.value, 0),
            failed_jobs=counts.get(JobStatus.failed.value, 0),
            cancelled_jobs=counts.get(JobStatus.cancelled.value, 0),
            retry_count=await self.jobs.total_retry_count(),
            average_processing_time=float(avg_time or 0),
            longest_running_job=float(longest or 0),
            fastest_job=float(fastest or 0),
            worker_count=int(workers.scalar_one()),
            queue_length=await self.jobs.queue_length(),
            redis_status=redis_status,
            database_status=database_status,
        )
