import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Appointment = {
  date: string;
  time?: string;
  company?: string;
  result?: string;
};

type Schedule = Appointment & { subSchedules?: Appointment[] };
type CompanyRow = { name: string; count: number; latestDate: string; index: number; results: string[] };

const resultLabel = (result: string) => {
  if (result === "通過") return "通過";
  if (result === "合格") return "合格";
  if (result === "不合格") return "不合格";
  return result;
};

export default function ApplicantListScreen() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.getItem("schedule")
        .then((stored) => {
          const parsed: unknown = stored ? JSON.parse(stored) : [];
          if (active) setSchedules(Array.isArray(parsed) ? parsed : []);
        })
        .catch((error) => console.error("応募先一覧を読み込めませんでした", error))
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const companies = useMemo(() => {
    const grouped = new Map<string, CompanyRow>();
    schedules.forEach((schedule, index) => {
      const appointments = [schedule, ...(schedule.subSchedules ?? [])];
      const names = new Set(appointments.map((event) => event.company || schedule.company).filter((name): name is string => Boolean(name?.trim())));
      names.forEach((name) => {
        const events = appointments.filter((event) => (event.company || schedule.company)?.trim() === name);
        const current = grouped.get(name) ?? { name, count: 0, latestDate: "", index, results: [] };
        current.count += events.length;
        current.latestDate = events.map((event) => event.date).sort().at(-1) ?? current.latestDate;
        current.index = index;
        current.results = [...new Set([...current.results, ...events.map((event) => event.result).filter((value): value is string => Boolean(value))])];
        grouped.set(name, current);
      });
    });
    return [...grouped.values()].sort((a, b) => b.latestDate.localeCompare(a.latestDate));
  }, [schedules]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View>;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[styles.content, companies.length === 0 && styles.emptyContent]}
      data={companies}
      keyExtractor={(item) => item.name}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>応募先一覧</Text>
          <Text style={styles.subtitle}>企業ごとの面接予定と選考結果をまとめています。</Text>
          <Text style={styles.count}>{companies.length}社</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>応募先の記録がありません</Text>
          <Text style={styles.subtitle}>予定を登録すると、企業ごとに面接や選考の履歴を確認できます。</Text>
          <Pressable style={styles.addButton} onPress={() => router.push("/select_top1")}>
            <Text style={styles.addButtonText}>最初の予定を登録する</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => router.push({ pathname: "/edit_detail", params: { index: String(item.index) } })}
          accessibilityRole="button"
          accessibilityLabel={`${item.name}の選考記録を開く`}
        >
          <View style={styles.cardHeading}>
            <Text style={styles.companyName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.chevron}>›</Text>
          </View>
          <Text style={styles.meta}>{item.count}件の予定・記録　最終更新 {item.latestDate || "日付なし"}</Text>
          <View style={styles.badges}>
            {item.results.length ? item.results.map((result) => (
              <Text key={result} style={[styles.badge, result === "合格" && styles.offerBadge]}>{resultLabel(result)}</Text>
            )) : <Text style={styles.pending}>選考中・結果待ち</Text>}
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 18, paddingBottom: 32 },
  emptyContent: { flexGrow: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc" },
  header: { marginBottom: 16 },
  title: { color: "#0f172a", fontSize: 28, fontWeight: "700" },
  subtitle: { color: "#64748b", fontSize: 14, lineHeight: 21, marginTop: 6 },
  count: { color: "#2563eb", fontSize: 13, fontWeight: "700", marginTop: 12 },
  card: { backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0", padding: 16, marginBottom: 10 },
  cardHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  companyName: { flex: 1, color: "#0f172a", fontSize: 17, fontWeight: "700" },
  chevron: { color: "#94a3b8", fontSize: 26, marginLeft: 8 },
  meta: { color: "#64748b", fontSize: 13, marginTop: 7 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 11 },
  badge: { overflow: "hidden", color: "#166534", backgroundColor: "#f0fdf4", borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5, fontSize: 12 },
  offerBadge: { color: "#1d4ed8", backgroundColor: "#eff6ff" },
  pending: { color: "#92400e", backgroundColor: "#fffbeb", overflow: "hidden", borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5, fontSize: 12 },
  emptyCard: { alignItems: "flex-start", backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0", padding: 18, marginTop: 10 },
  emptyTitle: { color: "#0f172a", fontSize: 17, fontWeight: "700" },
  addButton: { backgroundColor: "#2563eb", borderRadius: 10, paddingVertical: 11, paddingHorizontal: 15, marginTop: 14 },
  addButtonText: { color: "#fff", fontWeight: "700" },
});
