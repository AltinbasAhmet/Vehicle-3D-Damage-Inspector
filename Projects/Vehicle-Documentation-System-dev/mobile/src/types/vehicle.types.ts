export interface PublicVehicle {
  id: number;
  recordCode: string;
  vin: string;
  make: string;
  model: string;
  modelYear: number;
  color: string;
  engineType: string | null;
  productionDate: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  shipmentNumber: string;
  orderNumber: string | null;
  originFactory: string;
  originCountry: string;
  destinationCountry: string;
  destinationPort: string | null;
  consignorName: string | null;
  consigneeName: string | null;
  carrierName: string | null;
  plannedShippingDate: string | null;
  notes: string | null;
}

export interface ProtectiveMaterialAssignment {
  id: number;
  quantity: number;
  usageLocation: string;
  notes: string | null;

  protectiveMaterial: {
    id: number;
    materialCode: string;
    name: string;
    materialType: string;
    supplier: string | null;
    standardName: string | null;
    certificateNumber: string | null;
    description: string | null;
  };
}

export interface VehicleFile {
  id: number;
  originalName: string;
  storedName: string;
  filePath: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  category: string;
  description: string | null;
  createdAt: string;
}

export interface PublicVehicleData {
  vehicle: PublicVehicle;
  shipment: Shipment | null;
  protectiveMaterials: ProtectiveMaterialAssignment[];
  damageRecords: DamageRecord[];

  files: {
    vehiclePhotos: VehicleFile[];
    protectiveMaterialPhotos: VehicleFile[];
    shipmentDocuments: VehicleFile[];
    qualityDocuments: VehicleFile[];
    otherFiles: VehicleFile[];
  };
}

export interface PublicVehicleResponse {
  success: boolean;
  data: PublicVehicleData;
}

export interface DamageRecord{
  id:number;
  vehicleId:number;
  category:string;
  categoryLabel:string;
  note:string;
  createdAt:string;
  updatedAt:string;
}