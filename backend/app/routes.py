from datetime import datetime, timedelta, timezone
from io import BytesIO
import math

import pandas as pd

from fastapi import UploadFile, File

from sqlalchemy import func, and_

from .analytics import calculate_campaign_kpis, generate_campaign_insight
from .schemas import CampaignAnalyticsResponse

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import SessionLocal
from .models import Campaign, DailyCampaignMetric
from .schemas import (
    CampaignCreate,
    CampaignUpdate,
    CampaignResponse,
    DailyMetricCreate,
    DailyMetricResponse,
)


router = APIRouter(prefix="/api/v1/campaigns", tags=["Campaigns"])

def get_reporting_date():
    # AdPilot reporting date is based on India Standard Time (UTC+5:30).
    ist = timezone(timedelta(hours=5, minutes=30))
    return datetime.now(ist).date()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- CAMPAIGN OPERATIONS ----------------

@router.post(
    "/",
    response_model=CampaignResponse,
    status_code=status.HTTP_201_CREATED
)
def create_campaign(
    campaign_data: CampaignCreate,
    db: Session = Depends(get_db)
):
    campaign = Campaign(**campaign_data.model_dump())

    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    return campaign


@router.get("/", response_model=list[CampaignResponse])
def get_campaigns(db: Session = Depends(get_db)):
    return db.query(Campaign).order_by(Campaign.id.desc()).all()

@router.put("/{campaign_id}", response_model=CampaignResponse)
def update_campaign(
    campaign_id: int,
    campaign_data: CampaignUpdate,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    update_data = campaign_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update fields provided"
        )

    for field, value in update_data.items():
        setattr(campaign, field, value)

    db.commit()
    db.refresh(campaign)

    return campaign



@router.get("/analytics/overview")
def get_analytics_overview(db: Session = Depends(get_db)):
    reporting_date = get_reporting_date()

    rows = (
        db.query(
            Campaign.id,
            Campaign.campaign_name,
            Campaign.status,
            Campaign.budget,
            func.coalesce(func.sum(DailyCampaignMetric.impressions), 0).label("impressions"),
            func.coalesce(func.sum(DailyCampaignMetric.clicks), 0).label("clicks"),
            func.coalesce(func.sum(DailyCampaignMetric.conversions), 0).label("conversions"),
            func.coalesce(func.sum(DailyCampaignMetric.spend), 0).label("spend"),
            func.coalesce(func.sum(DailyCampaignMetric.revenue), 0).label("revenue"),
        )
        .outerjoin(
            DailyCampaignMetric,
            and_(
                Campaign.id == DailyCampaignMetric.campaign_id,
                DailyCampaignMetric.metric_date <= reporting_date
            )
        )
        .group_by(
            Campaign.id,
            Campaign.campaign_name,
            Campaign.status,
            Campaign.budget
        )
        .order_by(Campaign.id)
        .all()
    )

    campaigns = []

    for row in rows:
        ctr = (row.clicks / row.impressions * 100) if row.impressions else 0
        cpc = (row.spend / row.clicks) if row.clicks else 0
        cpa = (row.spend / row.conversions) if row.conversions else 0
        roas = (row.revenue / row.spend) if row.spend else 0

        campaigns.append({
            "campaign_id": row.id,
            "campaign_name": row.campaign_name,
            "status": row.status,
            "budget": row.budget,
            "impressions": int(row.impressions),
            "clicks": int(row.clicks),
            "conversions": int(row.conversions),
            "spend": round(row.spend, 2),
            "revenue": round(row.revenue, 2),
            "ctr": round(ctr, 2),
            "cpc": round(cpc, 2),
            "cpa": round(cpa, 2),
            "roas": round(roas, 2),
        })

    total_impressions = sum(c["impressions"] for c in campaigns)
    total_clicks = sum(c["clicks"] for c in campaigns)
    total_conversions = sum(c["conversions"] for c in campaigns)
    total_spend = sum(c["spend"] for c in campaigns)
    total_revenue = sum(c["revenue"] for c in campaigns)

    return {
        "total_campaigns": len(campaigns),
        "total_impressions": total_impressions,
        "total_clicks": total_clicks,
        "total_conversions": total_conversions,
        "total_spend": round(total_spend, 2),
        "total_revenue": round(total_revenue, 2),
        "overall_ctr": round(
            total_clicks / total_impressions * 100, 2
        ) if total_impressions else 0,
        "overall_cpc": round(
            total_spend / total_clicks, 2
        ) if total_clicks else 0,
        "overall_cpa": round(
            total_spend / total_conversions, 2
        ) if total_conversions else 0,
        "overall_roas": round(
            total_revenue / total_spend, 2
        ) if total_spend else 0,
        "campaigns": campaigns,
    }



@router.get("/{campaign_id}", response_model=CampaignResponse)
def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    return campaign


@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    db.delete(campaign)
    db.commit()

    return {
        "message": "Campaign deleted successfully",
        "campaign_id": campaign_id
    }


# ---------------- DAILY PERFORMANCE METRICS ----------------

