export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  timestamp: string | null;
  source?: "human" | "ai";
};

export type ChatSession = {
  session_id: string;
  lead_name: string | null;
  lead_captured: boolean;
  lead_phone: string | null;
  lead_email: string | null;
  created_at: string;
  updated_at: string;
  exchange_count: number;
  messages: ChatMessage[];
};
