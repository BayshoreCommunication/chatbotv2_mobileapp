import { api, ApiResult } from "@/lib/api";

export type LeadNotificationEmail = {
  id: string;
  email: string;
  verified: boolean;
  created_at: string;
};

/** Invited by link, not confirmed yet — no lead emails go here until it is. */
export type LeadNotificationPending = {
  id: string;
  email: string;
  expires_at: string;
  sent_at: string;
};

export type LeadNotificationSettings = {
  /** False when the company isn't on a Professional or Advanced plan. */
  available: boolean;
  owner_email: string;
  emails: LeadNotificationEmail[];
  pending: LeadNotificationPending[];
  max_emails: number;
};

const base = (companyId: string) => `/api/v1/lead-notifications/${companyId}`;

export function getLeadNotificationSettings(
  token: string,
  companyId: string,
): Promise<ApiResult<LeadNotificationSettings>> {
  return api<LeadNotificationSettings>(base(companyId), { token });
}

/** "Add": emails the address a confirmation link. It's pending until opened. */
export function inviteLeadNotificationEmail(
  token: string,
  companyId: string,
  email: string,
): Promise<ApiResult<LeadNotificationPending>> {
  return api<LeadNotificationPending>(`${base(companyId)}/emails/invite`, {
    method: "POST",
    token,
    body: { email },
  });
}

/** Withdraw an invite before it's confirmed — its link stops working. */
export function cancelLeadNotificationInvite(
  token: string,
  companyId: string,
  id: string,
): Promise<ApiResult<null>> {
  return api<null>(`${base(companyId)}/pending/${id}`, { method: "DELETE", token });
}

export function removeLeadNotificationEmail(
  token: string,
  companyId: string,
  id: string,
): Promise<ApiResult<null>> {
  return api<null>(`${base(companyId)}/emails/${id}`, { method: "DELETE", token });
}