@router.post(
    "/{campaign_id}/metrics",
    response_model=DailyMetricResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Campaign Metrics"]
)
def create_daily_metric(
    campaign_id: int,
    metric_data: DailyMetricCreate,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )
    
    if metric_data.metric_date > get_reporting_date():
        raise HTTPException(
            status_code=400,
            detail="Future-dated performance metrics cannot be submitted."
        )

    metric = DailyCampaignMetric(
        campaign_id=campaign_id,
        **metric_data.model_dump()
    )

    db.add(metric)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Metrics for this campaign and date already exist"
        )

    db.refresh(metric)
    return metric


@router.get(
    "/{campaign_id}/metrics",
    response_model=list[DailyMetricResponse],
    tags=["Campaign Metrics"]
)
def get_campaign_metrics(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    return (
        db.query(DailyCampaignMetric)
        .filter(
    DailyCampaignMetric.campaign_id == campaign_id,
    DailyCampaignMetric.metric_date <= get_reporting_date()
)
        .order_by(DailyCampaignMetric.metric_date)
        .all()
    )

# ---------------- CAMPAIGN ANALYTICS ----------------

@router.get(
    "/{campaign_id}/analytics",
    response_model=CampaignAnalyticsResponse,
    tags=["Campaign Analytics"]
)
def get_campaign_analytics(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    metrics = db.query(
        func.coalesce(func.sum(DailyCampaignMetric.impressions), 0),
        func.coalesce(func.sum(DailyCampaignMetric.clicks), 0),
        func.coalesce(func.sum(DailyCampaignMetric.conversions), 0),
        func.coalesce(func.sum(DailyCampaignMetric.spend), 0.0),
        func.coalesce(func.sum(DailyCampaignMetric.revenue), 0.0)
        ).filter(
        DailyCampaignMetric.campaign_id == campaign_id,
        DailyCampaignMetric.metric_date <= get_reporting_date()
    ).first()

    impressions, clicks, conversions, spend, revenue = metrics

    kpis = calculate_campaign_kpis(
        impressions=int(impressions),
        clicks=int(clicks),
        conversions=int(conversions),
        spend=float(spend),
        revenue=float(revenue)
    )

    insights = generate_campaign_insight(kpis)

    return {
        "campaign_id": campaign.id,
        "campaign_name": campaign.campaign_name,
        "total_impressions": int(impressions),
        "total_clicks": int(clicks),
        "total_conversions": int(conversions),
        "total_spend": round(float(spend), 2),
        "total_revenue": round(float(revenue), 2),
        "ctr": kpis["ctr"],
        "cpc": kpis["cpc"],
        "cpa": kpis["cpa"],
        "roas": kpis["roas"],
        "insights": insights
    }

# ---------------- CSV DATA IMPORT ----------------

@router.post(
    "/{campaign_id}/metrics/import",
    tags=["Data Integration"]
)
async def import_campaign_metrics_csv(
    campaign_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded CSV file is empty"
        )

    try:
        df = pd.read_csv(BytesIO(content))
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read CSV file"
        )

    df.columns = df.columns.str.strip()

    required_columns = {
        "metric_date",
        "impressions",
        "clicks",
        "conversions",
        "spend",
        "revenue"
    }

    missing_columns = required_columns - set(df.columns)

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Missing columns: {sorted(missing_columns)}"
        )

    if df.empty:
        raise HTTPException(
            status_code=400,
            detail="CSV contains no data rows"
        )

    records = []
    seen_dates = set()

    for index, row in df.iterrows():
        row_number = index + 2

        try:
            if pd.isna(row["metric_date"]):
                raise ValueError("Metric date is missing")

            metric_date = pd.to_datetime(
                row["metric_date"],
                errors="raise"
            ).date()

            if metric_date > get_reporting_date():
                raise ValueError(
                    f"Future date {metric_date} is not allowed. "
                    f"Latest permitted date is {get_reporting_date()}."
                )

            if metric_date in seen_dates:
                raise ValueError(
                    f"Duplicate date {metric_date} in CSV"
                )

            seen_dates.add(metric_date)

            values = {}

            for column in [
                "impressions",
                "clicks",
                "conversions",
                "spend",
                "revenue"
            ]:
                if pd.isna(row[column]):
                    raise ValueError(f"{column} is missing")

                value = float(pd.to_numeric(row[column]))

                if not math.isfinite(value) or value < 0:
                    raise ValueError(
                        f"{column} must be a finite non-negative number"
                    )

                if column in [
                    "impressions",
                    "clicks",
                    "conversions"
                ] and not value.is_integer():
                    raise ValueError(
                        f"{column} must be a whole number"
                    )

                values[column] = (
                    int(value)
                    if column in [
                        "impressions",
                        "clicks",
                        "conversions"
                    ]
                    else value
                )

            existing = db.query(DailyCampaignMetric).filter(
                DailyCampaignMetric.campaign_id == campaign_id,
                DailyCampaignMetric.metric_date == metric_date
            ).first()

            if existing:
                raise ValueError(
                    f"Metrics already exist for {metric_date}"
                )

            records.append(
                DailyCampaignMetric(
                    campaign_id=campaign_id,
                    metric_date=metric_date,
                    **values
                )
            )

        except Exception as error:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid data at CSV row {row_number}: {error}"
            )

    try:
        db.add_all(records)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="One or more metric records already exist"
        )

    return {
        "message": "CSV imported successfully",
        "campaign_id": campaign_id,
        "campaign_name": campaign.campaign_name,
        "imported_records": len(records),
        "dates_imported": [
            record.metric_date.isoformat()
            for record in records
        ]
    }
