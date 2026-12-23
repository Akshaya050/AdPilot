
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  FileSpreadsheet,
  RefreshCw,
  Upload,
} from "lucide-react";
import { api, type Campaign } from "./api";
import "./DataImport.css";

interface ImportResult {
  message: string;
  campaign_id: number;
  campaign_name: string;
  imported_records: number;
  dates_imported: string[];
}

function DataImport() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  const requiredColumns = [
    "metric_date",
    "impressions",
    "clicks",
    "conversions",
    "spend",
    "revenue",
  ];

  async function loadCampaigns() {
    setLoading(true);
    setError("");

    try {
      const data = await api.getCampaigns();
      setCampaigns(data);

      if (data.length > 0) {
        setCampaignId((current) =>
          current || String(data[0].id)
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load campaigns."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  function handleFileChange(selectedFile: File | null) {
    setError("");
    setResult(null);
    setFile(null);
    setPreview([]);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      return;
    }

    setFile(selectedFile);

    const reader = new FileReader();

    reader.onload = () => {
      const content = String(reader.result ?? "");
      const rows = content
        .split(/\r?\n/)
        .filter((row) => row.trim().length > 0)
        .map((row) => row.split(",").map((cell) => cell.trim()));

      setPreview(rows.slice(0, 6));

      if (rows.length > 0) {
        const headers = rows[0].map((header) =>
          header.replace(/^"|"$/g, "").trim()
        );

        const missing = requiredColumns.filter(
          (column) => !headers.includes(column)
        );

        if (missing.length > 0) {
          setError(
            `Missing required columns: ${missing.join(", ")}`
          );
        }
      }
    };

    reader.onerror = () => {
      setError("Unable to read the selected file.");
      setFile(null);
    };

    reader.readAsText(selectedFile);
  }

  async function handleUpload() {
    if (!campaignId) {
      setError("Please select a campaign.");
      return;
    }

    if (!file) {
      setError("Please choose a CSV file first.");
      return;
    }

    if (error) return;

    setUploading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.importMetrics(
        Number(campaignId),
        file
      );

      setResult(response as ImportResult);
      setFile(null);
      setPreview([]);

      const input = document.getElementById(
        "csv-file-input"
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "CSV import failed."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="data-import-page">
      <section className="import-heading">
        <div>
          <p className="eyebrow">DATA INTEGRATION</p>
          <h2>Import Campaign Data</h2>
          <p className="subheading">
            Upload daily campaign performance records using a CSV file.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadCampaigns}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh campaigns
        </button>
      </section>

      <section className="import-panel">
        <div className="import-section-title">
          <FileSpreadsheet size={20} />
          <div>
            <h3>Upload performance data</h3>
            <p>Select the campaign and CSV file to import.</p>
          </div>
        </div>

        <div className="import-field">
          <label htmlFor="campaign-select">
            Select campaign
          </label>

          <select
            id="campaign-select"
            value={campaignId}
            onChange={(event) => {
              setCampaignId(event.target.value);
              setResult(null);
              setError("");
            }}
            disabled={loading || campaigns.length === 0}
          >
            <option value="">Choose a campaign</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.campaign_name} (ID: {campaign.id})
              </option>
            ))}
          </select>
        </div>

        <div className="csv-dropzone">
          <CloudUpload size={38} />
          <h3>Choose your CSV file</h3>
          <p>Upload a .csv file containing daily campaign metrics.</p>

          <label className="csv-file-button" htmlFor="csv-file-input">
            <Upload size={16} />
            Browse files
          </label>

          <input
            id="csv-file-input"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) =>
              handleFileChange(event.target.files?.[0] ?? null)
            }
          />

          {file && (
            <div className="selected-file">
              <FileSpreadsheet size={18} />
              <span>{file.name}</span>
              <span>
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          )}
        </div>

        <div className="required-columns">
          <strong>Required CSV columns</strong>
          <p>
            {requiredColumns.join(", ")}
          </p>
        </div>

        {preview.length > 0 && (
          <div className="csv-preview">
            <div className="import-section-title">
              <div>
                <h3>File preview</h3>
                <p>Showing up to the first 5 data rows.</p>
              </div>
            </div>

            <div className="csv-table-wrap">
              <table>
                <thead>
                  <tr>
                    {preview[0].map((header, index) => (
                      <th key={index}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(1).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {preview[0].map((_, columnIndex) => (
                        <td key={columnIndex}>
                          {row[columnIndex] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {error && (
          <div className="import-error">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="import-success">
            <CheckCircle2 size={22} />
            <div>
              <h3>Import completed successfully!</h3>
              <p><strong>Campaign:</strong> {result.campaign_name}</p>
              <p><strong>Records imported:</strong> {result.imported_records}</p>
              <p>
                <strong>Dates:</strong>{" "}
                {result.dates_imported.join(", ")}
              </p>
              <p>{result.message}</p>
            </div>
          </div>
        )}

        <button
          className="import-submit-button"
          onClick={handleUpload}
          disabled={
            loading ||
            uploading ||
            !file ||
            !campaignId ||
            Boolean(error)
          }
        >
          {uploading ? (
            <>
              <RefreshCw className="spin" size={17} />
              Importing...
            </>
          ) : (
            <>
              <CloudUpload size={17} />
              Import campaign data
            </>
          )}
        </button>
      </section>

      <section className="import-help-panel">
        <h3>CSV format requirements</h3>
        <p>Your CSV must contain these six columns:</p>
        <ul>
          <li><strong>metric_date:</strong> Date of the performance record.</li>
          <li><strong>impressions:</strong> Number of ad impressions.</li>
          <li><strong>clicks:</strong> Number of ad clicks.</li>
          <li><strong>conversions:</strong> Number of conversions.</li>
          <li><strong>spend:</strong> Advertising expenditure.</li>
          <li><strong>revenue:</strong> Revenue attributed to the campaign.</li>
        </ul>
        <p>
          Duplicate campaign dates and invalid or negative metric values
          are rejected by the backend.
        </p>
      </section>
    </div>
  );
}

export default DataImport;
