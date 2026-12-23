
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Megaphone,
} from "lucide-react";
import { api, type Campaign, type CampaignInput } from "./api";

import "./CampaignManager.css";

interface CampaignManagerProps {
  onChanged: () => void;
}

const initialForm: CampaignInput = {
  campaign_name: "",
  platform: "Google Ads",
  objective: "Website Traffic",
  budget: 10000,
  status: "Draft",
  start_date: null,
  end_date: null,
};

const currencyFormat = (value: number) =>
  `₹${new Intl.NumberFormat("en-IN").format(value)}`;

function CampaignManager({ onChanged }: CampaignManagerProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CampaignInput>(initialForm);

  async function loadCampaigns() {
    setLoading(true);
    setError("");

    try {
      const data = await api.getCampaigns();
      setCampaigns(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load campaigns."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((campaign) => {
      const matchesSearch = campaign.campaign_name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || campaign.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [campaigns, search, statusFilter]);

  function openCreateForm() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(campaign: Campaign) {
    setEditingId(campaign.id);
    setForm({
      campaign_name: campaign.campaign_name,
      platform: campaign.platform,
      objective: campaign.objective || "",
      budget: campaign.budget,
      status: campaign.status,
      start_date: campaign.start_date || null,
      end_date: campaign.end_date || null,
    });
    setError("");
    setShowForm(true);
  }

  function updateField(
    field: keyof CampaignInput,
    value: string | number | null
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.campaign_name.trim()) {
      setError("Campaign name is required.");
      return;
    }

    if (!Number.isFinite(Number(form.budget)) || Number(form.budget) <= 0) {
      setError("Budget must be greater than zero.");
      return;
    }

    if (
      form.start_date &&
      form.end_date &&
      form.end_date < form.start_date
    ) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);
    setError("");

    const payload: CampaignInput = {
      ...form,
      campaign_name: form.campaign_name.trim(),
      budget: Number(form.budget),
      start_date: form.start_date || null,
      end_date: form.end_date || null,
    };

    try {
      if (editingId !== null) {
        await api.updateCampaign(editingId, payload);
      } else {
        await api.createCampaign(payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await loadCampaigns();
      onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save campaign."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(campaign: Campaign) {
    const confirmed = window.confirm(
      `Delete "${campaign.campaign_name}"? Its associated daily metrics will also be deleted.`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.deleteCampaign(campaign.id);
      await loadCampaigns();
      onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete campaign."
      );
    }
  }

  return (
    <section className="panel campaign-manager" id="campaigns">
      <div className="panel-heading campaign-manager-heading">
        <div>
          <h3>Campaign Management</h3>
          <p>Create, manage and monitor your advertising campaigns.</p>
        </div>

        <button className="primary-action" onClick={openCreateForm}>
          <Plus size={16} />
          Create Campaign
        </button>
      </div>

      <div className="campaign-toolbar">
        <div className="campaign-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Paused">Paused</option>
          <option value="Draft">Draft</option>
        </select>

        <button
          className="secondary-action"
          onClick={loadCampaigns}
          disabled={loading}
          title="Refresh campaigns"
        >
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          Refresh
        </button>
      </div>

      {error && !showForm && (
        <div className="campaign-error">{error}</div>
      )}

      {loading ? (
        <div className="campaign-empty">
          <RefreshCw className="spin" size={22} />
          Loading campaigns...
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="campaign-empty">
          <Megaphone size={28} />
          <strong>No campaigns found</strong>
          <span>
            {campaigns.length === 0
              ? "Create your first campaign to get started."
              : "Try changing your search or status filter."}
          </span>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>CAMPAIGN</th>
                <th>PLATFORM</th>
                <th>OBJECTIVE</th>
                <th>BUDGET</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredCampaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td>
                    <strong>{campaign.campaign_name}</strong>
                    <span className="campaign-id">ID: {campaign.id}</span>
                  </td>

                  <td>{campaign.platform}</td>
                  <td>{campaign.objective || "—"}</td>
                  <td>{currencyFormat(campaign.budget)}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        campaign.status.toLowerCase() === "active"
                          ? "active-status"
                          : "other-status"
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </td>

                  <td>
                    <div className="campaign-actions">
                      <button
                        className="table-action edit-action"
                        onClick={() => openEditForm(campaign)}
                        title="Edit campaign"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        className="table-action delete-action"
                        onClick={() => handleDelete(campaign)}
                        title="Delete campaign"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="campaign-manager-footer">
        Showing {filteredCampaigns.length} of {campaigns.length} campaigns
      </div>

      {showForm && (
        <div className="campaign-modal-backdrop">
          <div className="campaign-modal">
            <div className="campaign-modal-heading">
              <div>
                <h3>
                  {editingId !== null ? "Edit Campaign" : "Create Campaign"}
                </h3>
                <p>Enter the campaign details below.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Campaign Name *
                <input
                  required
                  value={form.campaign_name}
                  onChange={(event) =>
                    updateField("campaign_name", event.target.value)
                  }
                  placeholder="e.g. Summer Product Campaign"
                />
              </label>

              <div className="campaign-form-grid">
                <label>
                  Platform
                  <select
                    value={form.platform}
                    onChange={(event) =>
                      updateField("platform", event.target.value)
                    }
                  >
                    <option>Google Ads</option>
                    <option>Meta Ads</option>
                    <option>LinkedIn Ads</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Objective
                  <select
                    value={form.objective || ""}
                    onChange={(event) =>
                      updateField("objective", event.target.value)
                    }
                  >
                    <option>Website Traffic</option>
                    <option>Lead Generation</option>
                    <option>Brand Awareness</option>
                    <option>Sales</option>
                    <option>App Promotion</option>
                  </select>
                </label>
              </div>

              <div className="campaign-form-grid">
                <label>
                  Budget (₹) *
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={form.budget}
                    onChange={(event) =>
                      updateField("budget", Number(event.target.value))
                    }
                  />
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField("status", event.target.value)
                    }
                  >
                    <option>Draft</option>
                    <option>Active</option>
                    <option>Paused</option>
                  </select>
                </label>
              </div>

              <div className="campaign-form-grid">
                <label>
                  Start Date
                  <input
                    type="date"
                    value={form.start_date || ""}
                    onChange={(event) =>
                      updateField("start_date", event.target.value || null)
                    }
                  />
                </label>

                <label>
                  End Date
                  <input
                    type="date"
                    value={form.end_date || ""}
                    onChange={(event) =>
                      updateField("end_date", event.target.value || null)
                    }
                  />
                </label>
              </div>

              {error && <div className="campaign-error">{error}</div>}

              <div className="campaign-form-actions">
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-action"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Create Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default CampaignManager;
