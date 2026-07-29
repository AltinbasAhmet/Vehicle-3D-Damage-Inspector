import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions
} from "expo-camera";
import {
  router,
  useFocusEffect
} from "expo-router";

const RECORD_CODE_PATTERN =
  /^HYU-[A-Z0-9-]+$/i;

function extractRecordCode(
  scannedValue: string
): string | null {
  const trimmedValue = scannedValue.trim();

  if (!trimmedValue) {
    return null;
  }

  /*
   * QR içeriği tam URL olabilir:
   *
   * http://localhost:3000/api/public/vehicles/HYU-EXP-2026-000001
   *
   * Buradan yalnızca kayıt kodunu çıkarıyoruz.
   */
  if (
    trimmedValue.startsWith("http://") ||
    trimmedValue.startsWith("https://")
  ) {
    try {
      const parsedUrl = new URL(trimmedValue);

      const pathParts = parsedUrl.pathname
        .split("/")
        .filter(Boolean);

      const vehiclesIndex =
        pathParts.indexOf("vehicles");

      const valueAfterVehicles =
        vehiclesIndex >= 0
          ? pathParts[vehiclesIndex + 1]
          : pathParts.at(-1);

      if (!valueAfterVehicles) {
        return null;
      }

      const recordCode = decodeURIComponent(
        valueAfterVehicles
      )
        .trim()
        .toUpperCase();

      return RECORD_CODE_PATTERN.test(recordCode)
        ? recordCode
        : null;
    } catch {
      return null;
    }
  }

  /*
   * Code 128 yalnızca şunu taşır:
   *
   * HYU-EXP-2026-000001
   */
  const recordCode = trimmedValue.toUpperCase();

  return RECORD_CODE_PATTERN.test(recordCode)
    ? recordCode
    : null;
}

export default function ScannerScreen() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [scanned, setScanned] = useState(false);

  /*
   * Kullanıcı scanner ekranına her yeniden geldiğinde
   * taramayı tekrar aktif hâle getirir.
   */
  useFocusEffect(
    useCallback(() => {
      setScanned(false);

      return () => {
        setScanned(false);
      };
    }, [])
  );

  function handleBarcodeScanned(
    result: BarcodeScanningResult
  ): void {
    if (scanned) {
      return;
    }

    setScanned(true);

    const recordCode = extractRecordCode(
      result.data
    );

    if (!recordCode) {
      Alert.alert(
        "Geçersiz kod",
        "Okutulan QR kod veya barkod geçerli bir Hyundai araç kayıt kodu içermiyor.",
        [
          {
            text: "Tekrar Tara",
            onPress: () => setScanned(false)
          }
        ]
      );

      return;
    }

    router.replace({
      pathname: "/vehicle/[recordCode]",
      params: {
        recordCode
      }
    });
  }

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.infoText}>
          Kamera izni kontrol ediliyor...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>
          Kamera izni gerekli
        </Text>

        <Text style={styles.permissionDescription}>
          Araç QR kodlarını ve barkodlarını
          okuyabilmek için kamera erişimine izin
          vermelisiniz.
        </Text>

        <Pressable
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>
            Kamera İzni Ver
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "code128"
          ]
        }}
        onBarcodeScanned={
          scanned
            ? undefined
            : handleBarcodeScanned
        }
      />

      <View style={styles.overlay}>
        <View style={styles.topArea}>
          <Text style={styles.title}>
            QR veya Barkodu Okutun
          </Text>

          <Text style={styles.description}>
            Kodu çerçevenin içinde sabit tutun.
          </Text>
        </View>

        <View style={styles.scanFrame}>
          <View
            style={[
              styles.corner,
              styles.topLeft
            ]}
          />

          <View
            style={[
              styles.corner,
              styles.topRight
            ]}
          />

          <View
            style={[
              styles.corner,
              styles.bottomLeft
            ]}
          />

          <View
            style={[
              styles.corner,
              styles.bottomRight
            ]}
          />
        </View>

        <View style={styles.bottomArea}>
          {scanned ? (
            <Pressable
              style={styles.scanAgainButton}
              onPress={() => setScanned(false)}
            >
              <Text
                style={styles.scanAgainButtonText}
              >
                Tekrar Tara
              </Text>
            </Pressable>
          ) : (
            <Text style={styles.supportedText}>
              QR ve Code 128 desteklenir
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const CORNER_SIZE = 42;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000"
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#f4f6f8"
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    backgroundColor: "#f4f6f8"
  },
  permissionTitle: {
    color: "#002c5f",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center"
  },
  permissionDescription: {
    marginTop: 12,
    color: "#4b5563",
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center"
  },
  permissionButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: "#002c5f"
  },
  permissionButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  infoText: {
    color: "#4b5563",
    fontSize: 16
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 40,
    backgroundColor: "rgba(0, 0, 0, 0.35)"
  },
  topArea: {
    alignItems: "center",
    marginTop: 20
  },
  title: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center"
  },
  description: {
    marginTop: 8,
    color: "#e5e7eb",
    fontSize: 15,
    textAlign: "center"
  },
  scanFrame: {
    position: "relative",
    width: 290,
    height: 220
  },
  corner: {
    position: "absolute",
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: "#ffffff"
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 5,
    borderLeftWidth: 5
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 5,
    borderRightWidth: 5
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 5,
    borderLeftWidth: 5
  },
  bottomRight: {
    right: 0,
    bottom: 0,
    borderRightWidth: 5,
    borderBottomWidth: 5
  },
  bottomArea: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center"
  },
  supportedText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600"
  },
  scanAgainButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#ffffff"
  },
  scanAgainButtonText: {
    color: "#002c5f",
    fontSize: 16,
    fontWeight: "700"
  }
});