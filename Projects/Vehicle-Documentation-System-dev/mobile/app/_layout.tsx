import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#002c5f"
        },
        headerTintColor: "#ffffff",
        headerTitleStyle: {
          fontWeight: "700"
        }
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false
        }}
      />

      <Stack.Screen
        name="scanner"
        options={{
          title: "QR / Barkod Tara"
        }}
      />

      <Stack.Screen
        name="vehicle/[recordCode]"
        options={{
          title: "Araç Bilgileri"
        }}
      />
    </Stack>
  );
}