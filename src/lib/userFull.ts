import { api, ApiResult } from "@/lib/api";

export type UserFull = {
  id: string;
  company_name: string;
  company_type: string;
  company_website: string | null;
  email: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  is_subscribed: boolean;
  has_paid_subscription: boolean;
  subscription_type: string;
  subscription_start_date: string | null;
  subscription_end_date: string | null;
  created_at: string;
  updated_at: string;
};

// GET /api/v1/users/{id} — no auth enforced server-side, but we send the
// token anyway in case that changes; same convention as the web dashboard.
export function getUserFullDetails(token: string, userId: string): Promise<ApiResult<UserFull>> {
  return api<UserFull>(`/api/v1/users/${userId}`, { token });
}
