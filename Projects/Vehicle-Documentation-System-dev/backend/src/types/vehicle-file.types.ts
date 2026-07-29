export type VehicleFileCategory =
  | "VEHICLE_PHOTO"
  | "PROTECTIVE_MATERIAL_PHOTO"
  | "SHIPMENT_DOCUMENT"
  | "QUALITY_DOCUMENT"
  | "OTHER";

export interface CreateVehicleFileInput {
  originalName: string;
  storedName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  category: VehicleFileCategory;
  description?: string;
}