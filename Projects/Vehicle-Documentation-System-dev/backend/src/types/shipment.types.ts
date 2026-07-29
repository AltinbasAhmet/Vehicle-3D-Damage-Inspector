export interface CreateShipmentInput {
  shipmentNumber: string;
  orderNumber?: string;
  originFactory: string;
  originCountry: string;
  destinationCountry: string;
  destinationPort?: string;
  consignorName?: string;
  consigneeName?: string;
  carrierName?: string;
  plannedShippingDate?: string;
  notes?: string;
}

export interface UpdateShipmentInput {
  shipmentNumber?: string;
  orderNumber?: string | null;
  originFactory?: string;
  originCountry?: string;
  destinationCountry?: string;
  destinationPort?: string | null;
  consignorName?: string | null;
  consigneeName?: string | null;
  carrierName?: string | null;
  plannedShippingDate?: string | null;
  notes?: string | null;
}