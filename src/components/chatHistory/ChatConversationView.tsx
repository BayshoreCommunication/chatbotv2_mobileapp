import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTabBarVisibility } from "@/store/TabBarVisibilityContext";
import { useTheme } from "@/theme";
import Reanimated, { FadeIn, FadeOut } from "react-native-reanimated";
import { listLayout, PressableScale, rowEntering, rowExiting } from "@/components/motion";
import { ChevronLeftIcon, SendIcon } from "./icons";
import { ChatMessage, ChatSession } from "./types";

function getTitle(session: ChatSession): string {
  if (session.lead_captured && session.lead_name?.trim()) return session.lead_name.trim();
  return session.session_id;
}

function formatTimestamp(value: string | null): string {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function TypingDot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(y, { toValue: -4, duration: 250, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.delay(500 - delay),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [delay, y]);

  return (
    <Animated.View
      style={[s.typingDot, { backgroundColor: colors.textMuted, transform: [{ translateY: y }] }]}
    />
  );
}

export function ChatConversationView({
  session,
  isAiTyping,
  onBack,
  onToggleTakeover,
  onSendOwnerReply,
}: {
  session: ChatSession;
  isAiTyping: boolean;
  onBack: () => void;
  onToggleTakeover: (sessionId: string, active: boolean) => Promise<boolean>;
  onSendOwnerReply: (
    sessionId: string,
    content: string,
  ) => Promise<{ ok: boolean; timestamp?: string }>;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { setHidden } = useTabBarVisibility();
  const [isTakeover, setIsTakeover] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [replyText, setReplyText] = useState("");
  // Owner-sent replies aren't echoed back over the dashboard websocket, so we
  // track them locally and append to the real session messages for display.
  const [localOwnerMessages, setLocalOwnerMessages] = useState<ChatMessage[]>([]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    setHidden(isTakeover);
    return () => setHidden(false);
  }, [isTakeover, setHidden]);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Reset per-session local state when switching conversations
  useEffect(() => {
    setLocalOwnerMessages([]);
    setIsTakeover(false);
    setReplyText("");
  }, [session.session_id]);

  const messages = useMemo<ChatMessage[]>(
    () => [...session.messages, ...localOwnerMessages],
    [session.messages, localOwnerMessages],
  );
  // Messages already there when the chat opened don't animate; new ones do.
  const initialCount = useRef(messages.length);

  const title = getTitle(session);
  const canSend = replyText.trim().length > 0 && !isSending;
  const inputBottomSpace = keyboardVisible ? 10 : Math.max(insets.bottom, 6);

  const handleToggleTakeover = async () => {
    const next = !isTakeover;
    const ok = await onToggleTakeover(session.session_id, next);
    if (ok) setIsTakeover(next);
  };

  const handleSend = async () => {
    if (!canSend) return;
    const content = replyText.trim();
    setReplyText("");
    setIsSending(true);
    const result = await onSendOwnerReply(session.session_id, content);
    if (result.ok) {
      setLocalOwnerMessages((prev) => [
        ...prev,
        { role: "assistant", content, timestamp: result.timestamp ?? new Date().toISOString(), source: "human" },
      ]);
    } else {
      setReplyText(content);
    }
    setIsSending(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[s.header, { borderBottomColor: colors.border }]}>
        <PressableScale onPress={onBack} scaleTo={0.85} style={s.backBtn} hitSlop={8} accessibilityLabel="Back">
          <ChevronLeftIcon color={colors.text} />
        </PressableScale>
        <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}>
          <Text style={[s.avatarText, { color: colors.primary }]}>{title.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={s.headerInfo}>
          <Text style={[s.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {isTakeover && (
            <Text style={[s.takeoverLabel, { color: colors.warning }]}>Human takeover active</Text>
          )}
        </View>
        <PressableScale
          onPress={handleToggleTakeover}
          scaleTo={0.94}
          style={[
            s.takeoverBtn,
            { backgroundColor: isTakeover ? colors.warning + "22" : colors.surface },
          ]}
        >
          <View style={[s.takeoverDot, { backgroundColor: isTakeover ? colors.warning : colors.textMuted }]} />
          <Text style={[s.takeoverBtnText, { color: isTakeover ? colors.warning : colors.text }]}>
            {isTakeover ? "Release" : "Take Over"}
          </Text>
        </PressableScale>
      </View>

      {/* Takeover banner */}
      {isTakeover && (
        <Reanimated.View
          entering={rowEntering}
          exiting={rowExiting}
          style={[s.banner, { backgroundColor: colors.warning + "1A", borderBottomColor: colors.border }]}
        >
          <View style={[s.bannerDot, { backgroundColor: colors.warning }]} />
          <Text style={[s.bannerText, { color: colors.warning }]}>
            AI is paused. You are replying as the owner.
          </Text>
        </Reanimated.View>
      )}

      {/* Messages */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.messages} showsVerticalScrollIndicator={false}>
        {messages.map((msg, i) => {
          const isAssistant = msg.role === "assistant";
          return (
            <Reanimated.View
              key={i}
              // Only messages that arrive while the chat is open slide in.
              entering={i >= initialCount.current ? rowEntering : undefined}
              layout={listLayout}
              style={[s.msgRow, isAssistant ? s.msgRowRight : s.msgRowLeft]}
            >
              <View
                style={[
                  s.bubble,
                  isAssistant
                    ? [s.assistantBubble, { backgroundColor: colors.surface, borderColor: colors.border }]
                    : [s.userBubble, { backgroundColor: colors.primary }],
                ]}
              >
                <Text style={[s.bubbleText, { color: isAssistant ? colors.text : colors.primaryText }]}>{msg.content}</Text>
              </View>
              <View style={[s.metaRow, isAssistant ? s.metaRowRight : s.metaRowLeft]}>
                <Text style={[s.metaTime, { color: colors.textMuted }]}>{formatTimestamp(msg.timestamp)}</Text>
                {isAssistant && (
                  <View
                    style={[
                      s.badge,
                      { backgroundColor: msg.source === "human" ? colors.warning + "22" : colors.primaryLight },
                    ]}
                  >
                    <Text style={[s.badgeText, { color: msg.source === "human" ? colors.warning : colors.primary }]}>
                      {msg.source === "human" ? "You" : "AI"}
                    </Text>
                  </View>
                )}
              </View>
            </Reanimated.View>
          );
        })}
        {messages.length === 0 && (
          <Text style={[s.emptyText, { color: colors.textMuted }]}>No messages in this session.</Text>
        )}

        {/* AI typing indicator */}
        {isAiTyping && (
          <Reanimated.View
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(140)}
            style={[s.msgRow, s.msgRowRight]}
          >
            <View style={[s.bubble, s.assistantBubble, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: "row", gap: 4 }]}>
              <TypingDot delay={0} />
              <TypingDot delay={150} />
              <TypingDot delay={300} />
            </View>
          </Reanimated.View>
        )}
      </ScrollView>

      {/* Reply input — only while Take Over is active */}
      {isTakeover && (
        <Reanimated.View
          entering={rowEntering}
          exiting={rowExiting}
          style={[s.inputBar, { borderTopColor: colors.border, paddingBottom: inputBottomSpace }]}
        >
          <TextInput
            value={replyText}
            onChangeText={setReplyText}
            placeholder="Type your reply…"
            placeholderTextColor={colors.textMuted}
            style={[s.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
            multiline
            textAlignVertical="top"
            editable={!isSending}
          />
          <PressableScale
            onPress={handleSend}
            disabled={!canSend}
            scaleTo={0.86}
            accessibilityLabel="Send reply"
            style={[s.sendBtn, { backgroundColor: canSend ? colors.primary : colors.border }]}
          >
            <SendIcon color={colors.primaryText} />
          </PressableScale>
        </Reanimated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 2 },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 14, fontWeight: "800" },
  headerInfo: { flex: 1 },
  title: { fontSize: 15, fontWeight: "800" },
  takeoverLabel: { fontSize: 11, fontWeight: "600", marginTop: 2 },

  takeoverBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  takeoverDot: { width: 7, height: 7, borderRadius: 4 },
  takeoverBtnText: { fontSize: 12, fontWeight: "700" },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  bannerDot: { width: 6, height: 6, borderRadius: 3 },
  bannerText: { fontSize: 11, flex: 1 },

  messages: { padding: 16, gap: 14 },
  msgRow: { gap: 4 },
  msgRowLeft: { alignItems: "flex-start" },
  msgRowRight: { alignItems: "flex-end" },

  bubble: { maxWidth: "80%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { borderBottomLeftRadius: 4 },
  assistantBubble: { borderBottomRightRadius: 4, borderWidth: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  typingDot: { width: 7, height: 7, borderRadius: 3.5 },

  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaRowLeft: { alignSelf: "flex-start" },
  metaRowRight: { alignSelf: "flex-end" },
  metaTime: { fontSize: 10 },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { fontSize: 10, fontWeight: "700" },

  emptyText: { fontSize: 13, textAlign: "center", marginTop: 40 },

  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  input: {
    letterSpacing: 0,
    flex: 1,
    fontSize: 14,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 42,
    maxHeight: 120,
  },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
});
