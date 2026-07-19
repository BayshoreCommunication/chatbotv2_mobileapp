import { api, ApiResult } from "@/lib/api";
import { Lead } from "@/components/leads/types";

export function getLeads(token: string): Promise<ApiResult<Lead[]>> {
  return api<Lead[]>("/api/v1/leads/", { token });
}

export function setLeadContacted(
  token: string,
  leadId: string,
  isContacted: boolean,
): Promise<ApiResult<Lead>> {
  return api<Lead>(`/api/v1/leads/${leadId}/contacted`, {
    method: "POST",
    token,
    body: { is_contacted: isContacted },
  });
}

export function deleteLead(token: string, leadId: string): Promise<ApiResult<null>> {
  return api<null>(`/api/v1/leads/${leadId}`, { method: "DELETE", token });
}
