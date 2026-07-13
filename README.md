# Distributed Job Queue & Task Processing Platform

An enterprise-grade FastAPI, Celery, Redis, PostgreSQL, and React platform for creating, scheduling, retrying, monitoring, and operating distributed background jobs.

## Architecture Diagram

```mermaid
flowchart LR
  User["React TypeScript Console"] --> NGINX["NGINX Reverse Proxy"]
  NGINX --> API["FastAPI REST + WebSockets"]
  API --> PG["PostgreSQL"]
  API --> Redis["Redis Cache/Broker/Events"]
  API --> Celery["Celery Task Dispatch"]
  Redis --> Worker["Celery Workers"]
  Worker --> PG
  Beat["Celery Beat"] --> Redis
  Beat --> PG
  Flower["Flower Monitoring"] --> Redis
```

## Folder Structure

```text
backend/app/api          REST routers
backend/app/core         settings, logging, security
backend/app/database     SQLAlchemy session and base
backend/app/models       domain entities
backend/app/repositories persistence boundaries
backend/app/services     business use cases
backend/app/tasks        Celery jobs and beat tasks
backend/app/queue        Celery app configuration
backend/app/websocket    realtime event streams
frontend/src             React console, Redux, charts, 3D view
nginx                    reverse proxy configuration
```

## Queue Flow

1. A user creates a job through `/api/v1/jobs`.
2. The service stores the job and logs an audit-style lifecycle entry.
3. Immediate jobs are dispatched to Celery; scheduled jobs are registered for Celery Beat.
4. Workers mark jobs running, execute the typed payload, write structured logs, and publish status.
5. Failures use exponential backoff until `max_retries`; exhausted jobs become failed and observable.

## Worker Flow

Celery workers process jobs independently with late acknowledgements and Redis-backed results. Beat captures worker health, CPU, memory, queue length, running jobs, and failed jobs for realtime dashboard charts.

## Installation

```bash
cp .env.example .env
docker compose up --build
```

Open:

- App: http://localhost:8080
- API docs: http://localhost:8000/docs
- Flower: http://localhost:5555

Default admin:

- Email: `admin@queueplatform.dev`
- Password: `Admin12345!`

## Environment Variables

See `.env.example` for database, Redis, Celery, JWT, and bootstrap admin settings. Replace `SECRET_KEY` and the default admin password before real deployment.

## API Surface

- Authentication: register, login, refresh token, profile
- Jobs: create, edit, delete, cancel, retry, pause, resume, clone, view, logs
- Monitoring: dashboard stats, analytics, queue stats, workers, health
- Notifications: user notifications
- Realtime: `/ws/events`

## Screenshots Placeholder

Add production screenshots for the login hero, operations dashboard, live queue, worker health, analytics, and Flower once deployed.

## Quality Notes

The backend follows clean architecture boundaries with repositories, services, dependency injection, Pydantic schemas, SQLAlchemy 2.0 models, Celery worker isolation, structured JSON logging, JWT refresh flow, role checks, and Dockerized deployment.

## Future Improvements

- Add OpenTelemetry traces and Prometheus scrape endpoint dashboards.
- Add explicit dead-letter replay policies per tenant.
- Add multi-organization tenancy and billing metering.
- Add migration revision generation in CI.
- Add per-queue autoscaling with Kubernetes HPA.
