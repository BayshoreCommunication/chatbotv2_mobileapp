import { api, ApiResult } from "@/lib/api";

export type SubscriptionStatus = {
  payment_amount: number;
};

// No Authorization header required — same backend convention as the other
// company_id-in-path dashboard endpoints.
export function getSubscriptionStatus(companyId: string): Promise<ApiResult<SubscriptionStatus>> {
  return api<SubscriptionStatus>(`/api/v1/subscription/${companyId}`);
}
