import type {
  EnginePart,
  EnginePartId,
} from "../types/vehicle";

/*
 * ========================================
 * MOTOR PARÇASI VERİLERİ (ÖRNEK / PLACEHOLDER)
 * ========================================
 *
 * Buradaki değerler gerçek Hyundai teknik
 * verileri DEĞİLDİR — yalnızca arayüzün
 * doğru çalıştığını göstermek için örnek
 * olarak girilmiştir.
 *
 * Gerçek üretim verileri elimize geçince
 * (uzunluk, dişli sayısı, üretim/malzeme
 * standardı vb.) yalnızca bu dosyadaki
 * `specs` dizilerini güncellememiz yeterli
 * olacak; arayüz tarafında değişiklik
 * gerekmiyor.
 */
export const ENGINE_PARTS: Record<
  EnginePartId,
  EnginePart
> = {
  radiator: {
    id: "radiator",
    name: "Radyatör",
    shortDescription:
      "Motor soğutma sisteminin ana ısı eşanjörü.",
    specs: [
      { label: "Uzunluk", value: "480 mm (örnek)" },
      { label: "Genişlik", value: "380 mm (örnek)" },
      {
        label: "Malzeme",
        value: "Alüminyum petek / plastik tank (örnek)",
      },
      { label: "Standart", value: "ISO 16750-4 (örnek)" },
    ],
  },

  injectorPump: {
    id: "injectorPump",
    name: "Enjektör Pompası",
    shortDescription:
      "Yakıtı yüksek basınçla enjektörlere ileten pompa ünitesi.",
    specs: [
      {
        label: "Dişli Sayısı",
        value: "6 diş - tahrik dişlisi (örnek)",
      },
      {
        label: "Çalışma Basıncı",
        value: "200 bar (örnek)",
      },
      { label: "Standart", value: "EURO 6d (örnek)" },
    ],
  },

  turbocharger: {
    id: "turbocharger",
    name: "Turbo Şarj Ünitesi",
    shortDescription:
      "Egzoz gazı enerjisiyle emme havasını sıkıştıran ünite.",
    specs: [
      {
        label: "Maks. Devir",
        value: "180.000 dev/dk (örnek)",
      },
      { label: "Maks. Basınç", value: "1.4 bar (örnek)" },
      { label: "Standart", value: "ISO 1585 (örnek)" },
    ],
  },

  airFilter: {
    id: "airFilter",
    name: "Hava Filtresi Kutusu",
    shortDescription:
      "Motora giren havayı temizleyen filtre yuvası.",
    specs: [
      {
        label: "Filtre Tipi",
        value: "Kağıt panel filtre (örnek)",
      },
      {
        label: "Değişim Aralığı",
        value: "15.000 km (örnek)",
      },
      { label: "Standart", value: "ISO 5011 (örnek)" },
    ],
  },

    battery: {
    id: "battery",
    name: "Akü",
    shortDescription:
      "Motora giren havayı temizleyen filtre yuvası.",
    specs: [
      {
        label: "Filtre Tipi",
        value: "Kağıt panel filtre (örnek)",
      },
      {
        label: "Değişim Aralığı",
        value: "15.000 km (örnek)",
      },
      { label: "Standart", value: "ISO 5011 (örnek)" },
    ],
  },
};
