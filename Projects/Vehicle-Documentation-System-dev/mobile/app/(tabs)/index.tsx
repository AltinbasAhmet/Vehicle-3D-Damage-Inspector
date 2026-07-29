import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

export default function HomeScreen() {
  const [recordCode, setRecordCode] = useState("");

  function openScanner(): void {
    router.push("/scanner");
  }

  function searchVehicle(): void {
    const normalizedCode = recordCode.trim().toUpperCase();

    if (!normalizedCode) {
      Alert.alert(
        "Eksik bilgi",
        "Lütfen araç kayıt kodunu girin."
      );
      return;
    }

    router.push({
      pathname: "/vehicle/[recordCode]",
      params: {
        recordCode: normalizedCode
      }
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.brand}>HYUNDAI</Text>
          <Text style={styles.subtitle}>
            Araç İhracat Bilgi Sistemi
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>
            Araç bilgilerini görüntüle
          </Text>

          <Text style={styles.description}>
            QR kodu veya barkodu okutabilir ya da kayıt kodunu
            manuel olarak girebilirsiniz.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={openScanner}
          >
            <Text style={styles.primaryButtonText}>
              QR / Barkod Tara
            </Text>
          </Pressable>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>veya</Text>
            <View style={styles.dividerLine} />
          </View>

          <TextInput
            style={styles.input}
            value={recordCode}
            onChangeText={setRecordCode}
            placeholder="HYU-EXP-2026-000001"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={searchVehicle}
          />

          <Pressable
            style={styles.secondaryButton}
            onPress={searchVehicle}
          >
            <Text style={styles.secondaryButtonText}>
              Araç Bilgilerini Getir
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f4f6f8"
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  header: {
    marginBottom: 28
  },
  brand: {
    color: "#002c5f",
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: 3
  },
  subtitle: {
    marginTop: 6,
    color: "#4b5563",
    fontSize: 16
  },
  card: {
    padding: 24,
    borderRadius: 20,
    backgroundColor: "#ffffff"
  },
  title: {
    color: "#111827",
    fontSize: 24,
    fontWeight: "700"
  },
  description: {
    marginTop: 10,
    marginBottom: 24,
    color: "#6b7280",
    fontSize: 15,
    lineHeight: 22
  },
  primaryButton: {
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#002c5f"
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#d1d5db"
  },
  dividerText: {
    marginHorizontal: 12,
    color: "#6b7280"
  },
  input: {
    height: 52,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    fontSize: 16
  },
  secondaryButton: {
    alignItems: "center",
    marginTop: 14,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: "#002c5f",
    borderRadius: 12
  },
  secondaryButtonText: {
    color: "#002c5f",
    fontSize: 16,
    fontWeight: "700"
  }
});