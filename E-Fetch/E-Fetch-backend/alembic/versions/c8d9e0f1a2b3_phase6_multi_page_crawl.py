"""phase6 multi-page crawl

Revision ID: c8d9e0f1a2b3
Revises: b7e8f9a0c1d2
Create Date: 2026-11-09 12:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "c8d9e0f1a2b3"
down_revision: Union[str, Sequence[str], None] = "b7e8f9a0c1d2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("chatbots", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column("pages_crawled", sa.Integer(), server_default="0", nullable=False)
        )
        batch_op.add_column(
            sa.Column("crawl_max_pages", sa.Integer(), nullable=True)
        )
        batch_op.add_column(
            sa.Column("crawl_max_depth", sa.Integer(), nullable=True)
        )
        batch_op.add_column(
            sa.Column("crawl_mode", sa.String(length=32), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                "sync_enabled",
                sa.Boolean(),
                server_default=sa.false(),
                nullable=False,
            )
        )
        batch_op.add_column(
            sa.Column("last_sync_scheduled_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("ingest_progress_pages", sa.Integer(), nullable=True)
        )

    op.create_table(
        "crawled_pages",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("chatbot_id", sa.String(length=36), nullable=False),
        sa.Column("canonical_url", sa.String(length=2048), nullable=False),
        sa.Column("final_url", sa.String(length=2048), nullable=False),
        sa.Column("content_hash", sa.String(length=64), nullable=False),
        sa.Column("chunk_count", sa.Integer(), server_default="0", nullable=False),
        sa.Column("last_crawled_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["chatbot_id"], ["chatbots.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("chatbot_id", "canonical_url", name="uq_crawled_pages_bot_url"),
    )
    op.create_index(
        op.f("ix_crawled_pages_chatbot_id"), "crawled_pages", ["chatbot_id"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_crawled_pages_chatbot_id"), table_name="crawled_pages")
    op.drop_table("crawled_pages")
    with op.batch_alter_table("chatbots", schema=None) as batch_op:
        batch_op.drop_column("ingest_progress_pages")
        batch_op.drop_column("last_sync_scheduled_at")
        batch_op.drop_column("sync_enabled")
        batch_op.drop_column("crawl_mode")
        batch_op.drop_column("crawl_max_depth")
        batch_op.drop_column("crawl_max_pages")
        batch_op.drop_column("pages_crawled")
