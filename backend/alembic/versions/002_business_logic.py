"""Business logic tables: unmatched_services, price_subscriptions, price_notifications.
Also adds pg_trgm extension and FTS index on normalized_services.

Revision ID: 002
Revises: 001
Create Date: 2026-06-26
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "002"
down_revision: Union[str, None] = "001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── pg_trgm extension for trigram search ─────────────────────────────────
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")

    # ── Functional GIN index for full-text search on normalized_services ─────
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS ix_nsvc_fts
        ON normalized_services
        USING gin(
            to_tsvector('russian',
                coalesce(standard_name,'') || ' ' || coalesce(synonyms,'')
            )
        )
        """
    )
    # Trigram index on standard_name for ILIKE / similarity
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS ix_nsvc_trgm
        ON normalized_services
        USING gin(standard_name gin_trgm_ops)
        """
    )

    # ── unmatched_services ────────────────────────────────────────────────────
    op.create_table(
        "unmatched_services",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("raw_name", sa.String(512), nullable=False),
        sa.Column(
            "clinic_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("clinics.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "suggested_match_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("normalized_services.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("suggested_confidence", sa.Float, nullable=True),
        sa.Column(
            "status",
            sa.Enum(
                "pending", "confirmed", "rejected", "new_service",
                name="unmatched_status",
            ),
            nullable=False,
            server_default="pending",
        ),
        sa.Column("reviewed_by", sa.String(256), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("context", postgresql.JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_unmatched_services"),
    )
    op.create_index("ix_unmatched_status", "unmatched_services", ["status"])
    op.create_index("ix_unmatched_clinic_id", "unmatched_services", ["clinic_id"])
    op.create_index("ix_unmatched_raw_name", "unmatched_services", ["raw_name"])

    # ── price_subscriptions ───────────────────────────────────────────────────
    op.create_table(
        "price_subscriptions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_email", sa.String(256), nullable=False),
        sa.Column(
            "normalized_service_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("normalized_services.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "clinic_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("clinics.id", ondelete="CASCADE"),
            nullable=True,
        ),
        sa.Column("target_price", sa.Numeric(12, 2), nullable=True),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_price_subscriptions"),
        sa.UniqueConstraint(
            "user_email", "normalized_service_id", "clinic_id",
            name="uq_subscription_user_svc_clinic",
        ),
    )
    op.create_index("ix_sub_normalized_service_id", "price_subscriptions", ["normalized_service_id"])
    op.create_index("ix_sub_clinic_id", "price_subscriptions", ["clinic_id"])
    op.create_index("ix_sub_user_email", "price_subscriptions", ["user_email"])

    # ── price_notifications ───────────────────────────────────────────────────
    op.create_table(
        "price_notifications",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "subscription_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("price_subscriptions.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "clinic_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("clinics.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("old_price", sa.Numeric(12, 2), nullable=False),
        sa.Column("new_price", sa.Numeric(12, 2), nullable=False),
        sa.Column("change_pct", sa.Float, nullable=False),
        sa.Column("is_read", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_price_notifications"),
    )
    op.create_index("ix_notif_subscription_id", "price_notifications", ["subscription_id"])
    op.create_index("ix_notif_is_read", "price_notifications", ["is_read"])
    op.create_index("ix_notif_created_at", "price_notifications", ["created_at"])


def downgrade() -> None:
    op.drop_table("price_notifications")
    op.drop_table("price_subscriptions")
    op.drop_table("unmatched_services")
    op.execute("DROP INDEX IF EXISTS ix_nsvc_trgm")
    op.execute("DROP INDEX IF EXISTS ix_nsvc_fts")
    op.execute("DROP TYPE IF EXISTS unmatched_status")
