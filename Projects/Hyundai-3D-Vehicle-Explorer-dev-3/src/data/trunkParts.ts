import type { TrunkPart, TrunkPartId } from "../types/vehicle";

export const TRUNK_PARTS: Record<TrunkPartId, TrunkPart> = {
  pandizot: {
    id: "pandizot",
    name: "Pandizot",
    shortDescription: "Bagaj pandizotu (örnek).",
    specs: [
      { label: "Uzunlu", value: "1200 mm (örnek)" },
      { label: "Kalınlık", value: "54 mm (örnek)" },
      { label: "Malzeme", value: "Plastik (örnek)" },
    ],
  },
}