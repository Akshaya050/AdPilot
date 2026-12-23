
def calculate_campaign_kpis(
    impressions: int,
    clicks: int,
    conversions: int,
    spend: float,
    revenue: float
):
    ctr = (clicks / impressions * 100) if impressions > 0 else 0
    cpc = (spend / clicks) if clicks > 0 else 0
    cpa = (spend / conversions) if conversions > 0 else 0
    roas = (revenue / spend) if spend > 0 else 0

    return {
        "impressions": impressions,
        "clicks": clicks,
        "conversions": conversions,
        "spend": round(spend, 2),
        "revenue": round(revenue, 2),
        "ctr": round(ctr, 2),
        "cpc": round(cpc, 2),
        "cpa": round(cpa, 2),
        "roas": round(roas, 2)
    }


def generate_campaign_insight(kpis: dict):
    insights = []

    if kpis["ctr"] < 2:
        insights.append(
            "Low click-through rate: consider reviewing ad relevance and targeting."
        )
    else:
        insights.append(
            "Click-through rate is above the configured 2% reference threshold."
        )

    if kpis["roas"] < 1:
        insights.append(
            "Revenue is lower than advertising spend. Review campaign efficiency."
        )
    else:
        insights.append(
            "Revenue exceeds advertising spend."
        )

    if kpis["conversions"] == 0:
        insights.append(
            "No conversions recorded. Review the conversion tracking setup."
        )

    if kpis["clicks"] == 0:
        insights.append(
            "No clicks recorded. Review impressions, targeting and ad engagement."
        )

    return insights
