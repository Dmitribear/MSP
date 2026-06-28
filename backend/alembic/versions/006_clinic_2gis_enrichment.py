"""Add 2GIS enrichment fields to clinics.

Revision ID: 006
Revises: 005
Create Date: 2026-06-28
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "006"
down_revision: Union[str, None] = "005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("clinics", sa.Column("rating", sa.Float(), nullable=True))
    op.add_column("clinics", sa.Column("review_count", sa.Integer(), nullable=True))
    op.add_column("clinics", sa.Column("two_gis_id", sa.String(length=128), nullable=True))
    op.add_column("clinics", sa.Column("two_gis_url", sa.String(length=1024), nullable=True))
    op.create_index("ix_clinics_rating", "clinics", ["rating"])
    op.create_index("ix_clinics_two_gis_id", "clinics", ["two_gis_id"])


def downgrade() -> None:
    op.drop_index("ix_clinics_two_gis_id", table_name="clinics")
    op.drop_index("ix_clinics_rating", table_name="clinics")
    op.drop_column("clinics", "two_gis_url")
    op.drop_column("clinics", "two_gis_id")
    op.drop_column("clinics", "review_count")
    op.drop_column("clinics", "rating")
