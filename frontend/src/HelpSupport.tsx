
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Code2,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Info,
  LifeBuoy,
  ShieldCheck,
  Workflow,
} from "lucide-react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");
import "./HelpSupport.css";

const apiDocsUrl = `${API_BASE_URL}/docs`;

function HelpSupport() {
  return (
    <div className="help-page">
      <section className="help-hero">
        <div className="help-hero-content">
          <p className="eyebrow">ADPILOT KNOWLEDGE CENTER</p>
          <h2>Documentation & Support</h2>
          <p>
            Your central resource for campaign operations, data management,
            performance analytics and platform guidance.
          </p>
        </div>

        <div className="help-hero-icon">
          <LifeBuoy size={42} />
        </div>
      </section>

      <section className="help-intro">
        <div>
          <h3>Platform overview</h3>
          <p>
            AdPilot is a campaign intelligence and management application
            that centralizes campaign records, daily performance data,
            analytical reporting and rule-based observations.
          </p>
        </div>
        <div className="help-capability">
          <CheckCircle2 size={17} />
          <span>Core application workflows available</span>
        </div>
      </section>

      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">USER GUIDES</p>
            <h3>Platform operations</h3>
            <p>Guidance for the primary AdPilot workflows.</p>
          </div>
          <BookOpen size={23} />
        </div>

        <div className="help-guide-grid">
          <article className="help-guide-card">
            <div className="help-guide-icon">
              <Workflow size={21} />
            </div>
            <h4>Campaign management</h4>
            <p>
              Create campaigns, maintain campaign details, monitor
              campaign status and manage campaign records.
            </p>
            <span>Workspace / Campaigns</span>
          </article>

          <article className="help-guide-card">
            <div className="help-guide-icon">
              <FileSpreadsheet size={21} />
            </div>
            <h4>Performance data import</h4>
            <p>
              Select a campaign, upload a CSV file, inspect the file
              preview and import daily performance records.
            </p>
            <span>Workspace / Data Import</span>
          </article>

          <article className="help-guide-card">
            <div className="help-guide-icon">
              <BarChart3 size={21} />
            </div>
            <h4>Analytics and reporting</h4>
            <p>
              Review aggregate KPIs, daily trends, campaign comparisons
              and rule-based performance diagnostics.
            </p>
            <span>Workspace / Analytics</span>
          </article>

          <article className="help-guide-card">
            <div className="help-guide-icon">
              <Database size={21} />
            </div>
            <h4>Data storage</h4>
            <p>
              Campaign information and imported daily metrics are
              stored in the application's database.
            </p>
            <span>Application data layer</span>
          </article>
        </div>
      </section>

      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">DATA MANAGEMENT</p>
            <h3>CSV import specification</h3>
            <p>
              Use this schema when preparing campaign performance files.
            </p>
          </div>
          <FileSpreadsheet size={23} />
        </div>

        <div className="help-table-wrap">
          <table className="help-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Definition</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>metric_date</td>
                <td>Date associated with the metric record</td>
                <td>2026-12-17</td>
              </tr>
              <tr>
                <td>impressions</td>
                <td>Total recorded ad impressions</td>
                <td>10000</td>
              </tr>
              <tr>
                <td>clicks</td>
                <td>Total recorded ad clicks</td>
                <td>500</td>
              </tr>
              <tr>
                <td>conversions</td>
                <td>Total recorded conversions</td>
                <td>25</td>
              </tr>
              <tr>
                <td>spend</td>
                <td>Advertising expenditure</td>
                <td>2000</td>
              </tr>
              <tr>
                <td>revenue</td>
                <td>Revenue attributed to the campaign</td>
                <td>6000</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="help-callout">
          <Info size={19} />
          <div>
            <strong>Import validation policy</strong>
            <p>
              The CSV must contain all six required columns. Missing
              values, negative or non-finite numeric values, non-integer
              impression/click/conversion counts, duplicate dates and
              dates already stored for the campaign are rejected.
              The entire file is rejected if a record is invalid;
              partial imports are not performed.
            </p>
          </div>
        </div>
      </section>

      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">REPORTING METHODOLOGY</p>
            <h3>Performance metric definitions</h3>
            <p>
              AdPilot calculates these indicators from stored campaign data.
            </p>
          </div>
          <Activity size={23} />
        </div>

        <div className="help-metric-grid">
          <article className="help-metric-card">
            <span>CTR</span>
            <h4>Click-through rate</h4>
            <p>Share of impressions that resulted in clicks.</p>
            <code>(Clicks / Impressions) × 100</code>
          </article>

          <article className="help-metric-card">
            <span>CPC</span>
            <h4>Cost per click</h4>
            <p>Average advertising expenditure per click.</p>
            <code>Spend / Clicks</code>
          </article>

          <article className="help-metric-card">
            <span>CPA</span>
            <h4>Cost per acquisition</h4>
            <p>Average advertising expenditure per conversion.</p>
            <code>Spend / Conversions</code>
          </article>

          <article className="help-metric-card">
            <span>ROAS</span>
            <h4>Return on ad spend</h4>
            <p>Revenue generated relative to advertising expenditure.</p>
            <code>Revenue / Spend</code>
          </article>
        </div>

        <p className="help-method-note">
          When a denominator is zero, the backend uses zero handling
          rather than dividing by zero. ROAS is a revenue-to-spend ratio,
          not a profit margin.
        </p>
      </section>

      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">TECHNICAL SUPPORT</p>
            <h3>Troubleshooting</h3>
            <p>Common issues and their recommended checks.</p>
          </div>
          <ShieldCheck size={23} />
        </div>

        <div className="help-troubleshooting">
          <article>
            <h4>Campaign list is not loading</h4>
            <p>
              Check whether the AdPilot backend is running and reachable.
              Confirm the configured API base URL and retry the request.
            </p>
          </article>

          <article>
            <h4>CSV upload is rejected</h4>
            <p>
              Confirm the file is a CSV, includes all required columns,
              contains valid dates and non-negative metric values, and
              does not repeat dates already imported for that campaign.
            </p>
          </article>

          <article>
            <h4>Analytics are not displaying expected values</h4>
            <p>
              Verify that the selected campaign has imported metric
              records. Refresh the analytics page after a successful
              import.
            </p>
          </article>

          <article>
            <h4>API documentation cannot be reached</h4>
            <p>
              Verify backend availability and the API base URL configured
              for the current environment.
            </p>
          </article>
        </div>
      </section>

      <section className="help-section help-developer-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">DEVELOPER RESOURCES</p>
            <h3>REST API reference</h3>
            <p>
              Inspect available endpoints, request parameters, schemas
              and response formats.
            </p>
          </div>
          <Code2 size={23} />
        </div>

        <div className="help-api-card">
          <div className="help-api-card-copy">
            <strong>Interactive API documentation</strong>
            <p>
              Open the FastAPI Swagger interface for the currently
              configured AdPilot backend.
            </p>
            <span>API base: {API_BASE_URL}</span>
          </div>

          <a
            className="help-api-link"
            href={apiDocsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open API reference
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <p className="help-kicker">PLATFORM INFORMATION</p>
            <h3>Scope and availability</h3>
            <p>Understand the current capabilities and limitations.</p>
          </div>
          <CircleHelp size={23} />
        </div>

        <div className="help-scope-grid">
          <div>
            <h4>Currently available</h4>
            <ul>
              <li>Campaign record management</li>
              <li>CSV-based performance data ingestion</li>
              <li>Campaign KPI calculations</li>
              <li>Performance charts and comparisons</li>
              <li>Rule-based performance diagnostics</li>
              <li>REST API access through the backend</li>
            </ul>
          </div>

          <div>
            <h4>Not currently available</h4>
            <ul>
              <li>Direct Google Ads account integration</li>
              <li>Meta Ads or LinkedIn Ads integration</li>
              <li>Live advertising campaign execution</li>
              <li>Machine-learning performance predictions</li>
              <li>Production multi-user authentication</li>
            </ul>
          </div>
        </div>

        <div className="help-callout">
          <Info size={19} />
          <div>
            <strong>Data and reporting notice</strong>
            <p>
              The demonstration workspace contains sample campaign
              information. Analytics are calculated from records stored
              in AdPilot. Performance diagnostics are rule-based
              observations, not guaranteed recommendations.
            </p>
          </div>
        </div>
      </section>

      <footer className="help-footer">
        <strong>AdPilot</strong>
        <span>Campaign Intelligence & Management Platform</span>
        <span>Knowledge Center</span>
      </footer>
    </div>
  );
}

export default HelpSupport;
