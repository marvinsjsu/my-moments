import { Text, TextProps } from "react-native";

import { useAppTheme } from "@/context/ThemeContext";

export function SansProText(props: TextProps) {
  const { colors } = useAppTheme();

  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro", color: colors.text }]}
    >
      {props.children}
    </Text>
  );
}

export function SansProBoldText(props: TextProps) {
  const { colors } = useAppTheme();

  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro-bold", color: colors.text }]}
    >
      {props.children}
    </Text>
  );
}

// Bold italic (the only italic face loaded).
export function SansProItalicText(props: TextProps) {
  const { colors } = useAppTheme();

  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sans3-italic", color: colors.text }]}
    >
      {props.children}
    </Text>
  );
}
