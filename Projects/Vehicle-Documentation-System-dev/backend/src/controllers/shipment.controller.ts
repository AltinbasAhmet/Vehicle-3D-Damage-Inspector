import { NextFunction, Request, Response } from "express";
import {
  createShipment,
  getShipmentByVehicleId,
  updateShipment
} from "../services/shipment.service";
import { getVehicleById } from "../services/vehicle.service";
import { 
    CreateShipmentInput,
    UpdateShipmentInput
} from "../types/shipment.types";

function parseVehicleId(rawVehicleId: string | undefined): number | null {
  if (!rawVehicleId) {
    return null;
  }

  const vehicleId = Number(rawVehicleId);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    return null;
  }

  return vehicleId;
}

export async function findShipmentByVehicleId(
  request: Request<{ vehicleId: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parseVehicleId(request.params.vehicleId);

    if (vehicleId === null) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
      return;
    }

    const shipment = await getShipmentByVehicleId(vehicleId);

    if (!shipment) {
      response.status(404).json({
        success: false,
        message: "Shipment information was not found for this vehicle."
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: shipment
    });
  } catch (error) {
    next(error);
  }
}

export async function addShipment(
  request: Request<{ vehicleId: string }, unknown, CreateShipmentInput>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parseVehicleId(request.params.vehicleId);

    if (vehicleId === null) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
      return;
    }

    const existingShipment = await getShipmentByVehicleId(vehicleId);

    if (existingShipment) {
      response.status(409).json({
        success: false,
        message: "This vehicle already has shipment information."
      });
      return;
    }

    const {
      shipmentNumber,
      orderNumber,
      originFactory,
      originCountry,
      destinationCountry,
      destinationPort,
      consignorName,
      consigneeName,
      carrierName,
      plannedShippingDate,
      notes
    } = request.body;

    const normalizedShipmentNumber = shipmentNumber
      ?.trim()
      .toUpperCase();

    const normalizedOriginFactory = originFactory?.trim();
    const normalizedOriginCountry = originCountry?.trim();
    const normalizedDestinationCountry =
      destinationCountry?.trim();

    if (!normalizedShipmentNumber) {
      response.status(400).json({
        success: false,
        message: "Shipment number is required."
      });
      return;
    }

    if (!normalizedOriginFactory) {
      response.status(400).json({
        success: false,
        message: "Origin factory is required."
      });
      return;
    }

    if (!normalizedOriginCountry) {
      response.status(400).json({
        success: false,
        message: "Origin country is required."
      });
      return;
    }

    if (!normalizedDestinationCountry) {
      response.status(400).json({
        success: false,
        message: "Destination country is required."
      });
      return;
    }

    if (
      plannedShippingDate &&
      Number.isNaN(new Date(plannedShippingDate).getTime())
    ) {
      response.status(400).json({
        success: false,
        message: "Planned shipping date must be a valid date."
      });
      return;
    }

    const shipment = await createShipment(vehicleId, {
      shipmentNumber: normalizedShipmentNumber,
      orderNumber: orderNumber?.trim() || undefined,
      originFactory: normalizedOriginFactory,
      originCountry: normalizedOriginCountry,
      destinationCountry: normalizedDestinationCountry,
      destinationPort: destinationPort?.trim() || undefined,
      consignorName: consignorName?.trim() || undefined,
      consigneeName: consigneeName?.trim() || undefined,
      carrierName: carrierName?.trim() || undefined,
      plannedShippingDate,
      notes: notes?.trim() || undefined
    });

    response.status(201).json({
      success: true,
      message: "Shipment information created successfully.",
      data: shipment
    });
  } catch (error) {
    next(error);
  }
}

export async function editShipment(
  request: Request<
    { vehicleId: string },
    unknown,
    UpdateShipmentInput
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parseVehicleId(request.params.vehicleId);

    if (vehicleId === null) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
      return;
    }

    const existingShipment = await getShipmentByVehicleId(vehicleId);

    if (!existingShipment) {
      response.status(404).json({
        success: false,
        message: "Shipment information was not found for this vehicle."
      });
      return;
    }

    const {
      shipmentNumber,
      orderNumber,
      originFactory,
      originCountry,
      destinationCountry,
      destinationPort,
      consignorName,
      consigneeName,
      carrierName,
      plannedShippingDate,
      notes
    } = request.body;

    const hasAtLeastOneField =
      shipmentNumber !== undefined ||
      orderNumber !== undefined ||
      originFactory !== undefined ||
      originCountry !== undefined ||
      destinationCountry !== undefined ||
      destinationPort !== undefined ||
      consignorName !== undefined ||
      consigneeName !== undefined ||
      carrierName !== undefined ||
      plannedShippingDate !== undefined ||
      notes !== undefined;

    if (!hasAtLeastOneField) {
      response.status(400).json({
        success: false,
        message: "At least one shipment field must be provided."
      });
      return;
    }

    const normalizedShipmentNumber =
      shipmentNumber === undefined
        ? undefined
        : shipmentNumber.trim().toUpperCase();

    const normalizedOriginFactory =
      originFactory === undefined
        ? undefined
        : originFactory.trim();

    const normalizedOriginCountry =
      originCountry === undefined
        ? undefined
        : originCountry.trim();

    const normalizedDestinationCountry =
      destinationCountry === undefined
        ? undefined
        : destinationCountry.trim();

    if (
      shipmentNumber !== undefined &&
      !normalizedShipmentNumber
    ) {
      response.status(400).json({
        success: false,
        message: "Shipment number cannot be empty."
      });
      return;
    }

    if (
      originFactory !== undefined &&
      !normalizedOriginFactory
    ) {
      response.status(400).json({
        success: false,
        message: "Origin factory cannot be empty."
      });
      return;
    }

    if (
      originCountry !== undefined &&
      !normalizedOriginCountry
    ) {
      response.status(400).json({
        success: false,
        message: "Origin country cannot be empty."
      });
      return;
    }

    if (
      destinationCountry !== undefined &&
      !normalizedDestinationCountry
    ) {
      response.status(400).json({
        success: false,
        message: "Destination country cannot be empty."
      });
      return;
    }

    if (
      plannedShippingDate !== undefined &&
      plannedShippingDate !== null &&
      Number.isNaN(new Date(plannedShippingDate).getTime())
    ) {
      response.status(400).json({
        success: false,
        message: "Planned shipping date must be a valid date."
      });
      return;
    }

    const updatedShipment = await updateShipment(vehicleId, {
      shipmentNumber: normalizedShipmentNumber,

      orderNumber:
        orderNumber === undefined
          ? undefined
          : orderNumber === null
            ? null
            : orderNumber.trim() || null,

      originFactory: normalizedOriginFactory,
      originCountry: normalizedOriginCountry,
      destinationCountry: normalizedDestinationCountry,

      destinationPort:
        destinationPort === undefined
          ? undefined
          : destinationPort === null
            ? null
            : destinationPort.trim() || null,

      consignorName:
        consignorName === undefined
          ? undefined
          : consignorName === null
            ? null
            : consignorName.trim() || null,

      consigneeName:
        consigneeName === undefined
          ? undefined
          : consigneeName === null
            ? null
            : consigneeName.trim() || null,

      carrierName:
        carrierName === undefined
          ? undefined
          : carrierName === null
            ? null
            : carrierName.trim() || null,

      plannedShippingDate,

      notes:
        notes === undefined
          ? undefined
          : notes === null
            ? null
            : notes.trim() || null
    });

    response.status(200).json({
      success: true,
      message: "Shipment information updated successfully.",
      data: updatedShipment
    });
  } catch (error) {
    next(error);
  }
}