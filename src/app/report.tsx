import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Appointment = {
  date: string;
  time?: string;
  company?: string;
  step?: string;
  result?: string;
};

type Schedule = Appointment & {
  subSchedules?: Appointment[];
};

type EventRow = Appointment & { parentIndex: number };

const stepNames: Record<string, string> = {
  webtest: "Webテスト",
  tekisei: "適性検査",
  first: "一次面接",
  second: "二次面接",
  third: "三次面接",
  final: "最終面接",
  result: "結果",
  intern: "インターン",
  training: "研修",
};

const localDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

export default function SelectionStatusScreen() {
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
        .catch((error) => console.error("選考状況を読み込めませんでした", error))
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const events = useMemo<EventRow[]>(
    () =>
      schedules.flatMap((schedule, parentIndex) => [
        { ...schedule, parentIndex },
        ...(schedule.subSchedules ?? []).map((sub) => ({
          ...sub,
          company: sub.company || schedule.company,
          parentIndex,
        })),
      ]),
    [schedules],
  );

  const today = localDate();
  const upcoming = events
    .filter((event) => event.date >= today && !event.result)
    .sort((a, b) => `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`))
    .slice(0, 6);
  const outcomes = events.filter((event) => event.result);
  const offers = outcomes.filter((event) => event.result === "合格").length;
  const activeCompanies = new Set(
    events.filter((event) => !event.result).map((event) => event.company).filter(Boolean),
  ).size;

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>選考状況</Text>
      <Text style={styles.description}>登録した面接・選考の記録から、現在の進み具合を確認できます。</Text>

      <View style={styles.statsRow}>
        <StatCard label="応募先" value={String(new Set(events.map((event) => event.company).filter(Boolean)).size)} />
        <StatCard label="結果待ち" value={String(activeCompanies)} />
        <StatCard label="内定" value={String(offers)} />
      </View>

      <Text style={styles.sectionTitle}>次の予定</Text>
      {upcoming.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>予定はありません</Text>
          <Text style={styles.muted}>予定を追加すると、ここに次の面接や選考が表示されます。</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.push("/select_top1")}>
            <Text style={styles.primaryButtonText}>予定を追加する</Text>
          </Pressable>
        </View>
      ) : (
        upcoming.map((event, index) => (
          <Pressable
            key={`${event.parentIndex}-${event.date}-${event.time}-${index}`}
            style={styles.eventCard}
            onPress={() => router.push({ pathname: "/edit_detail", params: { index: String(event.parentIndex) } })}
          >
            <View style={styles.eventTopRow}>
              <Text style={styles.eventDate}>{event.date} {event.time ?? ""}</Text>
              <Text style={styles.stageBadge}>{stepNames[event.step ?? ""] ?? event.step ?? "選考"}</Text>
            </View>
            <Text style={styles.company}>{event.company || "応募先未設定"}</Text>
            <Text style={styles.muted}>タップして記録を確認・編集</Text>
          </Pressable>
        ))
      )}

      <Text style={styles.sectionTitle}>結果の内訳</Text>
      <View style={styles.outcomeCard}>
        <OutcomeRow label="通過" count={outcomes.filter((event) => event.result === "通過").length} color="#15803d" />
        <OutcomeRow label="合格" count={offers} color="#2563eb" />
        <OutcomeRow label="不合格" count={outcomes.filter((event) => event.result === "不合格").length} color="#b91c1c" />
        <OutcomeRow label="その他の結果" count={outcomes.filter((event) => !["通過", "合格", "不合格"].includes(event.result ?? "")).length} color="#64748b" />
      </View>

      <Pressable style={styles.secondaryButton} onPress={() => router.push("/report_list")}>
        <Text style={styles.secondaryButtonText}>応募先一覧を見る</Text>
      </Pressable>
    </ScrollView>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return <View style={styles.statCard}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function OutcomeRow({ label, count, color }: { label: string; count: number; color: string }) {
  return <View style={styles.outcomeRow}><Text style={[styles.outcomeLabel, { color }]}>{label}</Text><Text style={styles.outcomeCount}>{count}件</Text></View>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#f8fafc" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  heading: { color: "#0f172a", fontSize: 28, fontWeight: "700" },
  description: { color: "#64748b", fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 18 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  statValue: { color: "#1d4ed8", fontSize: 24, fontWeight: "700" },
  statLabel: { color: "#64748b", fontSize: 12, marginTop: 4 },
  sectionTitle: { color: "#0f172a", fontSize: 19, fontWeight: "700", marginTop: 24, marginBottom: 10 },
  eventCard: { backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  eventTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  eventDate: { color: "#334155", fontWeight: "600" },
  stageBadge: { overflow: "hidden", color: "#1d4ed8", backgroundColor: "#eff6ff", paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, fontSize: 12 },
  company: { color: "#0f172a", fontSize: 17, fontWeight: "700", marginTop: 10 },
  muted: { color: "#64748b", fontSize: 13, marginTop: 5 },
  emptyCard: { alignItems: "flex-start", backgroundColor: "#fff", padding: 18, borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  emptyTitle: { color: "#0f172a", fontSize: 17, fontWeight: "700" },
  primaryButton: { marginTop: 14, borderRadius: 10, backgroundColor: "#2563eb", paddingHorizontal: 16, paddingVertical: 11 },
  primaryButtonText: { color: "#fff", fontWeight: "700" },
  outcomeCard: { backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 16, borderWidth: 1, borderColor: "#e2e8f0" },
  outcomeRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  outcomeLabel: { fontWeight: "600" },
  outcomeCount: { color: "#334155", fontWeight: "700" },
  secondaryButton: { marginTop: 20, alignItems: "center", borderRadius: 10, borderWidth: 1, borderColor: "#2563eb", padding: 13 },
  secondaryButtonText: { color: "#1d4ed8", fontWeight: "700" },
});
