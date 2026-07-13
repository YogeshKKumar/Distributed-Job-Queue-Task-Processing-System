from celery import Celery

from app.core.config import get_settings

settings = get_settings()
celery_app = Celery(
    "distributed_queue",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
    include=["app.tasks.jobs", "app.tasks.beat"],
)
celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    worker_prefetch_multiplier=1,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    beat_schedule={
        "dispatch-scheduled-jobs-every-30s": {
            "task": "app.tasks.beat.dispatch_scheduled_jobs",
            "schedule": 30.0,
        },
        "capture-worker-heartbeat-every-15s": {
            "task": "app.tasks.beat.capture_worker_health",
            "schedule": 15.0,
        },
    },
)
