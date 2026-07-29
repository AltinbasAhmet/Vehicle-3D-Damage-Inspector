export interface CreateProtectiveMaterialInput {
  materialCode: string;
  name: string;
  materialType: string;
  supplier?: string;
  standardName?: string;
  certificateNumber?: string;
  description?: string;
}

export interface AssignMaterialToVehicleInput {
  protectiveMaterialId: number;
  quantity: number;
  usageLocation: string;
  notes?: string;
}

export interface UpdateVehicleMaterialInput {
  quantity?: number;
  usageLocation?: string;
  notes?: string | null;
}