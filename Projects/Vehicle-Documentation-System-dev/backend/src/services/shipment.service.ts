import prisma from "../config/prisma";
import {
  CreateShipmentInput,
  UpdateShipmentInput
} from "../types/shipment.types";

export async function getShipmentByVehicleId(vehicleId: number) {
  return prisma.shipment.findUnique({
    where: {
      vehicleId
    }
  });
}

export async function createShipment(
  vehicleId: number,
  input: CreateShipmentInput
) {
  return prisma.shipment.create({
    data: {
      vehicleId,
      shipmentNumber: input.shipmentNumber,
      orderNumber: input.orderNumber,
      originFactory: input.originFactory,
      originCountry: input.originCountry,
      destinationCountry: input.destinationCountry,
      destinationPort: input.destinationPort,
      consignorName: input.consignorName,
      consigneeName: input.consigneeName,
      carrierName: input.carrierName,
      plannedShippingDate: input.plannedShippingDate
        ? new Date(input.plannedShippingDate)
        : null,
      notes: input.notes
    }
  });
}

export async function updateShipment(
  vehicleId: number,
  input: UpdateShipmentInput
) {
  return prisma.shipment.update({
    where: {
      vehicleId
    },
    data: {
      shipmentNumber: input.shipmentNumber,
      orderNumber: input.orderNumber,
      originFactory: input.originFactory,
      originCountry: input.originCountry,
      destinationCountry: input.destinationCountry,
      destinationPort: input.destinationPort,
      consignorName: input.consignorName,
      consigneeName: input.consigneeName,
      carrierName: input.carrierName,
      plannedShippingDate:
        input.plannedShippingDate === undefined
          ? undefined
          : input.plannedShippingDate === null
            ? null
            : new Date(input.plannedShippingDate),
      notes: input.notes
    }
  });
}