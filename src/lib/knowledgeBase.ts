import { api, ApiResult } from "@/lib/api";
import { MissingInfoItem, TrainStatus } from "@/components/trainAi/types";

export type FillMissingItem = {
  key: string;
  label: string;
  content: string;
};

export type FillMissingResult = {
  message: string;
  entries_added: number;
  remaining_missing: MissingInfoItem[];
};

export type TrainResult = {
  message: string;
  company_id: string;
  pages_crawled: number;
  search_results: number;
  entries_stored: number;
  quality_score: number;
  categories: string[];
  last_updated: string;
  missing_info: MissingInfoItem[];
};

export function getKnowledgeStatus(token: string, companyId: string): Promise<ApiResult<TrainStatus>> {
  return api<TrainStatus>(`/api/v1/knowledge/status/${companyId}`, { token });
}

export function getMissingInfo(
  token: string,
  companyId: string,
): Promise<ApiResult<{ missing_info: MissingInfoItem[] }>> {
  return api<{ missing_info: MissingInfoItem[] }>(`/api/v1/knowledge/missing-info/${companyId}`, { token });
}

export function fillMissingInfo(
  token: string,
  companyId: string,
  items: FillMissingItem[],
): Promise<ApiResult<FillMissingResult>> {
  return api<FillMissingResult>(`/api/v1/knowledge/fill-missing/${companyId}`, {
    method: "POST",
    token,
    body: { items },
  });
}

// Training can take 60-120s on a large site — give it up to 10 minutes
// before giving up, same as the web dashboard.
const TRAIN_TIMEOUT_MS = 10 * 60 * 1000;

export function trainKnowledgeBase(
  token: string,
  companyId: string,
  websiteUrl: string,
  companyName: string,
  companyType: string,
): Promise<ApiResult<TrainResult>> {
  return api<TrainResult>(`/api/v1/knowledge/train/${companyId}`, {
    method: "POST",
    token,
    timeoutMs: TRAIN_TIMEOUT_MS,
    body: {
      website_url: websiteUrl,
      company_name: companyName,
      company_type: companyType,
    },
  });
}
