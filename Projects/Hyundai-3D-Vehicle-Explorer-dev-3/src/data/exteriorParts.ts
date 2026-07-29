import type {
  ExteriorPart,
  ExteriorPartId,
} from "../types/vehicle";



export const EXTERIOR_PARTS: Record <
    ExteriorPartId,
    ExteriorPart
> = {
    headlight: {
        id: "headlight",
        name: "Led Far",
        shortDescription: "Tam LED far grubu (örnek).",
        specs: [
            { label: "Tip", value: "Tam LED (örnek)" },
            { label: "Işık Gücü", value: "1200 lm (örnek)" },
            { label: "Otomatik Seviye Ayarı", value: "Var (örnek)" },
    ],
  },
  brake: {
    id: "brake",
    name: "Ön Fren Sistemi",
    shortDescription: "Ventilasyonlu disk fren (örnek).",
    specs: [
      { label: "Tip", value: "Ventilasyonlu Disk (örnek)" },
      { label: "Çap", value: "280 mm (örnek)" },
      { label: "ABS", value: "Var (örnek)" },
    ],
  },
  wheel: {
    id: "wheel",
    name: "Jant ve Lastik",
    shortDescription: "Hafif alaşım jant (örnek).",
    specs: [
      { label: "Jant Boyutu", value: "17 inç (örnek)" },
      { label: "Lastik Ölçüsü", value: "205/45 R17 (örnek)" },
    ],
  },
  doorHandle: {
    id: "doorHandle",
    name: "Kapı Kulpu",
    shortDescription: "Krom kaplama kapı kulpu (örnek).",
    specs: [
      { label: "Tip", value: "Krom Kaplama (örnek)" },
      { label: "Uzaktan Kilit", value: "Var (örnek)" },
    ],
  },
};