
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class CampaignCreate(BaseModel):
    campaign_name: str = Field(min_length=2, max_length=150)
    platform: str = Field(default="Google Ads", max_length=50)
    objective: str | None = None
    budget: float = Field(default=0.0, ge=0)
    status: str = Field(default="Draft")
    start_date: date | None = None
    end_date: date | None = None


class CampaignResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    campaign_name: str
    platform: str
    objective: str | None
    budget: float
    status: str
    start_date: date | None
    end_date: date | None
    created_at: datetime


class DailyMetricCreate(BaseModel):
    metric_date: date
    impressions: int = Field(default=0, ge=0)
    clicks: int = Field(default=0, ge=0)
    conversions: int = Field(default=0, ge=0)
    spend: float = Field(default=0.0, ge=0)
    revenue: float = Field(default=0.0, ge=0)


class DailyMetricResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    campaign_id: int
    metric_date: date
    impressions: int
    clicks: int
    conversions: int
    spend: float
    revenue: float


class CampaignAnalyticsResponse(BaseModel):
    campaign_id: int
    campaign_name: str
    total_impressions: int
    total_clicks: int
    total_conversions: int
    total_spend: float
    total_revenue: float
    ctr: float
    cpc: float
    cpa: float
    roas: float
    insights: list[str]
class CampaignUpdate(BaseModel):
    campaign_name: str | None = Field(
        default=None, min_length=2, max_length=150
    )
    platform: str | None = Field(default=None, max_length=50)
    objective: str | None = None
    budget: float | None = Field(default=None, ge=0)
    status: str | None = None
    start_date: date | None = None
    end_date: date | None = None