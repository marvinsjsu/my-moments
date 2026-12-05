import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import GradientBackground from "@/components/styled/GradientBackground";
import { ThemeColors } from "@/constants/styles";
import { useAppTheme, useThemedStyles } from "@/context/ThemeContext";

export default function GamesScreen() {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useAppTheme();
  const router = useRouter();

  return (
    <GradientBackground style={styles.container}>
      <Pressable
        accessibilityRole="button"
        style={styles.gameLink}
        onPress={() => router.push("/games/tic-tac-toe")}
      >
        <MaterialCommunityIcons name="dots-grid" size={84} color={colors.text} />
        <Text style={styles.linkText}>tic-tac-toe</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={styles.gameLink}
        onPress={() => router.push("/games/connect-four")}
      >
        <MaterialCommunityIcons name="circle-slice-4" size={84} color={colors.text} />
        <Text style={styles.linkText}>connect-four</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={styles.gameLink}
        onPress={() => router.push("/games/mad-libs")}
      >
        <FontAwesome5 name="book-open" size={52} color={colors.text} />
        <Text style={styles.linkText}>mad-libs</Text>
      </Pressable>
    </GradientBackground>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  gameLink: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 10,
  },
  linkText: {
    fontSize: 18,
    color: colors.text,
  },
});
