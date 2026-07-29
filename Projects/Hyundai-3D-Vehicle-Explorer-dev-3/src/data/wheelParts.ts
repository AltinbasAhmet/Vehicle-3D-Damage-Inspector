import type { WheelPart, WheelPartId } from "../types/vehicle";

export const WHEEL_PARTS: Record<WheelPartId, WheelPart> = {
  brakeDisc: {
    id: "brakeDisc",
    name: "Fren Diski",
    shortDescription: "Ventilasyonlu fren diski (örnek).",
    specs: [
      { label: "Çap", value: "280 mm (örnek)" },
      { label: "Kalınlık", value: "22 mm (örnek)" },
      { label: "Malzeme", value: "Dökme Demir (örnek)" },
    ],
    modelPath: "/models/brake-disc-model.glb",
  },
  brakeCaliper: {
    id: "brakeCaliper",
    name: "Fren Kaliperi",
    shortDescription: "Tek pistonlu kayan kaliper (örnek).",
    specs: [
      { label: "Piston Sayısı", value: "1 (örnek)" },
      { label: "Tip", value: "Kayan Kaliper (örnek)" },
    ],
  },
  rim: {
    id: "rim",
    name: "Jant",
    shortDescription: "Hafif alaşım jant (örnek).",
    specs: [
      { label: "Jant Boyutu", value: "17 inç (örnek)" },
      { label: "Ofset (ET)", value: "45 (örnek)" },
    ],
  },
  suspensionArm: {
    id: "suspensionArm",
    name: "Süspansiyon Kolu",
    shortDescription: "Alt salıncak kolu (örnek).",
    specs: [
      { label: "Tip", value: "Çok Bağlantılı (örnek)" },
      { label: "Malzeme", value: "Alüminyum (örnek)" },
    ],
  },

};