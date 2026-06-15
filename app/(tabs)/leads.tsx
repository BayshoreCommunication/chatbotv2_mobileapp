import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { LeadsView } from "@/components/leads/LeadsView";

export default function LeadsScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <LeadsView />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
});
