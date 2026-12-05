import { Text, TextProps } from "react-native";

import useFontColor from "../../hooks/useFontColor";

export function SansProText(props: TextProps) {
  const color = useFontColor();

  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro", color }]}
    >
      {props.children}
    </Text>
  );
}

export function SansProBoldText(props: TextProps) {
  const color = useFontColor();

  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro-bold", color }]}
    >
      {props.children}
    </Text>
  );
}

