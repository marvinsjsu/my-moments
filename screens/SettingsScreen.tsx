import { View, Button, StyleSheet } from "react-native";

import { SansProText } from "../components/styled/SansProText";
import useThemeColors from "../hooks/useThemeColors";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";

export default function SettingsScreen({ navigation }: NativeStackHeaderProps) {

  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SansProText>SettingsScreen</SansProText>
      <Button
        title="Go to Home"
        onPress={() => navigation.navigate("Home")}
      />
      <Button
        title="Go to Planner"
        onPress={() => navigation.navigate("Planner")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
