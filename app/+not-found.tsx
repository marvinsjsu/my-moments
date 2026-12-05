import { Link, Stack } from "expo-router";

import PlaceholderScreen from "@/components/styled/PlaceholderScreen";
import { SansProText } from "@/components/styled/SansProText";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <PlaceholderScreen title="Not found" message="This screen doesn't exist.">
        <Link href="/">
          <SansProText>Go to the Gratitude tab</SansProText>
        </Link>
      </PlaceholderScreen>
    </>
  );
}
