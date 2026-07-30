import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useLocalSearchParams } from "expo-router";

import { getVehicleByRecordCode } from "../../src/services/vehicle.service";
import {
  PublicVehicleData,
  VehicleFile
} from "../../src/types/vehicle.types";

import { EXPLORER_BASE_URL } from "@/src/config/api";

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

function InfoRow({
  label,
  value
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>
        {value === null || value === undefined || value === ""
          ? "-"
          : value}
      </Text>
    </View>
  );
}

function DocumentButton({
  file
}: {
  file: VehicleFile;
}) {
  async function openFile(): Promise<void> {
    const canOpen = await Linking.canOpenURL(file.fileUrl);

    if (canOpen) {
      await Linking.openURL(file.fileUrl);
    }
  }

  return (
    <Pressable
      style={styles.documentButton}
      onPress={openFile}
    >
      <View style={styles.documentTextContainer}>
        <Text
          style={styles.documentName}
          numberOfLines={2}
        >
          {file.originalName}
        </Text>

        <Text style={styles.documentType}>
          {file.mimeType}
        </Text>
      </View>

      <Text style={styles.documentAction}>
        Aç
      </Text>
    </Pressable>
  );
}

export default function VehicleDetailScreen() {
  const params = useLocalSearchParams<{
    recordCode?: string | string[];
  }>();

  const recordCode = Array.isArray(params.recordCode)
    ? params.recordCode[0]
    : params.recordCode;

  const [data, setData] =
    useState<PublicVehicleData | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  async function loadVehicle(): Promise<void> {
    if (!recordCode) {
      setErrorMessage("Araç kayıt kodu bulunamadı.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setErrorMessage(null);

      const response = await getVehicleByRecordCode(
        recordCode
      );

      setData(response.data);
    } catch (error) {
      setData(null);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadVehicle();
  }, [recordCode]);

  async function refreshVehicle(): Promise<void> {
    setRefreshing(true);
    await loadVehicle();
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color="#002c5f"
        />

        <Text style={styles.loadingText}>
          Araç bilgileri yükleniyor...
        </Text>
      </View>
    );
  }

  if (errorMessage || !data) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>
          Araç bilgileri alınamadı
        </Text>

        <Text style={styles.errorText}>
          {errorMessage}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            void loadVehicle();
          }}
        >
          <Text style={styles.retryButtonText}>
            Tekrar Dene
          </Text>
        </Pressable>
      </View>
    );
  }

  const {
    vehicle,
    shipment,
    protectiveMaterials,
    files,
    damageRecords
  } = data;

  const documents = [
    ...files.shipmentDocuments,
    ...files.qualityDocuments,
    ...files.otherFiles
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refreshVehicle}
          colors={["#002c5f"]}
          tintColor="#002c5f"
        />
      }
    >
      <View style={styles.headerCard}>
        <Text style={styles.brand}>
          HYUNDAI
        </Text>

        <Text style={styles.recordCode}>
          {vehicle.recordCode}
        </Text>

        <Text style={styles.vehicleName}>
          {vehicle.make} {vehicle.model}
        </Text>
      </View>

      {files.vehiclePhotos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.photoList}
        >
          {files.vehiclePhotos.map((photo) => (
            <Image
              key={photo.id}
              source={{
                uri: photo.fileUrl
              }}
              style={styles.vehiclePhoto}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Araç Bilgileri
        </Text>

        <InfoRow
          label="VIN"
          value={vehicle.vin}
        />

        <InfoRow
          label="Marka / Model"
          value={`${vehicle.make} ${vehicle.model}`}
        />

        <InfoRow
          label="Model Yılı"
          value={vehicle.modelYear}
        />

        <InfoRow
          label="Renk"
          value={vehicle.color}
        />

        <InfoRow
          label="Motor Tipi"
          value={vehicle.engineType}
        />

        <InfoRow
          label="Üretim Tarihi"
          value={formatDate(vehicle.productionDate)}
        />

        {vehicle.description && (
          <InfoRow
            label="Açıklama"
            value={vehicle.description}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Hasar Kayıtları
        </Text>

      {damageRecords.length > 0 ? (
        damageRecords.map((record) => (
          <View key={record.id} style={styles.materialCard}>
            <Text style={styles.materialName}>
              {record.categoryLabel}
            </Text>

            <Text style={styles.infoValue}>
              {record.note}
            </Text>
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>
          Bu araç için hasar kaydı bulunmuyor.
        </Text>
      )}

      {damageRecords.length > 0 && (
        <Pressable
          style={styles.retryButton}
          onPress={() => {
            void Linking.openURL(
              `${EXPLORER_BASE_URL}/?recordCode=` +
                encodeURIComponent(vehicle.recordCode)
            );
          }}
        >
          <Text style={styles.retryButtonText}>
            3D Modeli Gör
          </Text>
        </Pressable>
      )}
    </View>



      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Sevkiyat Bilgileri
        </Text>

        {shipment ? (
          <>
            <InfoRow
              label="Sevkiyat No"
              value={shipment.shipmentNumber}
            />

            <InfoRow
              label="Sipariş No"
              value={shipment.orderNumber}
            />

            <InfoRow
              label="Çıkış Fabrikası"
              value={shipment.originFactory}
            />

            <InfoRow
              label="Çıkış Ülkesi"
              value={shipment.originCountry}
            />

            <InfoRow
              label="Varış Ülkesi"
              value={shipment.destinationCountry}
            />

            <InfoRow
              label="Varış Limanı"
              value={shipment.destinationPort}
            />

            <InfoRow
              label="Gönderici"
              value={shipment.consignorName}
            />

            <InfoRow
              label="Alıcı"
              value={shipment.consigneeName}
            />

            <InfoRow
              label="Taşıyıcı"
              value={shipment.carrierName}
            />

            <InfoRow
              label="Planlanan Sevkiyat"
              value={formatDate(
                shipment.plannedShippingDate
              )}
            />
          </>
        ) : (
          <Text style={styles.emptyText}>
            Bu araç için sevkiyat bilgisi bulunmuyor.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Koruyucu Malzemeler
        </Text>

        {protectiveMaterials.length > 0 ? (
          protectiveMaterials.map((assignment) => (
            <View
              key={assignment.id}
              style={styles.materialCard}
            >
              <Text style={styles.materialName}>
                {
                  assignment.protectiveMaterial
                    .name
                }
              </Text>

              <Text style={styles.materialCode}>
                {
                  assignment.protectiveMaterial
                    .materialCode
                }
              </Text>

              <InfoRow
                label="Adet"
                value={assignment.quantity}
              />

              <InfoRow
                label="Kullanım Konumu"
                value={assignment.usageLocation}
              />

              <InfoRow
                label="Malzeme Türü"
                value={
                  assignment.protectiveMaterial
                    .materialType
                }
              />

              <InfoRow
                label="Tedarikçi"
                value={
                  assignment.protectiveMaterial
                    .supplier
                }
              />
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>
            Koruyucu malzeme kaydı bulunmuyor.
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Belgeler
        </Text>

        {documents.length > 0 ? (
          documents.map((file) => (
            <DocumentButton
              key={file.id}
              file={file}
            />
          ))
        ) : (
          <Text style={styles.emptyText}>
            Araç için belge bulunmuyor.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6"
  },
  content: {
    padding: 16,
    paddingBottom: 40
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    backgroundColor: "#f3f4f6"
  },
  loadingText: {
    marginTop: 14,
    color: "#4b5563",
    fontSize: 16
  },
  errorTitle: {
    color: "#991b1b",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center"
  },
  errorText: {
    marginTop: 10,
    color: "#4b5563",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center"
  },
  retryButton: {
    marginTop: 22,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#002c5f"
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  headerCard: {
    padding: 22,
    borderRadius: 18,
    backgroundColor: "#002c5f"
  },
  brand: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 3
  },
  recordCode: {
    marginTop: 18,
    color: "#dbeafe",
    fontSize: 14,
    fontWeight: "700"
  },
  vehicleName: {
    marginTop: 5,
    color: "#ffffff",
    fontSize: 25,
    fontWeight: "800"
  },
  photoList: {
    marginTop: 16
  },
  vehiclePhoto: {
    width: 285,
    height: 190,
    marginRight: 12,
    borderRadius: 16,
    backgroundColor: "#e5e7eb"
  },
  section: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#ffffff"
  },
  sectionTitle: {
    marginBottom: 14,
    color: "#002c5f",
    fontSize: 20,
    fontWeight: "800"
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#d1d5db"
  },
  infoLabel: {
    flex: 1,
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "600"
  },
  infoValue: {
    flex: 1,
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right"
  },
  materialCard: {
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12
  },
  materialName: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800"
  },
  materialCode: {
    marginTop: 3,
    marginBottom: 8,
    color: "#6b7280",
    fontSize: 13
  },
  documentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12
  },
  documentTextContainer: {
    flex: 1,
    marginRight: 12
  },
  documentName: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700"
  },
  documentType: {
    marginTop: 4,
    color: "#6b7280",
    fontSize: 12
  },
  documentAction: {
    color: "#002c5f",
    fontSize: 14,
    fontWeight: "800"
  },
  emptyText: {
    color: "#6b7280",
    fontSize: 14
  }
});