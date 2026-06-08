import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const SYMPTOMS = [
  { id: "heavy_bleeding", label: "Heavy bleeding", detail: "Soaking >1 pad/hour" },
  { id: "fever", label: "Fever", detail: "Temperature above 38°C" },
  { id: "severe_pain", label: "Severe abdominal pain", detail: "Not relieved by painkillers" },
  { id: "foul_discharge", label: "Foul-smelling discharge", detail: "Unusual odour or colour" },
  { id: "no_bleeding", label: "No bleeding at all", detail: "After medical abortion" },
  { id: "dizziness", label: "Dizziness or fainting", detail: "Feeling faint or collapsing" },
  { id: "chills", label: "Chills or shaking", detail: "Rigors or uncontrolled shaking" },
  { id: "painful_urination", label: "Painful urination", detail: "Burning or difficulty urinating" },
  { id: "vomiting", label: "Persistent vomiting", detail: "Cannot keep fluids down" },
  { id: "rash", label: "Rash or allergic reaction", detail: "Hives or swelling" },
];

type ProcedureType = "medical" | "surgical" | "unknown";
type UrgencyLevel = "expected" | "contact_clinician" | "seek_urgent_care";

interface RedFlagResult {
  level: UrgencyLevel;
  message: string;
  matchedPathways: string[];
  disclaimer: string;
  emergencyContacts: Array<{
    name: string;
    number: string;
    description: string;
    available: string;
  }>;
}

function UrgencyBadge({ level, colors: c }: { level: UrgencyLevel; colors: ReturnType<typeof useColors> }) {
  const config = {
    expected: { label: "Expected", icon: "checkmark-circle" as const, color: c.primary, bg: c.accent },
    contact_clinician: { label: "Contact your clinician", icon: "call" as const, color: c.warning, bg: "#fff8ed" },
    seek_urgent_care: { label: "Seek urgent care", icon: "warning" as const, color: c.destructive, bg: "#fff0f2" },
  }[level];

  return (
    <View style={[urgencyStyles.badge, { backgroundColor: config.bg }]}>
      <Ionicons name={config.icon} size={24} color={config.color} />
      <Text style={[urgencyStyles.label, { color: config.color, fontFamily: "Inter_700Bold" }]}>
        {config.label}
      </Text>
    </View>
  );
}

const urgencyStyles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  label: { fontSize: 18 },
});

