import asyncio
import random
import time
from datetime import UTC, datetime

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import logger
from app.database.session import Base
from app.models.entities import Job, JobLog, JobStatus, Notification, RetryLog
from app.queue.celery_app import celery_app


def _sync_session() -> Session:
    engine = create_engine(get_settings().sync_database_url, pool_pre_ping=True)
    Base.metadata.create_all(bind=engine)
    return Session(engine)


def _simulate_job(job: Job) -> dict:
    payload = job.payload or {}
    duration = min(float(payload.get("duration_seconds", random.uniform(0.4, 2.0))), 10.0)
    time.sleep(duration)
    if payload.get("force_fail") is True:
        raise RuntimeError("Job requested failure through payload.force_fail")
    return {
        "processed_type": job.type.value,
        "duration_seconds": duration,
        "items_processed": int(payload.get("items", random.randint(10, 500))),
        "checksum": abs(hash(str(payload))) % 100000,
    }


@celery_app.task(bind=True, name="app.tasks.jobs.process_job", autoretry_for=(ConnectionError,), retry_backoff=True)
def process_job(self, job_id: str) -> dict:
    with _sync_session() as session:
        job = session.get(Job, job_id)
        if not job:
            raise ValueError(f"Job {job_id} was not found")
        if job.status in {JobStatus.cancelled, JobStatus.paused}:
            return {"status": job.status.value}
        job.status = JobStatus.running
        job.started_at = datetime.now(UTC)
        job.celery_task_id = self.request.id
        session.add(JobLog(job_id=job.id, level="info", message="Job started", data={"task_id": self.request.id}))
        session.commit()
        try:
            result = _simulate_job(job)
            job.status = JobStatus.completed
            job.result = result
            job.finished_at = datetime.now(UTC)
            session.add(JobLog(job_id=job.id, level="info", message="Job completed", data=result))
            session.add(Notification(user_id=job.owner_id, kind="success", title="Job completed", message=f"{job.name} completed successfully."))
            session.commit()
            logger.info("job_completed", job_id=job.id)
            return result
        except Exception as exc:
            job.retry_count += 1
            if job.retry_count <= job.max_retries:
                delay = job.retry_delay_seconds * (2 ** (job.retry_count - 1))
                job.status = JobStatus.retrying
                session.add(RetryLog(job_id=job.id, attempt=job.retry_count, reason=str(exc), delay_seconds=delay))
                session.add(JobLog(job_id=job.id, level="warning", message="Job retry scheduled", data={"delay_seconds": delay, "error": str(exc)}))
                session.commit()
                raise self.retry(exc=exc, countdown=delay)
            job.status = JobStatus.failed
            job.finished_at = datetime.now(UTC)
            job.result = {"error": str(exc)}
            session.add(JobLog(job_id=job.id, level="error", message="Job failed", data={"error": str(exc)}))
            session.add(Notification(user_id=job.owner_id, kind="failure", title="Job failed", message=f"{job.name} failed after retries."))
            session.commit()
            logger.error("job_failed", job_id=job.id, error=str(exc))
            raise
