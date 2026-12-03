import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>就職活動をシンプルに記録</Text>
      <Text style={styles.title}>面接・選考ノート</Text>
      <Text style={styles.description}>予定、面接結果、次の選考をまとめて管理できます。</Text>

      <Pressable style={styles.primaryCard} onPress={() => router.push("/select_top1")}>
        <Text style={styles.primaryEyebrow}>予定を登録・編集</Text>
        <Text style={styles.primaryTitle}>面接・選考を記録する</Text>
        <Text style={styles.primaryText}>企業名、日時、選考ステップを追加して、結果や次の予定を残せます。</Text>
        <Text style={styles.primaryAction}>予定の管理へ　›</Text>
      </Pressable>

      <View style={styles.cardsRow}>
        <Pressable style={styles.secondaryCard} onPress={() => router.push("/report")}>
          <Text style={styles.icon}>↗</Text>
          <Text style={styles.cardTitle}>選考状況</Text>
          <Text style={styles.cardText}>次の予定と結果の内訳</Text>
        </Pressable>
        <Pressable style={styles.secondaryCard} onPress={() => router.push("/report_list")}>
          <Text style={styles.icon}>▤</Text>
          <Text style={styles.cardTitle}>応募先一覧</Text>
          <Text style={styles.cardText}>企業ごとの記録と結果</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 22, backgroundColor: "#f8fafc" },
  eyebrow: { color: "#2563eb", fontSize: 14, fontWeight: "700" },
  title: { color: "#0f172a", fontSize: 30, fontWeight: "800", marginTop: 6 },
  description: { color: "#64748b", fontSize: 15, lineHeight: 23, marginTop: 8, marginBottom: 24 },
  primaryCard: { backgroundColor: "#1d4ed8", borderRadius: 18, padding: 21, marginBottom: 14 },
  primaryEyebrow: { color: "#bfdbfe", fontSize: 13, fontWeight: "700" },
  primaryTitle: { color: "#fff", fontSize: 21, fontWeight: "800", marginTop: 8 },
  primaryText: { color: "#dbeafe", fontSize: 14, lineHeight: 21, marginTop: 8 },
  primaryAction: { color: "#fff", fontSize: 15, fontWeight: "700", marginTop: 18 },
  cardsRow: { flexDirection: "row", gap: 12 },
  secondaryCard: { flex: 1, minHeight: 145, justifyContent: "center", backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#e2e8f0", padding: 15 },
  icon: { color: "#2563eb", fontSize: 23, fontWeight: "700", marginBottom: 8 },
  cardTitle: { color: "#0f172a", fontSize: 16, fontWeight: "700" },
  cardText: { color: "#64748b", fontSize: 13, lineHeight: 19, marginTop: 5 },
});
