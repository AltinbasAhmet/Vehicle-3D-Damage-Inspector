import type { InteriorPart, InteriorPartId } from "../types/vehicle";


export const INTERIOR_PARTS: Record<InteriorPartId, InteriorPart> = {
  steeringWheel: {
    id: "steeringWheel",
    name: "Direksiyon",
    shortDescription: "Araç direksiyonu (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
  vehicleDigitalDisplay: {
    id: "vehicleDigitalDisplay",
    name: "Multimedya Ekranı",
    shortDescription: "Multimedya Ekranı (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
  gear: {
    id: "gear",
    name: "Vites",
    shortDescription: "Araç vites (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
  gasPaddle: {
    id: "gasPaddle",
    name: "Gaz Pedalı",
    shortDescription: "Gaz Pedalı (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
  brakePaddle: {
    id: "brakePaddle",
    name: "Fren Pedalı",
    shortDescription: "Araç fren pedalı (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
  

  vehicleInsideVentilationSystem: {
    id: "vehicleInsideVentilationSystem",
    name: "Araç İçi Soğutma Sistemi",
    shortDescription: "Araç içi soğutma sistemi (örnek).",
    specs: [
      { label: "Uzunluk", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
}
