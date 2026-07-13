from datetime import UTC, datetime
import socket

import psutil
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.database.session import Base
from app.models.entities import Job, JobStatus, QueueStats, ScheduledJob, WorkerStatus
from app.queue.celery_app import celery_app
from app.tasks.jobs import process_job


def _session() -> Session:
    engine = create_engine(get_settings().sync_database_url, pool_pre_ping=True)
    Base.metadata.create_all(bind=engine)
    return Session(engine)


@celery_app.task(name="app.tasks.beat.dispatch_scheduled_jobs")
def dispatch_scheduled_jobs() -> int:
    with _session() as session:
        due = session.execute(select(ScheduledJob).where(ScheduledJob.dispatched.is_(False), ScheduledJob.run_at <= datetime.now(UTC))).scalars().all()
        for scheduled in due:
            job = session.get(Job, scheduled.job_id)
            if job and job.status == JobStatus.pending:
                job.status = JobStatus.queued
                process_job.delay(job.id)
            scheduled.dispatched = True
        session.commit()
        return len(due)


@celery_app.task(name="app.tasks.beat.capture_worker_health")
def capture_worker_health() -> dict:
    host = socket.gethostname()
    with _session() as session:
        worker = session.get(WorkerStatus, host) or WorkerStatus(id=host, hostname=host)
        worker.status = "online"
        worker.cpu_usage = int(psutil.cpu_percent(interval=0.1))
        worker.memory_usage = int(psutil.virtual_memory().percent)
        worker.heartbeat_at = datetime.now(UTC)
        session.merge(worker)
        queued = session.execute(select(Job).where(Job.status.in_([JobStatus.pending, JobStatus.queued, JobStatus.retrying]))).scalars().all()
        running = session.execute(select(Job).where(Job.status == JobStatus.running)).scalars().all()
        failed = session.execute(select(Job).where(Job.status == JobStatus.failed)).scalars().all()
        session.add(QueueStats(queue_name="default", length=len(queued), processing=len(running), failed=len(failed)))
        session.commit()
        return {"hostname": host, "queued": len(queued), "running": len(running)}
