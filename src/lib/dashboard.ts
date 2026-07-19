import { api, ApiResult } from "@/lib/api";

export type DashboardSummary = {
  total_sessions: number;
  total_messages: number;
  total_leads: number;
  total_train_runs: number;
  entries_stored: number;
  pages_crawled: number;
  kb_score: number;
  last_trained: string | null;
  deltas: {
    sessions_pct: number;
    leads_pct: number;
  };
};

export type ChartBucket = {
  label: string;
  sessions: number;
  messages: number;
  leads: number;
  visitors: number;
};

export type VisitorStats = {
  total_visitors: number;
  new_visitors_30d: number;
  returning_visitors: number;
};

export type RecentSession = {
  session_id: string;
  lead_name: string | null;
  lead_captured: boolean;
  exchange_count: number;
  last_message: string;
  updated_at: string | null;
};

export type LeadCategory = {
  category: string;
  count: number;
};

// These endpoints take company_id directly in the path — no Authorization
// header required (same backend convention as the web dashboard's actions).

export function getDashboardSummary(companyId: string): Promise<ApiResult<DashboardSummary>> {
  return api<DashboardSummary>(`/api/v1/dashboard/${companyId}/summary`);
}

export function getDashboardChart(
  companyId: string,
  granularity: "weekly" | "monthly" = "monthly",
  periods = 12,
  yearOffset = 0,
): Promise<ApiResult<ChartBucket[]>> {
  return api<ChartBucket[]>(
    `/api/v1/dashboard/${companyId}/chart?granularity=${granularity}&periods=${periods}&year_offset=${yearOffset}`,
  );
}

export function getDashboardVisitors(companyId: string): Promise<ApiResult<VisitorStats>> {
  return api<VisitorStats>(`/api/v1/dashboard/${companyId}/visitors`);
}

export function getDashboardRecentSessions(
  companyId: string,
  limit = 5,
): Promise<ApiResult<RecentSession[]>> {
  return api<RecentSession[]>(`/api/v1/dashboard/${companyId}/recent-sessions?limit=${limit}`);
}

export function getDashboardLeadCategories(
  companyId: string,
  limit = 8,
): Promise<ApiResult<LeadCategory[]>> {
  return api<LeadCategory[]>(`/api/v1/dashboard/${companyId}/lead-categories?limit=${limit}`);
}
