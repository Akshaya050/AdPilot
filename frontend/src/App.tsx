import HelpSupport from "./HelpSupport";
import CampaignManager from "./CampaignManager";
import { useEffect, useRef, useState } from "react";
import { api, type CampaignOverview } from "./api";
import Analytics from "./Analytics";
import DataImport from "./DataImport";
import SettingsPage, { type WorkspaceSettings } from "./SettingsPage";
import {
  Activity,
  BarChart3,
  Bell,
  ChevronDown,
  CircleHelp,
  CloudUpload,
  DollarSign,
  Eye,
  LayoutDashboard,
  MousePointerClick,
  RefreshCw,
  Settings,
  Target,
  TrendingUp,
  Wallet,
  AlertCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./App.css";


interface Analytics {
  campaign_id: number;
  campaign_name: string;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_spend: number;
  total_revenue: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
  insights: string[];
}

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
const DEFAULT_SETTINGS: WorkspaceSettings = {
  workspaceName: "Demo Workspace",
  adminName: "AdPilot Admin",
  currency: "INR",
  timeZone: "Asia/Kolkata",
};


function App() {
  const [activePage, setActivePage] = useState("overview");
  const [workspaceSettings, setWorkspaceSettings] =
  useState<WorkspaceSettings>(() => {
    try {
      const saved = localStorage.getItem("adpilot-workspace-settings");
      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
const [isResizing, setIsResizing] = useState(false);

const resizeStartX = useRef(0);
const resizeStartWidth = useRef(250);

const [sidebarWidth, setSidebarWidth] = useState(() => {
  const saved = localStorage.getItem("adpilot-sidebar-width");
  const parsed = saved ? Number(saved) : 250;
  return Number.isFinite(parsed) ? Math.min(340, Math.max(220, parsed)) : 250;
});

const currencyFormat = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: workspaceSettings.currency,
    maximumFractionDigits: 0,
  }).format(value);
  const [overview, setOverview] = useState<CampaignOverview | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [metrics, setMetrics] = useState<DailyMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  


async function loadDashboard() {
  setLoading(true);
  setError("");

  try {
    const [campaignData, overviewData] = await Promise.all([
      api.getCampaigns(),
      api.getAnalyticsOverview(),
    ]);

    setOverview(overviewData);

    if (campaignData.length === 0) {
      setAnalytics(null);
      setMetrics([]);
      return;
    }

    // Fetch reportable daily metrics for every campaign.
    const campaignMetrics = await Promise.all(
      campaignData.map((campaign) =>
        api.getCampaignMetrics(campaign.id)
      )
    );

    const allMetrics = campaignMetrics.flat();

    // Combine campaign metrics by date for the Overview chart.
    const metricsByDate = new Map<string, DailyMetric>();

    allMetrics.forEach((metric) => {
      const existing = metricsByDate.get(metric.metric_date);

      if (existing) {
        existing.impressions += metric.impressions;
        existing.clicks += metric.clicks;
        existing.conversions += metric.conversions;
        existing.spend += metric.spend;
        existing.revenue += metric.revenue;
      } else {
        metricsByDate.set(metric.metric_date, { ...metric });
      }
    });

    const combinedMetrics = Array.from(metricsByDate.values()).sort(
      (a, b) =>
        new Date(a.metric_date).getTime() -
        new Date(b.metric_date).getTime()
    );

    setMetrics(combinedMetrics);

    // Use a campaign that actually has reportable metrics for insights.
    const campaignWithMetrics = campaignData.find((campaign) =>
      campaignMetrics[campaignData.indexOf(campaign)].length > 0
    );

    if (campaignWithMetrics) {
      const analyticsData = await api.getCampaignAnalytics(
        campaignWithMetrics.id
      );
      setAnalytics(analyticsData);
    } else {
      setAnalytics(null);
    }
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong while loading the dashboard."
    );
  } finally {
    setLoading(false);
  }
}




  useEffect(() => {
    loadDashboard();
  }, []);
  
  useEffect(() => {
  localStorage.setItem(
    "adpilot-workspace-settings",
    JSON.stringify(workspaceSettings)
  );
}, [workspaceSettings]);

useEffect(() => {
  if (!isResizing) {
    localStorage.setItem("adpilot-sidebar-width", String(sidebarWidth));
  }
}, [sidebarWidth, isResizing]);
useEffect(() => {
  if (!isResizing) return;

  const handleMouseMove = (event: MouseEvent) => {
    const difference = event.clientX - resizeStartX.current;

    const newWidth = Math.min(
      340,
      Math.max(220, resizeStartWidth.current + difference)
    );

    setSidebarWidth(newWidth);
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  document.body.style.cursor = "col-resize";
  document.body.style.userSelect = "none";

  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);

  return () => {
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);

    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };
}, [isResizing]);

  

const chartData = Object.entries(
  metrics.reduce<Record<string, {
    date: string;
    impressions: number;
    clicks: number;
    revenue: number;
  }>>((dailyTotals, metric) => {
    const date = metric.metric_date;

    if (!dailyTotals[date]) {
      dailyTotals[date] = {
        date: new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        impressions: 0,
        clicks: 0,
        revenue: 0,
      };
    }

    dailyTotals[date].impressions += metric.impressions;
    dailyTotals[date].clicks += metric.clicks;
    dailyTotals[date].revenue += metric.revenue;

    return dailyTotals;
  }, {})
)
  .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
  .map(([, totals]) => totals);



  
const kpis = overview
  ? [
      {
        label: "Total Impressions",
        value: numberFormat.format(overview.total_impressions),
        detail: "Across all campaigns",
        icon: Eye,
        color: "blue",
      },
      {
        label: "Total Clicks",
        value: numberFormat.format(overview.total_clicks),
        detail: `CTR ${overview.overall_ctr}%`,
        icon: MousePointerClick,
        color: "purple",
      },
      {
        label: "Conversions",
        value: numberFormat.format(overview.total_conversions),
        detail: `CPA ${currencyFormat(overview.overall_cpa)}`,
        icon: Target,
        color: "green",
      },
      {
        label: "Total Spend",
        value: currencyFormat(overview.total_spend),
        detail: `CPC ${currencyFormat(overview.overall_cpc)}`,
        icon: Wallet,
        color: "orange",
      },
      {
        label: "Total Revenue",
        value: currencyFormat(overview.total_revenue),
        detail: "Across all campaigns",
        icon: DollarSign,
        color: "teal",
      },
      {
        label: "Return on Ad Spend",
        value: `${overview.overall_roas}x`,
        detail: "Revenue / advertising spend",
        icon: TrendingUp,
        color: "pink",
      },
    ]
  : [];


  return (
  <div className="app-layout">
    <aside
      className={`sidebar ${sidebarCollapsed ? "collapsed" : ""} ${
  isResizing ? "resizing" : ""
}`}
      style={{
        width: sidebarCollapsed ? 76 : sidebarWidth,
        minWidth: sidebarCollapsed ? 76 : sidebarWidth,
      }}
    >
      <div className="brand">
        <div className="brand-icon">
          <Activity size={23} />
        </div>

        <div className="brand-text">
          <h2>AdPilot</h2>
          <span>Campaign Intelligence</span>
        </div>

        <button
          className="sidebar-toggle"
          onClick={() => setSidebarCollapsed((current) => !current)}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>
      </div>

      <div className="nav-heading">WORKSPACE</div>

      <nav className="navigation">
        <a
          className={`nav-link ${activePage === "overview" ? "active" : ""}`}
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            setActivePage("overview");
          }}
        >
          <LayoutDashboard size={19} />
          <span>Overview</span>
        </a>

          <a
  className={`nav-link ${activePage === "campaigns" ? "active" : ""}`}
  href="#campaigns"
  title="Campaigns"
  onClick={(e) => {
    e.preventDefault();
    setActivePage("campaigns");
  }}
