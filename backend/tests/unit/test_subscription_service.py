"""Unit tests for SubscriptionService."""
from __future__ import annotations

import uuid
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock

import pytest

from tests.conftest import make_subscription


@pytest.fixture
def session():
    s = AsyncMock()
    s.execute = AsyncMock()
    s.add = MagicMock()
    s.flush = AsyncMock()
    return s


def _scalars_result(objs):
    res = MagicMock()
    res.scalars.return_value.all.return_value = objs
    return res


def _scalar_one_or_none(obj):
    res = MagicMock()
    res.scalar_one_or_none.return_value = obj
    return res


class TestSubscriptionService:

    @pytest.mark.asyncio
    async def test_subscribe_creates_new(self, session):
        from app.services.subscription_service import SubscriptionService

        session.execute.return_value = _scalar_one_or_none(None)

        svc = SubscriptionService(session)
        nsvc_id = uuid.uuid4()
        result = await svc.subscribe("user@test.kz", nsvc_id)

        session.add.assert_called_once()
        session.flush.assert_called()

    @pytest.mark.asyncio
    async def test_subscribe_reactivates_existing(self, session):
        from app.services.subscription_service import SubscriptionService

        existing = make_subscription("user@test.kz", uuid.uuid4(), is_active=False)
        session.execute.return_value = _scalar_one_or_none(existing)

        svc = SubscriptionService(session)
        result = await svc.subscribe("user@test.kz", existing.normalized_service_id)

        assert existing.is_active is True
        session.add.assert_not_called()

    @pytest.mark.asyncio
    async def test_unsubscribe_deactivates(self, session):
        from app.services.subscription_service import SubscriptionService

        sub = make_subscription("user@test.kz", uuid.uuid4(), is_active=True)
        session.execute.return_value = _scalar_one_or_none(sub)

        svc = SubscriptionService(session)
        ok = await svc.unsubscribe(sub.id, "user@test.kz")

        assert ok is True
        assert sub.is_active is False

    @pytest.mark.asyncio
    async def test_unsubscribe_not_found_returns_false(self, session):
        from app.services.subscription_service import SubscriptionService

        session.execute.return_value = _scalar_one_or_none(None)

        svc = SubscriptionService(session)
        ok = await svc.unsubscribe(uuid.uuid4(), "ghost@test.kz")
        assert ok is False

    @pytest.mark.asyncio
    async def test_on_price_changed_creates_notifications(self, session):
        from app.services.subscription_service import SubscriptionService

        nsvc_id = uuid.uuid4()
        clinic_id = uuid.uuid4()
        sub1 = make_subscription("a@test.kz", nsvc_id)
        sub2 = make_subscription("b@test.kz", nsvc_id, clinic_id=clinic_id)
        session.execute.return_value = _scalars_result([sub1, sub2])

        svc = SubscriptionService(session)
        notifications = await svc.on_price_changed(
            normalized_service_id=nsvc_id,
            clinic_id=clinic_id,
            old_price=Decimal("2000"),
            new_price=Decimal("1500"),
        )

        assert len(notifications) == 2
        assert session.add.call_count == 2
        for n in notifications:
            assert n.old_price == Decimal("2000")
            assert n.new_price == Decimal("1500")

    @pytest.mark.asyncio
    async def test_on_price_changed_same_price_returns_empty(self, session):
        from app.services.subscription_service import SubscriptionService

        svc = SubscriptionService(session)
        result = await svc.on_price_changed(
            normalized_service_id=uuid.uuid4(),
            clinic_id=uuid.uuid4(),
            old_price=Decimal("1000"),
            new_price=Decimal("1000"),
        )
        assert result == []
        session.execute.assert_not_called()

    @pytest.mark.asyncio
    async def test_on_price_changed_respects_target_price(self, session):
        from app.services.subscription_service import SubscriptionService

        nsvc_id = uuid.uuid4()
        # Subscription wants price <= 1000 but new price is 1200
        sub = make_subscription("a@test.kz", nsvc_id, target_price=1000.0)
        session.execute.return_value = _scalars_result([sub])

        svc = SubscriptionService(session)
        notifications = await svc.on_price_changed(
            normalized_service_id=nsvc_id,
            clinic_id=uuid.uuid4(),
            old_price=Decimal("1500"),
            new_price=Decimal("1200"),  # above target
        )
        assert len(notifications) == 0

    @pytest.mark.asyncio
    async def test_on_price_changed_triggers_when_target_met(self, session):
        from app.services.subscription_service import SubscriptionService

        nsvc_id = uuid.uuid4()
        sub = make_subscription("a@test.kz", nsvc_id, target_price=1500.0)
        session.execute.return_value = _scalars_result([sub])

        svc = SubscriptionService(session)
        notifications = await svc.on_price_changed(
            normalized_service_id=nsvc_id,
            clinic_id=uuid.uuid4(),
            old_price=Decimal("2000"),
            new_price=Decimal("1400"),  # below target ✓
        )
        assert len(notifications) == 1

    @pytest.mark.asyncio
    async def test_mark_read_sets_flag(self, session):
        from app.services.subscription_service import SubscriptionService

        notif = MagicMock()
        notif.id = uuid.uuid4()
        notif.is_read = False
        session.execute.return_value = _scalar_one_or_none(notif)

        svc = SubscriptionService(session)
        ok = await svc.mark_read(notif.id, "user@test.kz")

        assert ok is True
        assert notif.is_read is True
