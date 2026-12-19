"""add JWT revoked token table

Revision ID: 7d213cf7d537
Revises: b561cf657e6b
Create Date: 2026-12-15
"""

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision = '7d213cf7d537'
down_revision = 'b561cf657e6b'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'revoked_token',
        sa.Column(
            'token_id',
            sa.BigInteger(),
            autoincrement=True,
            nullable=False
        ),
        sa.Column(
            'jti',
            sa.String(length=36),
            nullable=False
        ),
        sa.Column(
            'user_id',
            sa.BigInteger(),
            nullable=False
        ),
        sa.Column(
            'revoked_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False
        ),
        sa.Column(
            'expires_at',
            sa.DateTime(timezone=True),
            nullable=False
        ),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['mwrs.app_user.user_id']
        ),
        sa.PrimaryKeyConstraint('token_id'),
        sa.UniqueConstraint('jti'),
        schema='mwrs'
    )


def downgrade():
    op.drop_table('revoked_token', schema='mwrs')