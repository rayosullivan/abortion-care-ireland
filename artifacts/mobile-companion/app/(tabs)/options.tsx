import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface Contact {
  name: string;
  role: string;
  number?: string;
  website?: string;
  hours?: string;
  isFreephone?: boolean;
  isEmergency?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
}

const CONTACTS: Contact[] = [
  {
    name: "My Options",
    role: "National abortion information & referral helpline",
    number: "1800 828 010",
    website: "https://www.myoptions.ie",
    hours: "Mon–Fri, 9am–5pm",
    isFreephone: true,
    icon: "heart",
  },
  {
    name: "IFPA",
    role: "Irish Family Planning Association — counselling & referral",
    number: "01 607 9431",
    website: "https://www.ifpa.ie",
    hours: "Mon–Fri, 9am–5pm",
    icon: "people",
  },
  {
    name: "Well Woman Centre",
    role: "Reproductive health clinic — Dublin",
    number: "01 872 8051",
    website: "https://www.wellwomancentre.ie",
    hours: "Mon–Sat",
    icon: "medical",
  },
  {
    name: "Samaritans",
    role: "Emotional support & crisis helpline — 24/7",
    number: "116 123",
    website: "https://www.samaritans.org",
    hours: "24 hours / 7 days",
    isFreephone: true,
    icon: "ear",
  },
  {
    name: "Emergency Services",
    role: "Ambulance, Fire, Garda",
    number: "999",
    isEmergency: true,
    icon: "warning",
  },
  {
    name: "Emergency (EU standard)",
    role: "Works from any phone in the EU",
    number: "112",
    isEmergency: true,
    icon: "warning",
  },
];

const FAQS = [
  {
    q: "Is abortion legal in Ireland?",
    a: "Yes. Since 2019, abortion is available on request up to 12 weeks, and in certain circumstances beyond 12 weeks. A 3-day wait period applies in most cases.",
  },
  {
    q: "How do I access an abortion?",
    a: "Contact your GP, a reproductive health clinic like IFPA, or call My Options (1800 828 010) for a referral. Services are provided free of charge through the HSE.",
  },
  {
    q: "What about confidentiality?",
    a: "Your healthcare provider is legally bound by confidentiality. You do not need to tell anyone else, including a partner or family member.",
  },
  {
    q: "Are services free?",
    a: "Yes. Abortion services are free of charge in Ireland through the HSE and contracted providers. You don't need a medical card.",
  },
];

function ContactCard({ contact, colors: c }: { contact: Contact; colors: ReturnType<typeof useColors> }) {
  const callColor = contact.isEmergency ? c.destructive : c.primary;
  const bgColor = contact.isEmergency ? "#fff0f2" : c.accent;

  return (
    <View style={[cardStyles.card, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={cardStyles.header}>
        <View style={[cardStyles.iconBg, { backgroundColor: bgColor }]}>
          <Ionicons name={contact.icon} size={20} color={callColor} />
        </View>
        <View style={cardStyles.info}>
          <View style={cardStyles.nameRow}>
            <Text style={[cardStyles.name, { color: c.foreground, fontFamily: "Inter_600SemiBold" }]}>
              {contact.name}
            </Text>
            {contact.isFreephone && (
              <View style={[cardStyles.badge, { backgroundColor: c.accent }]}>
                <Text style={[cardStyles.badgeText, { color: c.primary, fontFamily: "Inter_500Medium" }]}>
                  Freephone
                </Text>
              </View>
            )}
          </View>
          <Text style={[cardStyles.role, { color: c.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {contact.role}
          </Text>
          {contact.hours && (
            <Text style={[cardStyles.hours, { color: c.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {contact.hours}
            </Text>
          )}
        </View>
      </View>

      <View style={cardStyles.actions}>
        {contact.number && (
          <TouchableOpacity
            style={[cardStyles.actionBtn, { backgroundColor: callColor }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              Linking.openURL(`tel:${contact.number}`);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="call" size={16} color={c.primaryForeground} />
            <Text style={[cardStyles.actionText, { color: c.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
              {contact.number}
            </Text>
          </TouchableOpacity>
        )}
        {contact.website && (
          <TouchableOpacity
            style={[cardStyles.actionBtn, { backgroundColor: c.muted, flex: 0, paddingHorizontal: 16 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Linking.openURL(contact.website!);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="globe-outline" size={16} color={c.foreground} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 14,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  iconBg: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  info: { flex: 1 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  name: { fontSize: 16 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 100 },
  badgeText: { fontSize: 11 },
  role: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  hours: { fontSize: 12, marginTop: 3 },
  actions: { flexDirection: "row", gap: 8 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  actionText: { fontSize: 15 },
});

function FaqItem({ faq, colors: c }: { faq: { q: string; a: string }; colors: ReturnType<typeof useColors> }) {
  const [open, setOpen] = useState(false);
  return (
    <TouchableOpacity
      style={[faqStyles.item, { backgroundColor: c.card, borderColor: c.border }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setOpen((v) => !v);
      }}
      activeOpacity={0.9}
    >
      <View style={faqStyles.row}>
        <Text style={[faqStyles.q, { color: c.foreground, fontFamily: "Inter_500Medium", flex: 1 }]}>
          {faq.q}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={c.mutedForeground}
        />
      </View>
      {open && (
        <Text style={[faqStyles.a, { color: c.foreground, fontFamily: "Inter_400Regular" }]}>
          {faq.a}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const faqStyles = StyleSheet.create({
  item: { borderRadius: 12, borderWidth: 1, padding: 16, gap: 10 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  q: { fontSize: 15, lineHeight: 22 },
  a: { fontSize: 14, lineHeight: 22 },
});

export default function OptionsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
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
          My Options
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Confidential support — free of charge
        </Text>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          HELPLINES & CLINICS
        </Text>
        <View style={styles.cards}>
          {CONTACTS.map((c) => (
            <ContactCard key={c.name} contact={c} colors={colors} />
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginTop: 8 }]}>
          YOUR RIGHTS IN IRELAND
        </Text>
        <View style={styles.cards}>
          {FAQS.map((f) => (
            <FaqItem key={f.q} faq={f} colors={colors} />
          ))}
        </View>

        <View style={[styles.privacyNote, { backgroundColor: colors.muted, borderRadius: 12 }]}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.mutedForeground} />
          <Text style={[styles.privacyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            This app stores nothing about you. Your session data is never saved to your device.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: { fontSize: 28, marginBottom: 6 },
  subtitle: { fontSize: 15, marginBottom: 24 },
  sectionLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 },
  cards: { gap: 10, marginBottom: 20 },
  privacyNote: { flexDirection: "row", gap: 10, padding: 14, alignItems: "flex-start", marginBottom: 8 },
  privacyText: { fontSize: 13, lineHeight: 19, flex: 1 },
});
