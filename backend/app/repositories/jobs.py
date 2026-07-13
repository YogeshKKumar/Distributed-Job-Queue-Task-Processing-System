from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Job, JobLog, JobStatus, RetryLog
from app.repositories.base import Repository


class JobRepository(Repository[Job]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, Job)

    async def list_for_user(self, user_id: str, is_admin: bool, limit: int = 100, offset: int = 0) -> list[Job]:
        query = select(Job).order_by(desc(Job.created_at)).limit(limit).offset(offset)
        if not is_admin:
            query = query.where(Job.owner_id == user_id)
        result = await self.session.execute(query)
        return list(result.scalars())

    async def logs(self, job_id: str) -> list[JobLog]:
        result = await self.session.execute(select(JobLog).where(JobLog.job_id == job_id).order_by(desc(JobLog.created_at)))
        return list(result.scalars())

    async def add_log(self, job_id: str, level: str, message: str, data: dict | None = None) -> JobLog:
        log = JobLog(job_id=job_id, level=level, message=message, data=data or {})
        self.session.add(log)
        await self.session.flush()
        return log

    async def add_retry(self, job_id: str, attempt: int, reason: str, delay: int) -> RetryLog:
        retry = RetryLog(job_id=job_id, attempt=attempt, reason=reason, delay_seconds=delay)
        self.session.add(retry)
        await self.session.flush()
        return retry

    async def status_counts(self) -> dict[str, int]:
        result = await self.session.execute(select(Job.status, func.count(Job.id)).group_by(Job.status))
        return {status.value: count for status, count in result.all()}

    async def total_retry_count(self) -> int:
        result = await self.session.execute(select(func.coalesce(func.sum(Job.retry_count), 0)))
        return int(result.scalar_one())

    async def queue_length(self) -> int:
        result = await self.session.execute(select(func.count(Job.id)).where(Job.status.in_([JobStatus.pending, JobStatus.queued, JobStatus.retrying])))
        return int(result.scalar_one())
