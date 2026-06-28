"""Initial schema — all tables for MedServicePrice.kz

Revision ID: 001
Revises:
Create Date: 2026-06-26
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── clinics ───────────────────────────────────────────────────────────────
    op.create_table(
        "clinics",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(256), nullable=False),
        sa.Column("slug", sa.String(128), nullable=False),
        sa.Column("city", sa.String(128), nullable=True),
        sa.Column("address", sa.Text, nullable=True),
        sa.Column("phone", sa.String(64), nullable=True),
        sa.Column("website", sa.String(512), nullable=True),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_clinics"),
        sa.UniqueConstraint("slug", name="uq_clinics_slug"),
    )
    op.create_index("ix_clinics_city", "clinics", ["city"])
    op.create_index("ix_clinics_slug", "clinics", ["slug"])
    op.create_index("ix_clinics_is_active", "clinics", ["is_active"])
    op.create_index("ix_clinics_id", "clinics", ["id"])

    # ── normalized_services ────────────────────────────────────────────────────
    op.create_table(
        "normalized_services",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("standard_name", sa.String(512), nullable=False),
        sa.Column("category", sa.String(256), nullable=False, server_default="Прочее"),
        sa.Column("subcategory", sa.String(256), nullable=True),
        sa.Column("description", sa.Text, nullable=True),
        sa.Column("synonyms", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_normalized_services"),
        sa.UniqueConstraint("standard_name", name="uq_normalized_services_standard_name"),
    )
    op.create_index("ix_nsvc_standard_name", "normalized_services", ["standard_name"])
    op.create_index("ix_nsvc_category", "normalized_services", ["category"])
    op.create_index("ix_normalized_services_id", "normalized_services", ["id"])

    # ── services ──────────────────────────────────────────────────────────────
    op.create_table(
        "services",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("raw_name", sa.String(512), nullable=False),
        sa.Column("normalized_service_id", sa.String(36), nullable=True),
        sa.Column("match_confidence", sa.Float, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_services"),
        sa.UniqueConstraint("raw_name", name="uq_services_raw_name"),
    )
    op.create_index("ix_services_raw_name", "services", ["raw_name"])
    op.create_index("ix_services_id", "services", ["id"])

    # ── parser_sources ────────────────────────────────────────────────────────
    op.create_table(
        "parser_sources",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("clinic_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(256), nullable=False),
        sa.Column("parser_class", sa.String(128), nullable=False),
        sa.Column("url", sa.String(1024), nullable=True),
        sa.Column("schedule", sa.String(64), nullable=True),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("last_run_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_success_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("extra_config", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["clinic_id"], ["clinics.id"], name="fk_parser_sources_clinic_id_clinics", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_parser_sources"),
    )
    op.create_index("ix_ps_clinic_id", "parser_sources", ["clinic_id"])
    op.create_index("ix_ps_is_active", "parser_sources", ["is_active"])
    op.create_index("ix_ps_parser_class", "parser_sources", ["parser_class"])
    op.create_index("ix_parser_sources_id", "parser_sources", ["id"])

    # ── parser_logs ───────────────────────────────────────────────────────────
    op.create_table(
        "parser_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("source_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("finished_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("status", sa.String(32), nullable=False, server_default="running"),
        sa.Column("rows_fetched", sa.Integer, nullable=False, server_default="0"),
        sa.Column("rows_inserted", sa.Integer, nullable=False, server_default="0"),
        sa.Column("rows_updated", sa.Integer, nullable=False, server_default="0"),
        sa.Column("error_message", sa.Text, nullable=True),
        sa.Column("triggered_by", sa.String(64), nullable=False, server_default="scheduler"),
        sa.ForeignKeyConstraint(["source_id"], ["parser_sources.id"], name="fk_parser_logs_source_id_parser_sources", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_parser_logs"),
    )
    op.create_index("ix_pl_source_id", "parser_logs", ["source_id"])
    op.create_index("ix_pl_started_at", "parser_logs", ["started_at"])
    op.create_index("ix_pl_status", "parser_logs", ["status"])
    op.create_index("ix_parser_logs_id", "parser_logs", ["id"])

    # ── raw_data ──────────────────────────────────────────────────────────────
    op.create_table(
        "raw_data",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("source_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("log_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("content_type", sa.String(128), nullable=False),
        sa.Column("payload", sa.Text, nullable=False),
        sa.Column("fetched_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("url", sa.String(1024), nullable=True),
        sa.ForeignKeyConstraint(["source_id"], ["parser_sources.id"], name="fk_raw_data_source_id_parser_sources", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["log_id"], ["parser_logs.id"], name="fk_raw_data_log_id_parser_logs", ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id", name="pk_raw_data"),
    )
    op.create_index("ix_rd_source_id", "raw_data", ["source_id"])
    op.create_index("ix_rd_log_id", "raw_data", ["log_id"])
    op.create_index("ix_rd_fetched_at", "raw_data", ["fetched_at"])
    op.create_index("ix_raw_data_id", "raw_data", ["id"])

    # ── price_records ─────────────────────────────────────────────────────────
    op.create_table(
        "price_records",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("clinic_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("service_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("normalized_service_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("price", sa.Numeric(12, 2), nullable=False),
        sa.Column("currency", sa.String(8), nullable=False, server_default="KZT"),
        sa.Column("valid_from", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("valid_to", sa.DateTime(timezone=True), nullable=True),
        sa.Column("source_url", sa.String(1024), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["clinic_id"], ["clinics.id"], name="fk_price_records_clinic_id_clinics", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["service_id"], ["services.id"], name="fk_price_records_service_id_services", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["normalized_service_id"], ["normalized_services.id"], name="fk_price_records_normalized_service_id_normalized_services", ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id", name="pk_price_records"),
    )
    op.create_index("ix_pr_clinic_id", "price_records", ["clinic_id"])
    op.create_index("ix_pr_service_id", "price_records", ["service_id"])
    op.create_index("ix_pr_normalized_service_id", "price_records", ["normalized_service_id"])
    op.create_index("ix_pr_valid_from", "price_records", ["valid_from"])
    op.create_index("ix_pr_clinic_norm_svc", "price_records", ["clinic_id", "normalized_service_id"])
    op.create_index("ix_price_records_id", "price_records", ["id"])

    # ── price_history ─────────────────────────────────────────────────────────
    op.create_table(
        "price_history",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("clinic_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("normalized_service_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("price", sa.Numeric(12, 2), nullable=False),
        sa.Column("currency", sa.String(8), nullable=False, server_default="KZT"),
        sa.Column("observed_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("source_url", sa.String(1024), nullable=True),
        sa.ForeignKeyConstraint(["clinic_id"], ["clinics.id"], name="fk_price_history_clinic_id_clinics", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["normalized_service_id"], ["normalized_services.id"], name="fk_price_history_normalized_service_id_normalized_services", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_price_history"),
    )
    op.create_index("ix_ph_clinic_id", "price_history", ["clinic_id"])
    op.create_index("ix_ph_normalized_service_id", "price_history", ["normalized_service_id"])
    op.create_index("ix_ph_observed_at", "price_history", ["observed_at"])
    op.create_index("ix_ph_clinic_svc_time", "price_history", ["clinic_id", "normalized_service_id", "observed_at"])
    op.create_index("ix_price_history_id", "price_history", ["id"])


def downgrade() -> None:
    op.drop_table("price_history")
    op.drop_table("price_records")
    op.drop_table("raw_data")
    op.drop_table("parser_logs")
    op.drop_table("parser_sources")
    op.drop_table("services")
    op.drop_table("normalized_services")
    op.drop_table("clinics")
