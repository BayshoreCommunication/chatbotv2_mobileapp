import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TrainAiView } from "@/components/trainAi/TrainAiView";
import { useTheme } from "@/theme";

export default function AiScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <TrainAiView />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
});
