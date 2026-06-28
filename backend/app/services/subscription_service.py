"""Price subscription and notification service."""
from __future__ import annotations

import logging
from decimal import Decimal
from typing import Optional
from uuid import UUID

from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.price_subscription import PriceNotification, PriceSubscription
from app.services.email_service import send_price_change_email

logger = logging.getLogger(__name__)


class SubscriptionService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ── CRUD ──────────────────────────────────────────────────────────────────

    async def subscribe(
        self,
        user_email: str,
        normalized_service_id: UUID,
        clinic_id: Optional[UUID] = None,
        target_price: Optional[Decimal] = None,
    ) -> PriceSubscription:
        """Create or re-activate a subscription. Returns the subscription."""
        stmt = select(PriceSubscription).where(
            and_(
                PriceSubscription.user_email == user_email,
                PriceSubscription.normalized_service_id == normalized_service_id,
                PriceSubscription.clinic_id == clinic_id,
            )
        )
        existing = (await self.session.execute(stmt)).scalar_one_or_none()

        if existing:
            existing.is_active = True
            if target_price is not None:
                existing.target_price = target_price
            await self.session.flush()
            return existing

        sub = PriceSubscription(
            user_email=user_email,
            normalized_service_id=normalized_service_id,
            clinic_id=clinic_id,
            target_price=target_price,
            is_active=True,
        )
        self.session.add(sub)
        await self.session.flush()
        logger.info("New subscription: user=%s svc=%s", user_email, normalized_service_id)
        return sub

    async def unsubscribe(self, subscription_id: UUID, user_email: str) -> bool:
        """Deactivate a subscription. Returns True if found and deactivated."""
        stmt = select(PriceSubscription).where(
            and_(
                PriceSubscription.id == subscription_id,
                PriceSubscription.user_email == user_email,
            )
        )
        sub = (await self.session.execute(stmt)).scalar_one_or_none()
        if sub is None:
            return False
        sub.is_active = False
        await self.session.flush()
        return True

    async def list_subscriptions(
        self, user_email: str, active_only: bool = True
    ) -> list[PriceSubscription]:
        stmt = select(PriceSubscription).where(
            PriceSubscription.user_email == user_email
        )
        if active_only:
            stmt = stmt.where(PriceSubscription.is_active.is_(True))
        stmt = stmt.order_by(PriceSubscription.created_at.desc())
        return list((await self.session.execute(stmt)).scalars().all())

    async def list_notifications(
        self,
        user_email: str,
        unread_only: bool = False,
        limit: int = 50,
    ) -> list[PriceNotification]:
        stmt = (
            select(PriceNotification)
            .join(PriceSubscription)
            .where(PriceSubscription.user_email == user_email)
        )
        if unread_only:
            stmt = stmt.where(PriceNotification.is_read.is_(False))
        stmt = stmt.order_by(PriceNotification.created_at.desc()).limit(limit)
        return list((await self.session.execute(stmt)).scalars().all())

    async def mark_read(self, notification_id: UUID, user_email: str) -> bool:
        stmt = (
            select(PriceNotification)
            .join(PriceSubscription)
            .where(
                PriceNotification.id == notification_id,
                PriceSubscription.user_email == user_email,
            )
        )
        notif = (await self.session.execute(stmt)).scalar_one_or_none()
        if notif is None:
            return False
        notif.is_read = True
        await self.session.flush()
        return True

    # ── Price change event ─────────────────────────────────────────────────────

    async def on_price_changed(
        self,
        normalized_service_id: UUID,
        clinic_id: UUID,
        old_price: Decimal,
        new_price: Decimal,
        service_name: str = "",
        clinic_name: str = "",
    ) -> list[PriceNotification]:
        """Called whenever a price record changes. Creates notifications for
        matching active subscriptions.

        Returns the list of created PriceNotification records.
        """
        if old_price == new_price:
            return []

        change_pct = float((new_price - old_price) / old_price * 100)

        # Find all matching active subscriptions
        stmt = select(PriceSubscription).where(
            and_(
                PriceSubscription.normalized_service_id == normalized_service_id,
                PriceSubscription.is_active.is_(True),
                # Match subscriptions for any clinic OR this specific clinic
                (
                    PriceSubscription.clinic_id.is_(None)
                    | (PriceSubscription.clinic_id == clinic_id)
                ),
            )
        )
        subs = list((await self.session.execute(stmt)).scalars().all())

        notifications: list[PriceNotification] = []
        for sub in subs:
            # Honour target_price — only notify if we hit the target
            if sub.target_price is not None and new_price > sub.target_price:
                continue

            notif = PriceNotification(
                subscription_id=sub.id,
                clinic_id=clinic_id,
                old_price=old_price,
                new_price=new_price,
                change_pct=round(change_pct, 2),
                is_read=False,
            )
            self.session.add(notif)
            notifications.append(notif)

        if notifications:
            await self.session.flush()
            logger.info(
                "Created %d notifications for svc=%s clinic=%s (%.1f%%)",
                len(notifications), normalized_service_id, clinic_id, change_pct,
            )
            # Send emails asynchronously (non-blocking log on failure)
            for notif in notifications:
                sub = next((s for s in subs if s.id == notif.subscription_id), None)
                if sub:
                    send_price_change_email(
                        to_email=sub.user_email,
                        service_name=service_name or str(normalized_service_id),
                        clinic_name=clinic_name or str(clinic_id),
                        old_price=old_price,
                        new_price=new_price,
                        service_id=str(normalized_service_id),
                    )
        return notifications
