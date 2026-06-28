"""Price subscription and notification API."""
from __future__ import annotations

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import DBSession
from app.schemas.subscription import NotificationOut, SubscribeIn, SubscriptionOut
from app.services.subscription_service import SubscriptionService

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])


def _get_service(session: DBSession) -> SubscriptionService:
    return SubscriptionService(session)


SvcDep = Annotated[SubscriptionService, Depends(_get_service)]


@router.post("", response_model=SubscriptionOut, status_code=201, summary="Подписаться на изменение цены")
async def subscribe(body: SubscribeIn, svc: SvcDep):
    """Создать или переактивировать подписку на изменение цены услуги."""
    sub = await svc.subscribe(
        user_email=body.user_email,
        normalized_service_id=body.normalized_service_id,
        clinic_id=body.clinic_id,
        target_price=body.target_price,
    )
    return sub


@router.delete("/{subscription_id}", summary="Отписаться")
async def unsubscribe(
    subscription_id: UUID,
    svc: SvcDep,
    user_email: str = Query(...),
):
    ok = await svc.unsubscribe(subscription_id, user_email)
    if not ok:
        raise HTTPException(404, "Subscription not found")
    return {"ok": True}


@router.get("", response_model=list[SubscriptionOut], summary="Мои подписки")
async def list_subscriptions(
    svc: SvcDep,
    user_email: str = Query(...),
    active_only: bool = Query(True),
):
    return await svc.list_subscriptions(user_email, active_only=active_only)


@router.get("/notifications", response_model=list[NotificationOut], summary="Уведомления")
async def list_notifications(
    svc: SvcDep,
    user_email: str = Query(...),
    unread_only: bool = Query(False),
    limit: int = Query(50, ge=1, le=200),
):
    return await svc.list_notifications(user_email, unread_only=unread_only, limit=limit)


@router.post(
    "/notifications/{notification_id}/read",
    summary="Отметить уведомление прочитанным",
)
async def mark_read(
    notification_id: UUID,
    svc: SvcDep,
    user_email: str = Query(...),
):
    ok = await svc.mark_read(notification_id, user_email)
    if not ok:
        raise HTTPException(404, "Notification not found")
    return {"ok": True}