>
  <Target size={19} />
  <span>Campaigns</span>
</a>

          <a
            className={`nav-link ${activePage === "analytics" ? "active" : ""}`}
            href="#analytics"
            onClick={(e) => {
              e.preventDefault();
              setActivePage("analytics");
            }}
          >
            <BarChart3 size={19} />
            <span>Analytics</span>
          </a>

          <a
            className={`nav-link ${activePage === "import" ? "active" : ""}`}
            href="#import"
            onClick={(e) => {
              e.preventDefault();
              setActivePage("import");
            }}
          >
            <CloudUpload size={19} />
<span>Data Import</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a
            className={`nav-link ${activePage === "help" ? "active" : ""}`}
            href="#help"
            onClick={(e) => {
              e.preventDefault();
              setActivePage("help");
            }}
          >
            <CircleHelp size={19} />
<span>Help & Support</span>
          </a>
          <a
  className={`nav-link ${activePage === "settings" ? "active" : ""}`}
  href="#settings"
  title="Settings"
  onClick={(e) => {
    e.preventDefault();
    setActivePage("settings");
  }}
>
  <Settings size={19} />
  <span>Settings</span>
</a>

          <div className="profile">
            <div className="avatar">AP</div>
            <div>
              <strong>{workspaceSettings.adminName}</strong>
              <span>{workspaceSettings.workspaceName}</span>
            </div>
          </div>
        </div>
        <div
  className="sidebar-resize-handle"
  onMouseDown={(event) => {
    if (sidebarCollapsed) return;

    event.preventDefault();

    resizeStartX.current = event.clientX;
    resizeStartWidth.current = sidebarWidth;

    setIsResizing(true);
  }}
  title="Drag to resize sidebar"
/>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
  Workspace / {
    activePage === "analytics"
      ? "Analytics"
      : activePage === "campaigns"
  ? "Campaigns"
      : activePage === "import"
      ? "Data Import"
      : activePage === "help"
      ? "Help & Support"
      : activePage === "settings"
      ? "Settings"
      : "Overview"
  }
</div>

