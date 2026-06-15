import { useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { ChatConversationView } from "@/components/chatHistory/ChatConversationView";
import { ChatSessionList } from "@/components/chatHistory/ChatSessionList";
import { DEMO_SESSIONS } from "@/components/chatHistory/demoData";

export default function ChatScreen() {
  const { colors } = useTheme();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const selectedSession = DEMO_SESSIONS.find((session) => session.session_id === selectedSessionId) ?? null;

  if (selectedSession) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
        <ChatConversationView session={selectedSession} onBack={() => setSelectedSessionId(null)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <ChatSessionList
        sessions={DEMO_SESSIONS}
        selectedSessionId={selectedSessionId}
        onSelect={setSelectedSessionId}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
});
