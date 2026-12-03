import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ScheduleActionsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>予定の管理</Text>
      <Text style={styles.description}>面接や選考の予定を追加するか、登録済みの記録を編集できます。</Text>
      <Pressable style={styles.addButton} onPress={() => router.push("/add")}>
        <Text style={styles.buttonTitle}>＋　予定を追加</Text>
        <Text style={styles.buttonDescription}>新しい応募先や面接を登録します</Text>
      </Pressable>
      <Pressable style={styles.editButton} onPress={() => router.push("/edit")}>
        <Text style={styles.secondaryTitle}>記録を編集</Text>
        <Text style={styles.secondaryDescription}>面接結果や次の選考予定を更新します</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 22, backgroundColor: "#f8fafc" },
  title: { color: "#0f172a", fontSize: 28, fontWeight: "800" },
  description: { color: "#64748b", fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 22 },
  addButton: { backgroundColor: "#2563eb", borderRadius: 15, padding: 19, marginBottom: 12 },
  editButton: { backgroundColor: "#fff", borderColor: "#cbd5e1", borderWidth: 1, borderRadius: 15, padding: 19 },
  buttonTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  buttonDescription: { color: "#dbeafe", fontSize: 14, marginTop: 6 },
  secondaryTitle: { color: "#0f172a", fontSize: 18, fontWeight: "700" },
  secondaryDescription: { color: "#64748b", fontSize: 14, marginTop: 6 },
});
