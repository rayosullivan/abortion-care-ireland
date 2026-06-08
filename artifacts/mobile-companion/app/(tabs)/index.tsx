import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface DateInput {
  day: string;
  month: string;
  year: string;
}

interface CalcResult {
  weeks: number;
  days: number;
  totalDays: number;
  eligibleMedical: boolean;
  eligibleSurgical: boolean;
  withinLegalLimit: boolean;
  edd: Date;
}

const LEGAL_LIMIT_DAYS = 84;
const MEDICAL_LIMIT_DAYS = 63;

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return `#${Math.round((r + m) * 255).toString(16).padStart(2, '0')}${Math.round((g + m) * 255).toString(16).padStart(2, '0')}${Math.round((b + m) * 255).toString(16).padStart(2, '0')}`;
}

function NumberPad({
  value,
  onChange,
  maxLength,
  placeholder,
  label,
  colors: c,
}: {
  value: string;
  onChange: (v: string) => void;
  maxLength: number;
  placeholder: string;
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[numStyles.field, { borderColor: c.border, backgroundColor: c.card }]}>
      <Text style={[numStyles.label, { color: c.mutedForeground, fontFamily: "Inter_500Medium" }]}>{label}</Text>
      <Text
        style={[
          numStyles.value,
          { color: value ? c.foreground : c.mutedForeground, fontFamily: "Inter_600SemiBold" },
        ]}
      >
        {value || placeholder}
      </Text>
    </View>
  );
}

const numStyles = StyleSheet.create({
  field: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  label: { fontSize: 11, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: 22 },
});

function Pill({
  label,
  colors: c,
  style,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
  style?: object;
}) {
  return (
    <View
      style={[
        { backgroundColor: c.accent, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 4 },
        style,
      ]}
    >
      <Text style={{ color: c.accentForeground, fontSize: 12, fontFamily: "Inter_500Medium" }}>
        {label}
      </Text>
    </View>
  );
}

