"""Business logic for ingesting parsed rows into the database."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import List

from sqlalchemy import insert, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.price_record import PriceHistory, PriceRecord
from app.models.service import NormalizedService, Service
from app.normalization.normalizer import normalize
from app.parsers.base import RawRow
from app.repositories.clinic import ClinicRepository
from app.repositories.price import PriceHistoryRepository, PriceRecordRepository
from app.repositories.service import NormalizedServiceRepository, ServiceRepository
from app.schemas.parser import ExtractedRow, UploadResult, UploadSummary
from app.services.dedup_service import DeduplicationService
from app.services.subscription_service import SubscriptionService
from app.utils.logging import get_logger

logger = get_logger(__name__)

SUSPICIOUS_THRESHOLD = 0.15


class PriceIngestService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.clinic_repo = ClinicRepository(session)
        self.svc_repo = ServiceRepository(session)
        self.nsvc_repo = NormalizedServiceRepository(session)
        self.pr_repo = PriceRecordRepository(session)
        self.ph_repo = PriceHistoryRepository(session)
        self.dedup = DeduplicationService(session)
        self.subscriptions = SubscriptionService(session)

    async def ingest(
        self,
        clinic_slug: str,
        rows: List[RawRow],
        source_url: str | None = None,
        file_name: str = "",
        file_format: str = "csv",
    ) -> UploadResult:
        """Batched ingest.

        Instead of ~7 sequential DB round-trips per row (pathologically slow over
        a remote pooler), this preloads the three lookup tables once, resolves
        everything in memory, and performs a handful of bulk INSERT/UPDATE
        statements at the end.
        """
        clinic = await self.clinic_repo.get_by_slug(clinic_slug)
        if clinic is None:
            raise ValueError(f"Clinic {clinic_slug!r} not found")

        now = datetime.now(timezone.utc)
        currency_default = "KZT"

        # ── 1. Preload lookups (3 queries total) ──────────────────────────
        nsvc_by_name: dict[str, uuid.UUID] = {
            name: nid
            for nid, name in (
                await self.session.execute(
                    select(NormalizedService.id, NormalizedService.standard_name)
                )
            ).all()
        }
        svc_by_name: dict[str, tuple] = {
            raw: (sid, nsid, conf)
            for sid, raw, nsid, conf in (
                await self.session.execute(
                    select(
                        Service.id,
                        Service.raw_name,
                        Service.normalized_service_id,
                        Service.match_confidence,
                    )
                )
            ).all()
        }
        active_by_nsvc: dict[uuid.UUID, tuple] = {
            nsid: (rid, price)
            for rid, nsid, price in (
                await self.session.execute(
                    select(PriceRecord.id, PriceRecord.normalized_service_id, PriceRecord.price)
                    .where(PriceRecord.clinic_id == clinic.id, PriceRecord.valid_to.is_(None))
                )
            ).all()
        }

        # ── 2. In-memory processing ───────────────────────────────────────
        new_nsvcs: dict[str, dict] = {}
        new_svcs: dict[str, dict] = {}
        svc_updates: list[dict] = []
        expire_ids: list[uuid.UUID] = []
        new_prices: list[dict] = []
        new_history: list[dict] = []
        notifications: list[tuple] = []
        extracted: List[ExtractedRow] = []
        seen_nsvc: set[uuid.UUID] = set()  # price lists often repeat a service

        for raw in rows:
            if raw.price is None:
                continue
            match = normalize(raw.name)

            # resolve normalized service id (existing / queued-new / brand-new)
            nsvc_id = nsvc_by_name.get(match.standard)
            if nsvc_id is None:
                nsvc_id = uuid.uuid4()
                nsvc_by_name[match.standard] = nsvc_id
                new_nsvcs[match.standard] = {
                    "id": nsvc_id,
                    "standard_name": match.standard,
                    "category": match.category,
                }

            # resolve raw service row
            svc = svc_by_name.get(raw.name)
            if svc is None:
                svc_id = uuid.uuid4()
                mapped_nsvc = nsvc_id if match.matched else None
                mapped_conf = match.confidence if match.matched else None
                svc_by_name[raw.name] = (svc_id, mapped_nsvc, mapped_conf)
                new_svcs[raw.name] = {
                    "id": svc_id,
                    "raw_name": raw.name,
                    "normalized_service_id": mapped_nsvc,
                    "match_confidence": mapped_conf,
                }
            else:
                svc_id = svc[0]
                if match.matched and svc[2] != match.confidence:
                    svc_updates.append({
                        "id": svc_id,
                        "normalized_service_id": nsvc_id,
                        "match_confidence": match.confidence,
                    })
                    svc_by_name[raw.name] = (svc_id, nsvc_id, match.confidence)

            new_price = Decimal(str(raw.price))

            # de-duplicate repeated services within the same file
            if nsvc_id in seen_nsvc:
                continue
            seen_nsvc.add(nsvc_id)

            active = active_by_nsvc.get(nsvc_id)
            old_price = active[1] if active else None
            old_price_float = float(old_price) if old_price is not None else None
            status, suspicious = _classify(old_price_float, float(new_price))

            if old_price is not None and old_price == new_price:
                # unchanged — keep the existing active record, record nothing new
                extracted.append(ExtractedRow(
                    raw_name=raw.name, standard_name=match.standard,
                    category=raw.category or match.category, price=float(new_price),
                    currency=raw.currency or currency_default, confidence=match.confidence,
                    status="same", old_price=old_price_float, suspicious=False,
                ))
                continue

            # new or changed price → expire old, insert new record + history
            if active is not None:
                expire_ids.append(active[0])
            new_prices.append({
                "id": uuid.uuid4(),
                "clinic_id": clinic.id, "service_id": svc_id,
                "normalized_service_id": nsvc_id, "price": new_price,
                "currency": raw.currency or currency_default,
                "source_url": source_url, "valid_from": now,
            })
            new_history.append({
                "id": uuid.uuid4(),
                "clinic_id": clinic.id, "normalized_service_id": nsvc_id,
                "price": new_price, "currency": raw.currency or currency_default,
                "source_url": source_url, "observed_at": now,
            })
            active_by_nsvc[nsvc_id] = (new_prices[-1]["id"], new_price)
            if old_price is not None and old_price != new_price:
                notifications.append((nsvc_id, old_price, new_price, match.standard))

            extracted.append(ExtractedRow(
                raw_name=raw.name, standard_name=match.standard,
                category=raw.category or match.category, price=float(new_price),
                currency=raw.currency or currency_default, confidence=match.confidence,
                status=status, old_price=old_price_float, suspicious=suspicious,
            ))

        # ── 3. Bulk writes (a few statements instead of ~7×N) ─────────────
        if new_nsvcs:
            await self.session.execute(insert(NormalizedService), list(new_nsvcs.values()))
        if new_svcs:
            await self.session.execute(insert(Service), list(new_svcs.values()))
        if svc_updates:
            await self.session.execute(update(Service), svc_updates)
        if expire_ids:
            await self.session.execute(
                update(PriceRecord).where(PriceRecord.id.in_(expire_ids)).values(valid_to=now)
            )
        if new_prices:
            await self.session.execute(insert(PriceRecord), new_prices)
        if new_history:
            await self.session.execute(insert(PriceHistory), new_history)

        # ── 4. Subscription notifications (only for actually-changed prices) ─
        for nsvc_id, old_p, new_p, sname in notifications:
            await self.subscriptions.on_price_changed(
                normalized_service_id=nsvc_id, clinic_id=clinic.id,
                old_price=old_p, new_price=new_p,
                service_name=sname, clinic_name=clinic.name,
            )

        return UploadResult(
            file_name=file_name,
            file_format=file_format,  # type: ignore[arg-type]
            clinic_slug=clinic_slug,
            summary=_summarize(extracted),
            rows=extracted,
        )


def _classify(old: float | None, new: float):
    if old is None:
        return "new", False
    if new > old:
        suspicious = (new - old) / old >= SUSPICIOUS_THRESHOLD
        return "increase", suspicious
    if new < old:
        return "decrease", False
    return "same", False


def _summarize(rows: List[ExtractedRow]) -> UploadSummary:
    def count(pred) -> int:
        return sum(1 for r in rows if pred(r))
    return UploadSummary(
        total_rows=len(rows),
        matched=count(lambda r: r.confidence >= 0.6 and r.status != "removed"),
        new_services=count(lambda r: r.status == "new"),
        increases=count(lambda r: r.status == "increase"),
        decreases=count(lambda r: r.status == "decrease"),
        removed=count(lambda r: r.status == "removed"),
        suspicious=count(lambda r: r.suspicious),
    )
