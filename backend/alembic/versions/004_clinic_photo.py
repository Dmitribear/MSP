"""Add photo_url to clinics.

Revision ID: 004
Revises: 003
Create Date: 2026-06-28
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "004"
down_revision: Union[str, None] = "003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("clinics", sa.Column("photo_url", sa.String(length=1024), nullable=True))


def downgrade() -> None:
    op.drop_column("clinics", "photo_url")
