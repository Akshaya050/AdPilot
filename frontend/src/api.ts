
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, options);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export interface Campaign {
  id: number;
  campaign_name: string;
  platform: string;
  objective: string | null;
  budget: number;
  status: string;
  start_date?: string | null;
  end_date?: string | null;
}

export interface CampaignInput {
  campaign_name: string;
  platform: string;
  objective: string | null;
  budget: number;
  status: string;
  start_date?: string | null;
  end_date?: string | null;
}

export interface CampaignOverview {
  total_campaigns: number;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_spend: number;
  total_revenue: number;
  overall_ctr: number;
  overall_cpc: number;
  overall_cpa: number;
  overall_roas: number;
  campaigns: Array<{
    campaign_id: number;
    campaign_name: string;
    status: string;
    budget: number;
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    ctr: number;
    cpc: number;
    cpa: number;
    roas: number;
  }>;
}

export const api = {
  getCampaigns: () =>
    request<Campaign[]>("/api/v1/campaigns/"),

  getCampaign: (id: number) =>
    request<Campaign>(`/api/v1/campaigns/${id}`),

  createCampaign: (data: CampaignInput) =>
    request<Campaign>("/api/v1/campaigns/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  updateCampaign: (id: number, data: Partial<CampaignInput>) =>
    request<Campaign>(`/api/v1/campaigns/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  deleteCampaign: (id: number) =>
    request<void>(`/api/v1/campaigns/${id}`, {
      method: "DELETE",
    }),

  getCampaignAnalytics: (id: number) =>
    request<any>(`/api/v1/campaigns/${id}/analytics`),

  getCampaignMetrics: (id: number) =>
    request<any[]>(`/api/v1/campaigns/${id}/metrics`),

  getAnalyticsOverview: () =>
    request<CampaignOverview>(
      "/api/v1/campaigns/analytics/overview"
    ),

  importMetrics: (id: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return request<any>(
      `/api/v1/campaigns/${id}/metrics/import`,
      {
        method: "POST",
        body: formData,
      }
    );
  },
};
