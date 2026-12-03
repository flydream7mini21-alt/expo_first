import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Appointment = {
  date: string;
  time: string;
  jobType?: string;
  step: string;
  interviewType?: string;
  company?: string;
  result?: string;
  notes?: string;
};

type Schedule = Appointment & {
  company: string;
  subSchedules?: Appointment[];
  hasExtra?: boolean;
};

const selectionSteps = [
  { label: "二次面接", value: "second" },
  { label: "三次面接", value: "third" },
  { label: "最終面接", value: "final" },
  { label: "Webテスト", value: "webtest" },
  { label: "適性検査", value: "tekisei" },
  { label: "結果確認", value: "result" },
];

const toDateString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export default function AddCompleteScreen() {
  const router = useRouter();
  const { index: indexParam, company } = useLocalSearchParams<{
    index?: string;
    company?: string;
  }>();
  const scheduleIndex = Number(indexParam);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [date, setDate] = useState(toDateString(tomorrow));
  const [time, setTime] = useState("10:00");
  const [step, setStep] = useState("second");
  const [interviewType, setInterviewType] = useState("");
  const [notes, setNotes] = useState("");
  const [savedCount, setSavedCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const saveNextAppointment = async () => {
    if (!Number.isInteger(scheduleIndex) || scheduleIndex < 0) {
      Alert.alert("登録先が見つかりません", "応募先一覧から予定を確認してください。");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      Alert.alert("日時を確認してください", "日付は YYYY-MM-DD、時刻は HH:MM の形式で入力してください。");
      return;
    }

    setSaving(true);
    try {
      const stored = await AsyncStorage.getItem("schedule");
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      const schedules: Schedule[] = Array.isArray(parsed) ? parsed : [];
      const current = schedules[scheduleIndex];
      if (!current) {
        Alert.alert("登録先が見つかりません", "応募先一覧から予定を確認してください。");
        return;
      }

      const nextAppointment: Appointment = {
        date,
        time,
        jobType: current.jobType,
        step,
        interviewType,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      };
      schedules[scheduleIndex] = {
        ...current,
        hasExtra: true,
        subSchedules: [...(current.subSchedules ?? []), nextAppointment],
      };
      await AsyncStorage.setItem("schedule", JSON.stringify(schedules));
      setSavedCount((count) => count + 1);
      setNotes("");
      setInterviewType("");
      const currentStepIndex = selectionSteps.findIndex((item) => item.value === step);
      if (currentStepIndex >= 0 && currentStepIndex < selectionSteps.length - 1) {
        setStep(selectionSteps[currentStepIndex + 1].value);
      }
    } catch (error) {
      console.error("次の選考予定を保存できませんでした", error);
      Alert.alert("保存できませんでした", "入力内容を確認して、もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  };

  const finish = () => {
    if (Number.isInteger(scheduleIndex) && scheduleIndex >= 0) {
      router.replace({ pathname: "/edit_detail", params: { index: String(scheduleIndex) } });
    } else {
      router.replace("/home");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.successIcon}><Text style={styles.check}>✓</Text></View>
      <Text style={styles.title}>応募先を登録しました</Text>
      <Text style={styles.company}>{company || "企業名未設定"}</Text>
      <Text style={styles.description}>続きの選考予定が決まっていれば、ここから任意で追加できます。後から記録を編集して追加することもできます。</Text>

      {savedCount > 0 && (
        <View style={styles.savedNotice}>
          <Text style={styles.savedNoticeTitle}>次の選考を {savedCount} 件追加しました</Text>
          <Text style={styles.savedNoticeText}>続けて別の予定も登録できます。</Text>
        </View>
      )}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>次の選考を追加（任意）</Text>
        <Text style={styles.label}>選考ステップ</Text>
        <View style={styles.picker}>
          <Picker selectedValue={step} onValueChange={setStep}>
            {selectionSteps.map((item) => <Picker.Item key={item.value} label={item.label} value={item.value} />)}
          </Picker>
        </View>

        <Text style={styles.label}>予定日（YYYY-MM-DD）</Text>
        <TextInput value={date} onChangeText={setDate} placeholder="2026-12-01" keyboardType="numbers-and-punctuation" style={styles.input} />
        <Text style={styles.label}>時刻（HH:MM）</Text>
        <TextInput value={time} onChangeText={setTime} placeholder="10:00" keyboardType="numbers-and-punctuation" style={styles.input} />

        <Text style={styles.label}>面接方法</Text>
        <View style={styles.picker}>
          <Picker selectedValue={interviewType} onValueChange={setInterviewType}>
            <Picker.Item label="未定" value="" />
            <Picker.Item label="オンライン" value="zoom" />
            <Picker.Item label="対面" value="face" />
          </Picker>
        </View>

        <Text style={styles.label}>メモ（任意）</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="日時、準備すること、聞きたいことなど"
          multiline
          textAlignVertical="top"
          style={[styles.input, styles.notesInput]}
        />

        <Pressable style={[styles.addButton, saving && styles.disabledButton]} onPress={saveNextAppointment} disabled={saving}>
          <Text style={styles.addButtonText}>{saving ? "保存中…" : "この予定を追加"}</Text>
        </Pressable>
      </View>

      <Pressable style={styles.finishButton} onPress={finish}>
        <Text style={styles.finishButtonText}>{savedCount > 0 ? "追加を終えて記録を確認" : "今回は追加せず記録を確認"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#f8fafc" },
  successIcon: { width: 54, height: 54, alignItems: "center", justifyContent: "center", borderRadius: 27, backgroundColor: "#dcfce7", alignSelf: "center", marginTop: 8 },
  check: { color: "#15803d", fontSize: 30, fontWeight: "700" },
  title: { color: "#0f172a", fontSize: 24, fontWeight: "800", textAlign: "center", marginTop: 14 },
  company: { color: "#2563eb", fontSize: 17, fontWeight: "700", textAlign: "center", marginTop: 6 },
  description: { color: "#64748b", fontSize: 14, lineHeight: 21, marginTop: 12, marginBottom: 18 },
  savedNotice: { backgroundColor: "#eff6ff", borderRadius: 12, padding: 13, marginBottom: 14 },
  savedNoticeTitle: { color: "#1d4ed8", fontSize: 15, fontWeight: "700" },
  savedNoticeText: { color: "#475569", fontSize: 13, marginTop: 4 },
  formCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#e2e8f0" },
  formTitle: { color: "#0f172a", fontSize: 18, fontWeight: "700", marginBottom: 8 },
  label: { color: "#334155", fontSize: 14, fontWeight: "600", marginTop: 13, marginBottom: 6 },
  picker: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 9, overflow: "hidden" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 11, color: "#0f172a", backgroundColor: "#fff", fontSize: 15 },
  notesInput: { minHeight: 92 },
  addButton: { alignItems: "center", borderRadius: 10, backgroundColor: "#2563eb", padding: 14, marginTop: 18 },
  disabledButton: { opacity: 0.55 },
  addButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  finishButton: { alignItems: "center", borderRadius: 10, padding: 14, marginTop: 12, marginBottom: 20 },
  finishButtonText: { color: "#475569", fontSize: 14, fontWeight: "600" },
});
