import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { useTheme } from "@/theme";
import { useAuth } from "@/store/AuthContext";
import { ChatConversationView } from "@/components/chatHistory/ChatConversationView";
import { ChatSessionList } from "@/components/chatHistory/ChatSessionList";
import { ChatSession } from "@/components/chatHistory/types";
import {
  getChatHistory,
  sendOwnerReply,
  toggleTakeover,
} from "@/lib/chatHistory";
import { useDashboardChatSocket } from "@/lib/useDashboardChatSocket";

export default function ChatScreen() {
  const { colors } = useTheme();
  const { user, accessToken } = useAuth();
  const companyId = user?.id ?? null;

  const [fetchedSessions, setFetchedSessions] = useState<ChatSession[]>([]);
  // Sessions touched by live websocket activity since the last fetch — merged
  // on top of fetchedSessions, mirroring the web dashboard's liveSessions map.
  const [liveSessions, setLiveSessions] = useState<Record<string, ChatSession>>({});
  const [typingSessionId, setTypingSessionId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const hasLoadedOnceRef = useRef(false);
  const { sessionId: deepLinkSessionId } = useLocalSearchParams<{ sessionId?: string }>();

  const loadHistory = useCallback(async () => {
    if (!companyId || !accessToken) return;
    const res = await getChatHistory(companyId, accessToken, 50, 0);
    if (res.ok) setFetchedSessions(res.data.sessions);
  }, [companyId, accessToken]);

  useEffect(() => {
    (async () => {
      await loadHistory();
      hasLoadedOnceRef.current = true;
      setLoading(false);
    })();
  }, [loadHistory]);

  const sessions = useMemo(() => {
    const live = Object.values(liveSessions).filter(
      (s) => !fetchedSessions.some((f) => f.session_id === s.session_id),
    );
    // Apply live message updates onto fetched sessions that already exist.
    const merged = fetchedSessions.map((f) => {
      const live2 = liveSessions[f.session_id];
      return live2 ? { ...f, updated_at: live2.updated_at, messages: live2.messages } : f;
    });
    return [...live, ...merged];
  }, [fetchedSessions, liveSessions]);

  // Opened via a tapped "new chat" push notification (?sessionId=...) — open
  // that conversation once it is in the list.
  // Only once per link, so live updates don't reopen it after the user goes back.
  const openedDeepLinkRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkSessionId || openedDeepLinkRef.current === deepLinkSessionId) return;
    if (sessions.some((s) => s.session_id === deepLinkSessionId)) {
      openedDeepLinkRef.current = deepLinkSessionId;
      setSelectedSessionId(deepLinkSessionId);
    }
  }, [deepLinkSessionId, sessions]);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.session_id === selectedSessionId) ?? null,
    [sessions, selectedSessionId],
  );

  const handleActivity = useCallback(
    (sessionId: string, role: string, content: string, timestamp: string | null) => {
      const now = timestamp ?? new Date().toISOString();
      if (role === "assistant") setTypingSessionId((cur) => (cur === sessionId ? null : cur));

      setLiveSessions((prev) => {
        const base =
          prev[sessionId] ?? fetchedSessions.find((f) => f.session_id === sessionId);
        if (base) {
          const msgs = base.messages;
          const newTs = timestamp ? new Date(timestamp).getTime() : 0;
          const alreadyAdded = msgs.some((m) => {
            if (m.role !== role || m.content !== content) return false;
            if (!m.timestamp) return false;
            return Math.abs(new Date(m.timestamp).getTime() - newTs) < 30_000;
          });
          return {
            ...prev,
            [sessionId]: {
              ...base,
              updated_at: now,
              messages: alreadyAdded
                ? msgs
                : [...msgs, { role: role as "user" | "assistant", content, timestamp }],
            },
          };
        }
        return {
          ...prev,
          [sessionId]: {
            session_id: sessionId,
            exchange_count: 1,
            lead_captured: false,
            lead_name: null,
            lead_phone: null,
            lead_email: null,
            created_at: now,
            updated_at: now,
            messages: [{ role: role as "user" | "assistant", content, timestamp }],
          },
        };
      });
    },
    [fetchedSessions],
  );

  const handleTypingStart = useCallback((sessionId: string) => {
    setTypingSessionId(sessionId);
  }, []);

  useDashboardChatSocket(companyId, handleActivity, handleTypingStart);

  const handleToggleTakeover = useCallback(
    async (sessionId: string, active: boolean) => {
      if (!companyId || !accessToken) return false;
      const res = await toggleTakeover(companyId, sessionId, active, accessToken);
      return res.ok;
    },
    [companyId, accessToken],
  );

  const handleSendOwnerReply = useCallback(
    async (sessionId: string, content: string) => {
      if (!companyId || !accessToken) return { ok: false as const };
      const res = await sendOwnerReply(companyId, sessionId, content, accessToken);
      if (!res.ok) return { ok: false as const };
      return { ok: true as const, timestamp: res.data.timestamp };
    },
    [companyId, accessToken],
  );

  if (selectedSession) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
        <Animated.View key="conversation" entering={FadeInRight.duration(260)} style={s.safe}>
          <ChatConversationView
            session={selectedSession}
            isAiTyping={typingSessionId === selectedSession.session_id}
            onBack={() => setSelectedSessionId(null)}
            onToggleTakeover={handleToggleTakeover}
            onSendOwnerReply={handleSendOwnerReply}
          />
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <Animated.View key="list" entering={FadeIn.duration(220)} style={s.safe}>
        <ChatSessionList
          sessions={sessions}
          selectedSessionId={selectedSessionId}
          onSelect={setSelectedSessionId}
          onRefresh={loadHistory}
          loading={loading}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
});
