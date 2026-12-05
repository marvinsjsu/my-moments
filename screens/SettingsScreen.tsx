import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";

import GradientBackground from "@/components/styled/GradientBackground";
import { buildThemeColors, STYLES, ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";
import { APP_COLORS, THEME_MODES } from "@/utils/theme";

import { AppColor, ThemeMode } from "@/types/data";

const MODE_LABELS: Record<ThemeMode, string> = { dark: "Dark", light: "Light" };
const COLOR_LABELS: Record<AppColor, string> = { purple: "Purple", teal: "Teal" };

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, mode, appColor, setMode, setAppColor } = useAppTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={[ "top", "left", "right" ]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title} accessibilityRole="header">Settings</Text>

          <Text style={styles.sectionTitle} accessibilityRole="header">Appearance</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Mode</Text>
            <View style={styles.segmented} accessibilityRole="radiogroup">
              {THEME_MODES.map((option) => {
                const selected = option === mode;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={[ styles.segment, selected && styles.segmentSelected ]}
                    onPress={() => setMode(option)}
                  >
                    <Ionicons
                      name={option === "dark" ? "moon" : "sunny"}
                      size={18}
                      color={selected ? colors.onText : colors.text}
                    />
                    <Text style={[ styles.segmentText, selected && styles.segmentTextSelected ]}>
                      {MODE_LABELS[option]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[ styles.label, styles.labelSpaced ]}>App color</Text>
            <View style={styles.swatches} accessibilityRole="radiogroup">
              {APP_COLORS.map((option) => {
                const selected = option === appColor;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityLabel={COLOR_LABELS[option]}
                    accessibilityState={{ selected }}
                    style={styles.swatchOption}
                    onPress={() => setAppColor(option)}
                  >
                    <View style={[ styles.swatchRing, selected && styles.swatchRingSelected ]}>
                      <LinearGradient
                        colors={buildThemeColors("dark", option).gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.swatch}
                      >
                        {selected && <Ionicons name="checkmark" size={24} color="#ffffff" />}
                      </LinearGradient>
                    </View>
                    <Text style={styles.swatchText}>{COLOR_LABELS[option]}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={styles.sectionTitle} accessibilityRole="header">More</Text>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [ styles.card, styles.row, pressed && styles.rowPressed ]}
            onPress={() => router.push("/settings/about")}
          >
            <Ionicons name="information-circle-outline" size={24} color={colors.text} />
            <Text style={styles.rowText}>About</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: colors.secondary,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.subtle,
    borderRadius: STYLES.borderRadius,
    padding: 16,
  },
  label: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 10,
  },
  labelSpaced: {
    marginTop: 20,
  },
  segmented: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: STYLES.borderRadius,
    overflow: "hidden",
  },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: colors.text,
  },
  segmentText: {
    fontSize: 16,
    color: colors.text,
  },
  segmentTextSelected: {
    color: colors.onText,
    fontWeight: "600",
  },
  swatches: {
    flexDirection: "row",
    gap: 24,
  },
  swatchOption: {
    alignItems: "center",
    gap: 6,
  },
  swatchRing: {
    padding: 3,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "transparent",
  },
  swatchRingSelected: {
    borderColor: colors.text,
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchText: {
    fontSize: 14,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowText: {
    flex: 1,
    fontSize: 18,
    color: colors.text,
  },
});
