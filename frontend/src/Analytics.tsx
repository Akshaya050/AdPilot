import type { Campaign } from "./api";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  RefreshCw,
  TrendingUp,
  Wallet,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, type CampaignOverview } from "./api";
import "./Analytics.css";

interface DailyMetric {
  id: number;
  campaign_id: number;
  metric_date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

const numberFormat = new Intl.NumberFormat("en-IN");
const money = (value: number) => `₹${numberFormat.format(value)}`;

function Analytics() {
  const [overview, setOverview] = useState<CampaignOverview | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    setLoading(true);
    setError("");

    try {
      const [overviewData, campaignData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getCampaigns(),
      ]);

      const metricResults = await Promise.all(
        campaignData.map((campaign) =>
          api.getCampaignMetrics(campaign.id)
        )
      );

      setOverview(overviewData);
      setCampaigns(campaignData);
      setDailyMetrics(metricResults.flat() as DailyMetric[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const dailyData = useMemo(() => {
    const grouped = new Map<string, DailyMetric>();

    dailyMetrics.forEach((metric) => {
      const existing = grouped.get(metric.metric_date);

      if (existing) {
        existing.impressions += metric.impressions;
        existing.clicks += metric.clicks;
        existing.conversions += metric.conversions;
        existing.spend += metric.spend;
        existing.revenue += metric.revenue;
      } else {
        grouped.set(metric.metric_date, { ...metric });
      }
    });

    return Array.from(grouped.values())
      .sort(
        (a, b) =>
          new Date(a.metric_date).getTime() -
          new Date(b.metric_date).getTime()
      )
      .map((metric) => ({
        date: new Date(metric.metric_date).toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "short" }
        ),
        impressions: metric.impressions,
        clicks: metric.clicks,
        conversions: metric.conversions,
        spend: metric.spend,
        revenue: metric.revenue,
      }));
  }, [dailyMetrics]);

  const comparisonData = useMemo(
    () =>
      (overview?.campaigns ?? []).map((campaign) => ({
        name:
          campaign.campaign_name.length > 18
            ? `${campaign.campaign_name.slice(0, 18)}…`
            : campaign.campaign_name,
        spend: campaign.spend,
        revenue: campaign.revenue,
      })),
    [overview]
  );

  const diagnostics = useMemo(() => {
    if (!overview) return [];

    const results: string[] = [];

    if (overview.total_impressions > 0) {
      results.push(
        `Overall click-through rate is ${overview.overall_ctr}% based on ${numberFormat.format(overview.total_impressions)} impressions.`
      );
    }

    if (overview.total_spend > 0) {
      results.push(
        `The campaigns generated ${overview.overall_roas}x return on ad spend.`
      );
    }

    if (overview.total_revenue > overview.total_spend) {
      results.push("Combined campaign revenue is higher than advertising spend.");
    } else if (overview.total_spend > 0) {
      results.push("Combined campaign spend is higher than recorded revenue. Review campaign performance.");
    }

    if (overview.total_conversions === 0) {
      results.push("No conversions have been recorded yet.");
    }

    if (results.length === 0) {
      results.push("Import campaign metrics to generate performance diagnostics.");
    }

    return results;
  }, [overview]);

  if (loading) {
    return (
      <div className="analytics-message">
        <RefreshCw className="spin" size={22} />
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-error">
        <AlertCircle size={20} />
        <div>
          <strong>Could not load analytics</strong>
          <p>{error}</p>
          <button onClick={loadAnalytics}>Try again</button>
        </div>
      </div>
    );
  }

  if (!overview || campaigns.length === 0) {
    return (
      <div className="analytics-message">
        No campaign data is available. Create a campaign and import metrics first.
      </div>
    );
  }

  const summary = [
    {
      label: "Click-through rate",
      value: `${overview.overall_ctr}%`,
      detail: "Clicks / impressions",
      icon: Activity,
    },
    {
      label: "Cost per click",
      value: money(overview.overall_cpc),
      detail: "Spend / clicks",
      icon: Wallet,
    },
    {
      label: "Cost per acquisition",
      value: money(overview.overall_cpa),
      detail: "Spend / conversions",
      icon: Target,
    },
    {
      label: "Return on ad spend",
      value: `${overview.overall_roas}x`,
      detail: "Revenue / spend",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="analytics-page">
      <section className="analytics-heading">
        <div>
          <p className="eyebrow">CAMPAIGN INTELLIGENCE</p>
          <h2>Analytics & Performance</h2>
          <p className="subheading">
            Compare campaign results and understand advertising performance.
          </p>
        </div>

        <button className="refresh-button" onClick={loadAnalytics}>
          <RefreshCw size={16} />
          Refresh analytics
        </button>
      </section>

      <section className="analytics-kpi-grid">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div className="analytics-kpi" key={item.label}>
              <div className="analytics-kpi-top">
                <span>{item.label}</span>
                <Icon size={19} />
              </div>
              <h3>{item.value}</h3>
              <p>{item.detail}</p>
            </div>
          );
        })}
      </section>

      <section className="analytics-chart-grid">
        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Daily Campaign Trends</h3>
              <p>Combined impressions, clicks and conversions</p>
            </div>
          </div>

          {dailyData.length > 0 ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="impressions"
                    name="Impressions"
                    stroke="#4778ee"
                    strokeWidth={2.5}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="clicks"
                    name="Clicks"
                    stroke="#16a58a"
                    strokeWidth={2.5}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="conversions"
                    name="Conversions"
                    stroke="#e49b38"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="analytics-empty">
              No daily metrics have been imported.
            </div>
          )}
        </div>

        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Spend vs Revenue</h3>
              <p>Financial performance by campaign</p>
            </div>
          </div>

          {comparisonData.length > 0 ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Legend />
                  <Bar dataKey="spend" name="Spend" fill="#e49b38" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="revenue" name="Revenue" fill="#16a58a" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="analytics-empty">
              No campaign comparison data available.
            </div>
          )}
        </div>
      </section>

      <section className="analytics-panel campaign-comparison">
        <div className="analytics-panel-heading">
          <div>
            <h3>Campaign Performance Comparison</h3>
            <p>Key performance indicators for each campaign</p>
          </div>
          <BarChart3 size={20} />
        </div>

        <div className="analytics-table-wrap">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th>Impressions</th>
                <th>Clicks</th>
                <th>Conversions</th>
                <th>CTR</th>
                <th>CPC</th>
                <th>CPA</th>
                <th>ROAS</th>
              </tr>
            </thead>
            <tbody>
              {overview.campaigns.map((campaign) => (
                <tr key={campaign.campaign_id}>
                  <td>{campaign.campaign_name}</td>
                  <td>{campaign.status}</td>
                  <td>{numberFormat.format(campaign.impressions)}</td>
                  <td>{numberFormat.format(campaign.clicks)}</td>
                  <td>{numberFormat.format(campaign.conversions)}</td>
                  <td>{campaign.ctr}%</td>
                  <td>{money(campaign.cpc)}</td>
                  <td>{money(campaign.cpa)}</td>
                  <td>{campaign.roas}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="analytics-panel diagnostics-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Performance Diagnostics</h3>
            <p>Rule-based observations calculated from campaign data</p>
          </div>
          <Activity size={20} />
        </div>

        {diagnostics.map((diagnostic, index) => (
          <div className="diagnostic-item" key={index}>
            <span>{index + 1}</span>
            <p>{diagnostic}</p>
          </div>
        ))}
      </section>

      <p className="analytics-disclaimer">
        Analytics are calculated from the campaign records and imported daily
        metrics currently stored in AdPilot. Diagnostics are rule-based and
        should not be interpreted as guaranteed advertising recommendations.
      </p>
    </div>
  );
}

export default Analytics;
