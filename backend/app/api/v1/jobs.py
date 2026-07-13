from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_session
from app.dependencies.auth import current_user
from app.models.entities import RoleName, User
from app.repositories.jobs import JobRepository
from app.schemas.common import JobCreate, JobLogOut, JobOut, JobUpdate
from app.services.jobs import JobService

router = APIRouter(prefix="/jobs", tags=["Jobs"])


async def _get_job(job_id: str, user: User, session: AsyncSession):
    job = await JobRepository(session).get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if user.role.name != RoleName.admin and job.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    return job


@router.get("", response_model=list[JobOut])
async def list_jobs(limit: int = 100, offset: int = 0, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobRepository(session).list_for_user(user.id, user.role.name == RoleName.admin, limit, offset)


@router.post("", response_model=JobOut, status_code=201)
async def create_job(payload: JobCreate, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).create(payload, user)


@router.get("/{job_id}", response_model=JobOut)
async def get_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await _get_job(job_id, user, session)


@router.patch("/{job_id}", response_model=JobOut)
async def update_job(job_id: str, payload: JobUpdate, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).update(await _get_job(job_id, user, session), payload)


@router.delete("/{job_id}", status_code=204)
async def delete_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    repo = JobRepository(session)
    await repo.delete(await _get_job(job_id, user, session))
    await session.commit()


@router.post("/{job_id}/cancel", response_model=JobOut)
async def cancel_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).cancel(await _get_job(job_id, user, session))


@router.post("/{job_id}/retry", response_model=JobOut)
async def retry_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).retry(await _get_job(job_id, user, session))


@router.post("/{job_id}/pause", response_model=JobOut)
async def pause_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).pause(await _get_job(job_id, user, session))


@router.post("/{job_id}/resume", response_model=JobOut)
async def resume_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).resume(await _get_job(job_id, user, session))


@router.post("/{job_id}/clone", response_model=JobOut, status_code=201)
async def clone_job(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    return await JobService(session).clone(await _get_job(job_id, user, session), user)


@router.get("/{job_id}/logs", response_model=list[JobLogOut])
async def job_logs(job_id: str, user: User = Depends(current_user), session: AsyncSession = Depends(get_session)):
    await _get_job(job_id, user, session)
    return await JobRepository(session).logs(job_id)