<h1>
  {
    activePage === "analytics"
      ? "Analytics & Performance"
      : activePage === "campaigns"
      ? "Campaigns"
      : activePage === "import"
      ? "Import Campaign Data"
      : activePage === "help"
      ? "Help & Support"
      : activePage === "settings"
      ? "Workspace Settings"
      : "Campaign Overview"
  }
</h1>
          </div>

          <div className="topbar-actions">
            <span className="connection-status">
              <span className="status-dot" />
              API Connected
            </span>
            <button
              className="icon-button"
              onClick={loadDashboard}
              title="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>
            <button className="icon-button" title="Notifications">
              <Bell size={18} />
            </button>
            <div className="workspace-select">
  {workspaceSettings.workspaceName}
  <ChevronDown size={15} />
</div>
          </div>
        </header>

        {loading && (
          <div className="message-panel">
            <RefreshCw className="spin" size={22} />
            Loading campaign data...
          </div>
        )}

        {error && (
          <div className="error-panel">
            <AlertCircle size={20} />
            <div>
              <strong>Could not load dashboard data</strong>
              <p>{error}</p>
              <button onClick={loadDashboard}>Try again</button>
            </div>
          </div>
        )}

        {!loading && !error && analytics && activePage === "overview" && (
          <>
            <section className="welcome-row">
              <div>
                <p className="eyebrow">PERFORMANCE SUMMARY</p>
                <h2>Welcome back, {workspaceSettings.adminName}</h2>
                <p className="subheading">
                  Here's what's happening with your advertising campaigns.
                </p>
              </div>

              <button className="refresh-button" onClick={loadDashboard}>
                <RefreshCw size={16} />
                Refresh data
              </button>
            </section>
            

            <section className="stats-grid">
              {kpis.map((kpi) => {
                const Icon = kpi.icon;

                return (
                  <div className="stat-card" key={kpi.label}>
                    <div className="stat-top">
                      <span>{kpi.label}</span>
                      <div className={`stat-icon ${kpi.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <h3>{kpi.value}</h3>
                    <p>{kpi.detail}</p>
                  </div>
                );
              })}
            </section>

            <section className="content-grid" id="performance">
              <div className="panel performance-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Campaign Performance</h3>
                    <p>Daily impressions and clicks</p>
                  </div>
                  <span className="period-label">All available dates</span>
                </div>

                {chartData.length > 0 ? (
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient
                            id="impressionGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#4778ee"
                              stopOpacity={0.25}
                            />
                            <stop
                              offset="95%"
                              stopColor="#4778ee"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#edf0f5"
                        />
                        <XAxis
                          dataKey="date"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8992a5", fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8992a5", fontSize: 12 }}
                          tickFormatter={(value) =>
                            `${value / 1000}k`
                          }
                        />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="impressions"
                          stroke="#4778ee"
                          strokeWidth={2.5}
                          fill="url(#impressionGradient)"
                        />
                        <Area
                          type="monotone"
                          dataKey="clicks"
                          stroke="#16a58a"
                          strokeWidth={2}
                          fill="transparent"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="empty-chart">
                    No daily metrics available yet.
                  </div>
                )}

                <div className="chart-legend">
                  <span><i className="legend-blue" /> Impressions</span>
                  <span><i className="legend-green" /> Clicks</span>
                </div>
              </div>

              <div className="panel insights-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Performance Insights</h3>
                    <p>Automated campaign observations</p>
                  </div>
                  <div className="insight-icon">
                    <Activity size={18} />
                  </div>
                </div>

                {analytics.insights.map((insight, index) => (
                  <div className="insight-item" key={index}>
                    <div className="insight-number">
                      {index + 1}
                    </div>
                    <p>{insight}</p>
                  </div>
                ))}

                <div className="roas-summary">
                  <span>Return on ad spend</span>
                  <strong>{overview?.overall_roas ?? 0}x</strong>
                  <p>
                    Every ₹1 spent generated ₹
                    {(overview?.overall_roas ?? 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </section>


            <footer className="footer">
              <span>AdPilot · Advertising Campaign Insights Platform</span>
              <span>Data powered by AdPilot API</span>
            </footer>
          </>
        )}
        {!loading && !error && activePage === "analytics" && (
  <Analytics />
)}
{!loading && !error && activePage === "campaigns" && (
  <CampaignManager onChanged={loadDashboard} />
)}
{!loading && !error && activePage === "import" && (
  <DataImport />
)}
{!loading && !error && activePage === "help" && (
  <HelpSupport />
)}
{!loading && !error && activePage === "settings" && (
  <SettingsPage
    settings={workspaceSettings}
    onSave={setWorkspaceSettings}
    sidebarWidth={sidebarWidth}
    onSidebarWidthChange={setSidebarWidth}
  />
)}

        {!loading && !error && !analytics && activePage === "overview" && (
          <div className="message-panel">
            No campaigns found. Create a campaign through the API to get started.
          </div>
        )}
      </main>
    </div>
  );
}

export default App;