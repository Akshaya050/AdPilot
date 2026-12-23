
from datetime import date, datetime

from sqlalchemy import (
    Date,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    campaign_name: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    platform: Mapped[str] = mapped_column(
        String(50), default="Google Ads", nullable=False
    )

    objective: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )

    budget: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30), default="Draft", nullable=False
    )

    start_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    end_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    daily_metrics: Mapped[list["DailyCampaignMetric"]] = relationship(
        back_populates="campaign",
        cascade="all, delete-orphan"
    )


class DailyCampaignMetric(Base):
    __tablename__ = "daily_campaign_metrics"

    __table_args__ = (
        UniqueConstraint(
            "campaign_id",
            "metric_date",
            name="uq_campaign_metric_date"
        ),
        Index("ix_metric_date", "metric_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    campaign_id: Mapped[int] = mapped_column(
        ForeignKey("campaigns.id", ondelete="CASCADE"),
        nullable=False
    )

    metric_date: Mapped[date] = mapped_column(
        Date, nullable=False
    )

    impressions: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    clicks: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    conversions: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    spend: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )

    revenue: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )

    campaign: Mapped["Campaign"] = relationship(
        back_populates="daily_metrics"
    )
