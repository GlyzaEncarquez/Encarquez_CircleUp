// app/_layout.jsx
import { Stack } from "expo-router";
import { CircleProvider } from "../contexts/circleUp";

export default function RootLayout() {
  return (
    <CircleProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="tabs" options={{ headerShown: false }} />
        <Stack.Screen name="viewChat" options={{ headerShown: false }} />
      </Stack>
    </CircleProvider>
  );
}
