import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
  Linking,
  useColorScheme,
} from "react-native";

import { useColors } from "@/hooks/useColors";

function quickExit() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  Linking.openURL("https://weather.com");
}

const SHAKE_THRESHOLD = 1.8;
const SHAKE_WINDOW_MS = 500;
const SHAKE_COUNT = 3;
const SHAKE_COOLDOWN_MS = 1500;

function useShakeToExit() {
  React.useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const { Accelerometer } = require("expo-sensors");

    let shakeTimestamps: number[] = [];
    let lastExit = 0;

    Accelerometer.setUpdateInterval(100);
    const subscription = Accelerometer.addListener(
      ({ x, y, z }: { x: number; y: number; z: number }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      if (magnitude < SHAKE_THRESHOLD) {
        return;
      }

      const now = Date.now();
      shakeTimestamps = shakeTimestamps.filter(
        (t) => now - t < SHAKE_WINDOW_MS,
      );
      shakeTimestamps.push(now);

      if (
        shakeTimestamps.length >= SHAKE_COUNT &&
        now - lastExit > SHAKE_COOLDOWN_MS
      ) {
        lastExit = now;
        shakeTimestamps = [];
        quickExit();
      }
    });

    return () => subscription.remove();
  }, []);
}

function QuickExitButton({ tint }: { tint: string }) {
  const handleExit = () => {
    quickExit();
  };

  return (
    <TouchableOpacity
      onPress={handleExit}
      style={exitStyles.btn}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <View style={[exitStyles.inner, { backgroundColor: tint }]}>
        <Ionicons name="close" size={16} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

const exitStyles = StyleSheet.create({
  btn: { marginRight: 16 },
  inner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "calendar", selected: "calendar.fill" }} />
        <Label>Calculator</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="chat">
        <Icon sf={{ default: "bubble.left", selected: "bubble.left.fill" }} />
        <Label>Chat</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="redflags">
        <Icon sf={{ default: "cross.circle", selected: "cross.circle.fill" }} />
        <Label>Symptoms</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="options">
        <Icon sf={{ default: "phone", selected: "phone.fill" }} />
        <Label>Options</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabBarIcon = (name: string, sfName: string, size = 22) =>
    ({ color }: { color: string }) =>
      isIOS ? (
        <SymbolView name={sfName} tintColor={color} size={size} />
      ) : (
        <Ionicons name={name as any} size={size} color={color} />
      );

  const headerRight = () => <QuickExitButton tint={colors.destructive} />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerRight,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: {
          color: colors.foreground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 17,
        },
        headerShadowVisible: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.background },
              ]}
            />
          ) : null,
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Calculator",
          headerTitle: "Pregnancy Calculator",
          tabBarIcon: tabBarIcon("calendar-outline", "calendar"),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "Chat",
          headerTitle: "Care Assistant",
          tabBarIcon: tabBarIcon("chatbubble-outline", "bubble.left"),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="redflags"
        options={{
          title: "Symptoms",
          headerTitle: "Symptom Checker",
          tabBarIcon: tabBarIcon("medkit-outline", "cross.circle"),
        }}
      />
      <Tabs.Screen
        name="options"
        options={{
          title: "Options",
          headerTitle: "My Options",
          tabBarIcon: tabBarIcon("call-outline", "phone"),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  useShakeToExit();

  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
