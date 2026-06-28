"""Add geo/booking fields to clinics: working_hours, lat, lon, online_booking.

Revision ID: 003
Revises: 002
Create Date: 2026-06-27
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "003"
down_revision: Union[str, None] = "002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("clinics", sa.Column("working_hours", sa.String(length=512), nullable=True))
    op.add_column("clinics", sa.Column("lat", sa.Float(), nullable=True))
    op.add_column("clinics", sa.Column("lon", sa.Float(), nullable=True))
    op.add_column(
        "clinics",
        sa.Column("online_booking", sa.Boolean(), server_default=sa.false(), nullable=False),
    )


def downgrade() -> None:
    op.drop_column("clinics", "online_booking")
    op.drop_column("clinics", "lon")
    op.drop_column("clinics", "lat")
    op.drop_column("clinics", "working_hours")
