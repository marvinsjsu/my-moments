import { Text, TextProps } from "react-native";

import { TEXT_COLOR } from "../../constants/styles";

export function SansProText(props: TextProps) {
  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro", color: TEXT_COLOR }]}
    >
      {props.children}
    </Text>
  );
}

export function SansProBoldText(props: TextProps) {
  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sanspro-bold", color: TEXT_COLOR }]}
    >
      {props.children}
    </Text>
  );
}

// Bold italic (the only italic face loaded).
export function SansProItalicText(props: TextProps) {
  return (
    <Text
      {...props}
      style={[props.style, { fontFamily: "sans3-italic", color: TEXT_COLOR }]}
    >
      {props.children}
    </Text>
  );
}
