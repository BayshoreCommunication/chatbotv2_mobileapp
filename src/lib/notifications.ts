import { api, ApiResult } from "@/lib/api";

export type NotificationType =
  | "chat_started"
  | "lead_captured"
  | "subscription_ending"
  | "subscription_canceled"
  | "payment_failed";

export type Notification = {
  id: string;
  company_id: string;
  type: NotificationType;
  title: string;
  message: string;
  lead_id: string | null;
  session_id: string | null;
  is_read: boolean;
  created_at: string;
};

// These endpoints derive the company from the JWT (Authorization header),
// unlike the dashboard endpoints — token is required here.

export function getNotifications(token: string): Promise<ApiResult<Notification[]>> {
  return api<Notification[]>("/api/v1/notifications/", { token });
}

export function getUnreadNotificationCount(
  token: string,
): Promise<ApiResult<{ count: number }>> {
  return api<{ count: number }>("/api/v1/notifications/unread-count", { token });
}

export function markAllNotificationsRead(
  token: string,
): Promise<ApiResult<{ modified: number }>> {
  return api<{ modified: number }>("/api/v1/notifications/read-all", {
    method: "POST",
    token,
  });
}
