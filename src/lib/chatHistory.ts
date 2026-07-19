import { api, ApiResult } from "@/lib/api";
import { ChatSession } from "@/components/chatHistory/types";

export type ConversationHistoryResponse = {
  company_id: string;
  total_sessions: number;
  limit: number;
  offset: number;
  sessions: ChatSession[];
};

export type SimpleResult = {
  ok: boolean;
  timestamp?: string;
};

// These three endpoints mirror the web dashboard's app/actions/conversationHistory.ts
// exactly — same paths, same auth (Bearer token, company_id ownership enforced
// server-side via _require_dashboard_auth).

export function getChatHistory(
  companyId: string,
  token: string,
  limit = 50,
  offset = 0,
): Promise<ApiResult<ConversationHistoryResponse>> {
  return api<ConversationHistoryResponse>(
    `/api/v1/chat/${companyId}/history?limit=${limit}&offset=${offset}`,
    { token },
  );
}

export async function toggleTakeover(
  companyId: string,
  sessionId: string,
  active: boolean,
  token: string,
): Promise<ApiResult<{ ok: boolean; human_takeover: boolean }>> {
  return api<{ ok: boolean; human_takeover: boolean }>(
    `/api/v1/chat/${companyId}/${sessionId}/takeover`,
    { method: "PATCH", body: { active }, token },
  );
}

export async function sendOwnerReply(
  companyId: string,
  sessionId: string,
  content: string,
  token: string,
): Promise<ApiResult<{ ok: boolean; timestamp: string }>> {
  return api<{ ok: boolean; timestamp: string }>(
    `/api/v1/chat/${companyId}/${sessionId}/owner-reply`,
    { method: "POST", body: { content }, token },
  );
}
