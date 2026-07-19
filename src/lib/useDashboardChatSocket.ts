import { useEffect, useRef } from "react";
import { config } from "@/constants/config";

const WS_BASE = config.apiUrl.replace(/^https/, "wss").replace(/^http/, "ws");

type ActivityHandler = (
  sessionId: string,
  role: string,
  content: string,
  timestamp: string | null,
) => void;

type TypingHandler = (sessionId: string) => void;

/**
 * Mirrors the web dashboard's ChatHistoryBody websocket logic exactly:
 * connects to the dashboard owner socket for this company, pings every 25s
 * to keep the connection alive, and auto-reconnects 3s after any close.
 */
export function useDashboardChatSocket(
  companyId: string | null,
  onActivity: ActivityHandler,
  onTypingStart: TypingHandler,
) {
  const onActivityRef = useRef(onActivity);
  onActivityRef.current = onActivity;
  const onTypingStartRef = useRef(onTypingStart);
  onTypingStartRef.current = onTypingStart;

  useEffect(() => {
    if (!companyId) return;
    let unmounted = false;
    let ws: WebSocket | null = null;
    let pingInterval: ReturnType<typeof setInterval> | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

    const url = `${WS_BASE}/api/v1/chat/${companyId}/ws`;

    function connect() {
      ws = new WebSocket(url);

      ws.onopen = () => {
        pingInterval = setInterval(() => {
          if (ws?.readyState === WebSocket.OPEN) ws.send("ping");
        }, 25000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "new_message") {
            onActivityRef.current(data.session_id, "user", data.content, data.timestamp ?? null);
          } else if (data.type === "typing_start") {
            onTypingStartRef.current(data.session_id);
          } else if (data.type === "ai_reply") {
            onActivityRef.current(data.session_id, "assistant", data.content, data.timestamp ?? null);
          }
        } catch {}
      };

      ws.onclose = () => {
        if (pingInterval) clearInterval(pingInterval);
        if (!unmounted) reconnectTimeout = setTimeout(connect, 3000);
      };

      ws.onerror = () => ws?.close();
    }

    connect();

    return () => {
      unmounted = true;
      if (pingInterval) clearInterval(pingInterval);
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      ws?.close();
    };
  }, [companyId]);
}
