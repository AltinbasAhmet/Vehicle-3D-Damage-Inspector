import {
  NextFunction,
  Request,
  Response
} from "express";

import {
  getPublicVehicleByRecordCode
} from "../services/public-vehicle.service";

import { getDamageCategoryLabel } from "../constants/damage-categories";

export async function findPublicVehicleByRecordCode(
  request: Request<{ recordCode: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const normalizedRecordCode =
      request.params.recordCode
        ?.trim()
        .toUpperCase();

    if (!normalizedRecordCode) {
      response.status(400).json({
        success: false,
        message: "Vehicle record code is required."
      });
      return;
    }

    const vehicle =
      await getPublicVehicleByRecordCode(
        normalizedRecordCode
      );

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message:
          "An active vehicle with this record code was not found."
      });
      return;
    }

    const filesWithUrl = vehicle.files.map((file) => ({
      ...file,
      fileUrl:
        `${request.protocol}://${request.get("host")}/${file.filePath}`
    }));

    const vehiclePhotos = filesWithUrl.filter(
      (file) =>
        file.category === "VEHICLE_PHOTO"
    );

    const protectiveMaterialPhotos =
      filesWithUrl.filter(
        (file) =>
          file.category ===
          "PROTECTIVE_MATERIAL_PHOTO"
      );

    const shipmentDocuments = filesWithUrl.filter(
      (file) =>
        file.category === "SHIPMENT_DOCUMENT"
    );

    const qualityDocuments = filesWithUrl.filter(
      (file) =>
        file.category === "QUALITY_DOCUMENT"
    );

    const otherFiles = filesWithUrl.filter(
      (file) => file.category === "OTHER"
    );

    response.status(200).json({
      success: true,
      data: {
        vehicle: {
          id: vehicle.id,
          recordCode: vehicle.recordCode,
          vin: vehicle.vin,
          make: vehicle.make,
          model: vehicle.model,
          modelYear: vehicle.modelYear,
          color: vehicle.color,
          engineType: vehicle.engineType,
          productionDate: vehicle.productionDate,
          description: vehicle.description,
          createdAt: vehicle.createdAt,
          updatedAt: vehicle.updatedAt
        },

        shipment: vehicle.shipment,

        protectiveMaterials:
          vehicle.vehicleMaterials,

        damageRecords: vehicle.damageRecords.map((record) => ({
          ...record,
          categoryLabel: getDamageCategoryLabel(record.category)
        })),
        
        files: {
          vehiclePhotos,
          protectiveMaterialPhotos,
          shipmentDocuments,
          qualityDocuments,
          otherFiles
        }
      }
    });
  } catch (error) {
    next(error);
  }
}