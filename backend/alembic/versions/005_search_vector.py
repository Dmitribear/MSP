"""Materialize a tsvector column on normalized_services for fast FTS.

The previous search computed to_tsvector() on the fly for every row (~5-11s).
A STORED generated column + GIN index makes the FTS match index-backed.

Revision ID: 005
Revises: 004
Create Date: 2026-06-28
"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op

revision: str = "005"
down_revision: Union[str, None] = "004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Generated STORED tsvector over name + synonyms (russian + simple configs
    # combined via setweight so both stems and raw tokens are searchable).
    op.execute(
        """
        ALTER TABLE normalized_services
        ADD COLUMN IF NOT EXISTS search_vector tsvector
        GENERATED ALWAYS AS (
            to_tsvector('russian', coalesce(standard_name, '') || ' ' || coalesce(synonyms, ''))
            || to_tsvector('simple', coalesce(standard_name, '') || ' ' || coalesce(synonyms, ''))
        ) STORED
        """
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_nsvc_search_vector "
        "ON normalized_services USING gin (search_vector)"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_nsvc_search_vector")
    op.execute("ALTER TABLE normalized_services DROP COLUMN IF EXISTS search_vector")