export default function RedFlagsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [procedureType, setProcedureType] = useState<ProcedureType>("medical");
  const [daysSince, setDaysSince] = useState<number>(3);
  const [result, setResult] = useState<RedFlagResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setResult(null);
    setError(null);
  };

  const checkSymptoms = async () => {
    if (selected.size === 0) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const baseUrl = domain ? `https://${domain}` : "";

      const res = await fetch(`${baseUrl}/api/redflags/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: Array.from(selected),
          procedureType,
          daysSinceProcedure: daysSince,
          lang: "en",
        }),
      });

      if (!res.ok) throw new Error("Server error");
      const data: RedFlagResult = await res.json();
      Haptics.notificationAsync(
        data.level === "expected"
          ? Haptics.NotificationFeedbackType.Success
          : data.level === "contact_clinician"
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Error
      );
      setResult(data);
    } catch {
      setError("Could not connect. Please try again or call My Options.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelected(new Set());
    setResult(null);
    setError(null);
    setDaysSince(3);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: topPad + 16,
            paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Symptom Checker
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Select any symptoms you're experiencing
        </Text>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            PROCEDURE TYPE
          </Text>
          <View style={styles.typeToggle}>
            {(["medical", "surgical"] as ProcedureType[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: procedureType === t ? colors.primary : colors.muted,
                    flex: 1,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setProcedureType(t);
                  setResult(null);
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.typeBtnText,
                    {
                      color: procedureType === t ? colors.primaryForeground : colors.foreground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginTop: 16 }]}>
            DAYS SINCE PROCEDURE
          </Text>
          <View style={styles.daysRow}>
            {[1, 3, 7, 14, 21].map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: daysSince === d ? colors.primary : colors.muted,
                    borderColor: daysSince === d ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setDaysSince(d);
                  setResult(null);
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.dayChipText,
                    {
                      color: daysSince === d ? colors.primaryForeground : colors.foreground,
                      fontFamily: "Inter_500Medium",
                    },
                  ]}
                >
                  {d}d
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={[styles.symptomsLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Symptoms
        </Text>
        <View style={styles.symptomGrid}>
          {SYMPTOMS.map((s) => {
            const active = selected.has(s.id);
            return (
              <TouchableOpacity
                key={s.id}
                style={[
                  styles.symptomChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    shadowColor: active ? colors.primary : "#000",
                    shadowOpacity: active ? 0.15 : 0.05,
                  },
                ]}
                onPress={() => toggle(s.id)}
                activeOpacity={0.8}
              >
                <View style={styles.chipRow}>
                  <Text style={[styles.chipLabel, { color: active ? colors.primaryForeground : colors.foreground, fontFamily: "Inter_500Medium" }]}>
                    {s.label}
                  </Text>
                  {active && <Ionicons name="checkmark" size={14} color={colors.primaryForeground} />}
                </View>
                <Text style={[styles.chipDetail, { color: active ? "rgba(255,255,255,0.75)" : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  {s.detail}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selected.size > 0 && (
          <TouchableOpacity
            style={[styles.checkBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
            onPress={checkSymptoms}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.checkBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                Check {selected.size} symptom{selected.size > 1 ? "s" : ""}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {error && (
          <View style={[styles.errorBox, { backgroundColor: "#fff0f2", borderColor: colors.destructive }]}>
            <Ionicons name="warning-outline" size={18} color={colors.destructive} />
            <Text style={[styles.errorText, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
              {error}
            </Text>
          </View>
        )}

        {result && (
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <UrgencyBadge level={result.level} colors={colors} />

            <Text style={[styles.resultMsg, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
              {result.message}
            </Text>

            {result.emergencyContacts.length > 0 && (
              <View style={styles.contacts}>
                <Text style={[styles.contactsTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                  Contacts
                </Text>
                {result.emergencyContacts.map((c, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.contactRow, { backgroundColor: colors.muted, borderColor: colors.border }]}
                    onPress={() => Linking.openURL(`tel:${c.number}`)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.contactInfo}>
                      <Text style={[styles.contactName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                        {c.name}
                      </Text>
                      <Text style={[styles.contactDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                        {c.description} · {c.available}
                      </Text>
                    </View>
                    <View style={[styles.callBtn, { backgroundColor: colors.primary }]}>
                      <Ionicons name="call" size={16} color={colors.primaryForeground} />
                      <Text style={[styles.callBtnText, { color: colors.primaryForeground, fontFamily: "Inter_500Medium" }]}>
                        {c.number}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={[styles.disclaimer, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {result.disclaimer}
            </Text>

            <TouchableOpacity style={styles.resetLink} onPress={reset}>
              <Text style={[styles.resetLinkText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Start over
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: { fontSize: 28, marginBottom: 6 },
  subtitle: { fontSize: 15, marginBottom: 20 },

  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  sectionLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 },
  typeToggle: { flexDirection: "row", gap: 8 },
  typeBtn: { paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  typeBtnText: { fontSize: 15 },

  daysRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  dayChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, borderWidth: 1 },
  dayChipText: { fontSize: 14 },

  symptomsLabel: { fontSize: 17, marginBottom: 12 },
  symptomGrid: { gap: 8, marginBottom: 20 },
  symptomChip: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  chipRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chipLabel: { fontSize: 15 },
  chipDetail: { fontSize: 12, marginTop: 2 },

  checkBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  checkBtnText: { fontSize: 17 },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: { fontSize: 14, flex: 1 },

  resultCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    gap: 14,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  resultMsg: { fontSize: 15, lineHeight: 23 },

  contacts: { gap: 8 },
  contactsTitle: { fontSize: 15, marginBottom: 4 },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 14 },
  contactDesc: { fontSize: 12, marginTop: 1 },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  callBtnText: { fontSize: 13 },

  disclaimer: { fontSize: 12, lineHeight: 18 },
  resetLink: { alignItems: "center", paddingTop: 4 },
  resetLinkText: { fontSize: 14 },
});
