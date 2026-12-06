import React from "react";
import { Image, ImageStyle, StyleProp, StyleSheet, View } from "react-native";

type SuccessImageProps = {
  // Overrides the image's size, e.g. to fit it inside a scrolling step.
  imageStyle?: StyleProp<ImageStyle>,
};

export default function SuccessImage({ imageStyle }: SuccessImageProps) {
  return (
    <View style={styles.container}>
      <Image
        // TODO: source needs to be dynamic/random
        source={require("../../assets/defaults/success-marshawn-lynch.gif")}
        accessibilityLabel="Celebrate a successful moment of focus!"
        resizeMode="contain"
        style={[styles.image, imageStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    height: "80%",
    width: 500,
  },
});