export default function CalculatorScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const [input, setInput] = useState<DateInput>({ day: "", month: "", year: "" });
  const [activeField, setActiveField] = useState<"day" | "month" | "year" | null>("day");
  const [result, setResult] = useState<CalcResult | null>(null);

  const handleKey = useCallback(
    (key: string) => {
      if (!activeField) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (key === "DEL") {
        setInput((prev) => ({ ...prev, [activeField]: prev[activeField].slice(0, -1) }));
        setResult(null);
        return;
      }

      const maxes = { day: 2, month: 2, year: 4 };
      setInput((prev) => {
        const current = prev[activeField];
        if (current.length >= maxes[activeField]) return prev;
        const next = current + key;
        const updated = { ...prev, [activeField]: next };
        if (next.length === maxes[activeField]) {
          if (activeField === "day") setActiveField("month");
          else if (activeField === "month") setActiveField("year");
          else setActiveField(null);
        }
        return updated;
      });
      setResult(null);
    },
    [activeField]
  );

  const calculate = useCallback(() => {
    const d = parseInt(input.day, 10);
    const m = parseInt(input.month, 10);
    const y = parseInt(input.year, 10);

    if (!d || !m || !y || y < 2020 || y > 2030 || m < 1 || m > 12 || d < 1 || d > 31) return;

    const lmp = new Date(y, m - 1, d);
    if (isNaN(lmp.getTime())) return;

    const today = new Date();
    const diff = today.getTime() - lmp.getTime();
    const totalDays = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (totalDays < 0) return;

    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;

    const edd = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setResult({
      weeks,
      days,
      totalDays,
      eligibleMedical: totalDays <= MEDICAL_LIMIT_DAYS,
      eligibleSurgical: totalDays <= LEGAL_LIMIT_DAYS,
      withinLegalLimit: totalDays <= LEGAL_LIMIT_DAYS,
      edd,
    });
  }, [input]);

  const clear = () => {
    setInput({ day: "", month: "", year: "" });
    setResult(null);
    setActiveField("day");
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const urgencyColor = result
    ? result.eligibleMedical
      ? colors.primary
      : result.withinLegalLimit
      ? colors.warning
      : colors.destructive
    : colors.primary;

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
        <Text style={[styles.screenTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Pregnancy Calculator
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Enter your last menstrual period date
        </Text>

        <View style={styles.dateFields}>
          {(["day", "month", "year"] as const).map((field) => (
            <TouchableOpacity
              key={field}
              style={[
                styles.fieldWrapper,
                {
                  borderColor: activeField === field ? colors.primary : colors.border,
                  backgroundColor: colors.card,
                  borderWidth: activeField === field ? 2 : 1,
                },
              ]}
              onPress={() => setActiveField(field)}
              activeOpacity={0.8}
            >
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                {field.toUpperCase()}
              </Text>
              <Text
                style={[
                  styles.fieldValue,
                  {
                    color: input[field] ? colors.foreground : colors.mutedForeground,
                    fontFamily: "Inter_600SemiBold",
                  },
                ]}
              >
                {input[field] ||
                  (field === "day" ? "DD" : field === "month" ? "MM" : "YYYY")}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.numpad}>
          {[["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "DEL"]].map(
            (row, ri) => (
              <View key={ri} style={styles.numrow}>
                {row.map((key, ki) => (
                  <TouchableOpacity
                    key={ki}
                    style={[
                      styles.numkey,
                      {
                        backgroundColor:
                          key === "DEL" ? colors.secondary : key === "" ? "transparent" : colors.card,
                        borderColor: key && key !== "DEL" ? colors.border : "transparent",
                        borderWidth: key && key !== "DEL" ? 1 : 0,
                        shadowColor: key && key !== "DEL" ? "#000" : "transparent",
                        elevation: key && key !== "DEL" ? 1 : 0,
                      },
                    ]}
                    onPress={() => key && handleKey(key)}
                    disabled={!key}
                    activeOpacity={key ? 0.7 : 1}
                  >
                    {key === "DEL" ? (
                      <Ionicons name="backspace-outline" size={22} color={colors.foreground} />
                    ) : (
                      <Text style={[styles.numkeyText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                        {key}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )
          )}
        </View>

        <TouchableOpacity
          style={[styles.calcBtn, { backgroundColor: colors.primary }]}
          onPress={calculate}
          activeOpacity={0.85}
        >
          <Text style={[styles.calcBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
            Calculate
          </Text>
        </TouchableOpacity>

        {result && (
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: urgencyColor, shadowColor: urgencyColor }]}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={[styles.gestAge, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                  {result.weeks}w {result.days}d
                </Text>
                <Text style={[styles.gestLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  gestational age
                </Text>
              </View>
              <View style={[styles.urgencyDot, { backgroundColor: urgencyColor }]} />
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.optionsSection}>
              <Text style={[styles.optionsTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                Options in Ireland
              </Text>

              {result.eligibleMedical && (
                <View style={[styles.optionRow, { backgroundColor: colors.accent }]}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  <View style={styles.optionText}>
                    <Text style={[styles.optionName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                      Medical abortion (pills)
                    </Text>
                    <Text style={[styles.optionDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      Mifepristone + misoprostol, up to 9 weeks
                    </Text>
                  </View>
                </View>
              )}

              {result.withinLegalLimit && (
                <View style={[styles.optionRow, { backgroundColor: colors.accent }]}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  <View style={styles.optionText}>
                    <Text style={[styles.optionName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                      Surgical abortion
                    </Text>
                    <Text style={[styles.optionDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      Available up to 12 weeks in Ireland
                    </Text>
                  </View>
                </View>
              )}

              {!result.withinLegalLimit && (
                <View style={[styles.optionRow, { backgroundColor: "#fff3f4" }]}>
                  <Ionicons name="information-circle" size={20} color={colors.destructive} />
                  <View style={styles.optionText}>
                    <Text style={[styles.optionName, { color: colors.destructive, fontFamily: "Inter_600SemiBold" }]}>
                      Beyond 12-week limit
                    </Text>
                    <Text style={[styles.optionDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      Exceptions apply. Contact My Options for guidance.
                    </Text>
                  </View>
                </View>
              )}

              <View style={[styles.legalNote, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
                <Ionicons name="shield-checkmark-outline" size={14} color={colors.mutedForeground} />
                <Text style={[styles.legalNoteText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  Under the Health (Regulation of Termination of Pregnancy) Act 2018
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.clearLink} onPress={clear}>
              <Text style={[styles.clearLinkText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Clear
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
  screenTitle: { fontSize: 28, marginBottom: 6 },
  subtitle: { fontSize: 15, marginBottom: 24 },

  dateFields: { flexDirection: "row", gap: 10, marginBottom: 20 },
  fieldWrapper: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  fieldLabel: { fontSize: 10, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 },
  fieldValue: { fontSize: 24 },

  numpad: { gap: 10, marginBottom: 20 },
  numrow: { flexDirection: "row", gap: 10 },
  numkey: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  numkeyText: { fontSize: 20 },

  calcBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  calcBtnText: { fontSize: 17 },

  resultCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  gestAge: { fontSize: 40 },
  gestLabel: { fontSize: 14 },
  urgencyDot: { width: 12, height: 12, borderRadius: 6 },

  divider: { height: 1, marginBottom: 16 },

  optionsSection: { gap: 10 },
  optionsTitle: { fontSize: 16, marginBottom: 4 },
  optionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 10,
  },
  optionText: { flex: 1 },
  optionName: { fontSize: 15, marginBottom: 2 },
  optionDesc: { fontSize: 13, lineHeight: 18 },

  legalNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    marginTop: 4,
  },
  legalNoteText: { fontSize: 12, flex: 1, lineHeight: 16 },

  clearLink: { alignItems: "center", paddingTop: 16 },
  clearLinkText: { fontSize: 14 },
});
