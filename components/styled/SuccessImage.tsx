import React from "react";
import { Image, StyleSheet, View } from "react-native";

export default function SuccessImage() {
  return (
    <View style={styles.container}>
      <Image
        // TODO: source needs to be dynamic/random
        source={require("../../assets/defaults/success-marshawn-lynch.gif")}
        accessibilityLabel="Celebrate a successful moment of focus!"
        resizeMode="contain"
        style={styles.image}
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
