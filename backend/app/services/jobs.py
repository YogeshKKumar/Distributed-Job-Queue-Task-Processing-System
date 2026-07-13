from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.events.bus import event_bus
from app.models.entities import Job, JobStatus, ScheduledJob, User
from app.repositories.jobs import JobRepository
from app.schemas.common import JobCreate, JobUpdate
from app.tasks.jobs import process_job


class JobService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.jobs = JobRepository(session)

    async def create(self, data: JobCreate, owner: User) -> Job:
        status = JobStatus.pending if data.scheduled_for else JobStatus.queued
        job = Job(**data.model_dump(), owner_id=owner.id, status=status)
        await self.jobs.add(job)
        await self.jobs.add_log(job.id, "info", "Job created", {"priority": job.priority.value, "queue": job.queue.value})
        if data.scheduled_for:
            self.session.add(ScheduledJob(job_id=job.id, run_at=data.scheduled_for))
        await self.session.commit()
        await event_bus.publish("job_created", {"id": job.id, "name": job.name, "status": job.status.value})
        if not data.scheduled_for:
            task = process_job.delay(job.id)
            job.celery_task_id = task.id
            await self.session.commit()
            await event_bus.publish("queue_updated", {"job_id": job.id, "queue": job.queue.value})
        return job

    async def update(self, job: Job, data: JobUpdate) -> Job:
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(job, key, value)
        await self.jobs.add_log(job.id, "info", "Job updated", data.model_dump(exclude_unset=True))
        await self.session.commit()
        return job

    async def cancel(self, job: Job) -> Job:
        job.status = JobStatus.cancelled
        job.finished_at = datetime.now(UTC)
        await self.jobs.add_log(job.id, "warning", "Job cancelled")
        await self.session.commit()
        await event_bus.publish("job_failed", {"id": job.id, "status": job.status.value})
        return job

    async def retry(self, job: Job) -> Job:
        job.status = JobStatus.queued
        await self.jobs.add_log(job.id, "info", "Manual retry requested")
        await self.session.commit()
        process_job.delay(job.id)
        await event_bus.publish("queue_updated", {"job_id": job.id, "queue": job.queue.value})
        return job

    async def pause(self, job: Job) -> Job:
        job.status = JobStatus.paused
        await self.jobs.add_log(job.id, "info", "Job paused")
        await self.session.commit()
        return job

    async def resume(self, job: Job) -> Job:
        job.status = JobStatus.queued
        await self.jobs.add_log(job.id, "info", "Job resumed")
        await self.session.commit()
        process_job.delay(job.id)
        return job

    async def clone(self, job: Job, owner: User) -> Job:
        clone = Job(
            name=f"{job.name} Copy",
            description=job.description,
            type=job.type,
            priority=job.priority,
            queue=job.queue,
            payload=job.payload,
            max_retries=job.max_retries,
            retry_delay_seconds=job.retry_delay_seconds,
            status=JobStatus.queued,
            owner_id=owner.id,
        )
        await self.jobs.add(clone)
        await self.jobs.add_log(clone.id, "info", "Job cloned", {"source_job_id": job.id})
        await self.session.commit()
        process_job.delay(clone.id)
        return clone
