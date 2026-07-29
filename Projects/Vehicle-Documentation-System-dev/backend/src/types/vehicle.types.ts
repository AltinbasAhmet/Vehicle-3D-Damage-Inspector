export interface CreateVehicleInput {
  recordCode: string;
  vin: string;
  make?: string;
  model: string;
  modelYear: number;
  color: string;
  engineType?: string;
  productionDate?: string;
  description?: string;
}

export interface UpdateVehicleInput {
  recordCode?: string;
  vin?: string;
  make?: string;
  model?: string;
  modelYear?: number;
  color?: string;
  engineType?: string | null;
  productionDate?: string | null;
  description?: string | null;
}

export interface UpdateVehicleStatusInput {
    isActive: boolean;
}