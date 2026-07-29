import fs from "fs/promises";
import path from "path";
import {
  NextFunction,
  Request,
  Response
} from "express";

import { getVehicleById } from "../services/vehicle.service";

import {
  createVehicleFile,
  deleteVehicleFile,
  getVehicleFileById,
  getVehicleFiles
} from "../services/vehicle-file.service";

import {
  VehicleFileCategory
} from "../types/vehicle-file.types";

const allowedCategories =
  new Set<VehicleFileCategory>([
    "VEHICLE_PHOTO",
    "PROTECTIVE_MATERIAL_PHOTO",
    "SHIPMENT_DOCUMENT",
    "QUALITY_DOCUMENT",
    "OTHER"
  ]);

function parsePositiveInteger(
  rawValue: string | undefined
): number | null {
  if (!rawValue) {
    return null;
  }

  const parsedValue = Number(rawValue);

  if (
    !Number.isInteger(parsedValue) ||
    parsedValue <= 0
  ) {
    return null;
  }

  return parsedValue;
}

async function removeUploadedFile(
  uploadedFile: Express.Multer.File | undefined
): Promise<void> {
  if (!uploadedFile) {
    return;
  }

  try {
    await fs.unlink(uploadedFile.path);
  } catch {
    // If the file doesn't exisist we do not need to break down the main request
  }
}

export async function listFilesOfVehicle(
  request: Request<
    { vehicleId: string },
    unknown,
    unknown,
    { category?: string }
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parsePositiveInteger(
      request.params.vehicleId
    );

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

    const normalizedCategory =
      request.query.category
        ?.trim()
        .toUpperCase() as VehicleFileCategory | undefined;

    if (
      normalizedCategory &&
      !allowedCategories.has(normalizedCategory)
    ) {
      response.status(400).json({
        success: false,
        message: "Invalid file category."
      });
      return;
    }

    const files = await getVehicleFiles(
      vehicleId,
      normalizedCategory
    );

    const filesWithUrl = files.map((file) => ({
      ...file,
      fileUrl:
        `${request.protocol}://${request.get("host")}/${file.filePath}`
    }));

    response.status(200).json({
      success: true,
      count: filesWithUrl.length,
      filter: {
        category: normalizedCategory ?? null
      },
      data: filesWithUrl
    });
  } catch (error) {
    next(error);
  }
}

export async function addFileToVehicle(
  request: Request<
    { vehicleId: string },
    unknown,
    {
      category?: string;
      description?: string;
    }
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parsePositiveInteger(
      request.params.vehicleId
    );

    if (vehicleId === null) {
      await removeUploadedFile(request.file);

      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      await removeUploadedFile(request.file);

      response.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
      return;
    }

    if (!request.file) {
      response.status(400).json({
        success: false,
        message: "A file must be provided."
      });
      return;
    }

    const category =
      request.body.category
        ?.trim()
        .toUpperCase() as VehicleFileCategory | undefined;

    if (
      !category ||
      !allowedCategories.has(category)
    ) {
      await removeUploadedFile(request.file);

      response.status(400).json({
        success: false,
        message:
          "A valid file category must be provided."
      });
      return;
    }

    const relativeFilePath = path
      .relative(process.cwd(), request.file.path)
      .replaceAll("\\", "/");

    const createdFile = await createVehicleFile(
      vehicleId,
      {
        originalName: request.file.originalname,
        storedName: request.file.filename,
        filePath: relativeFilePath,
        mimeType: request.file.mimetype,
        fileSize: request.file.size,
        category,
        description:
          request.body.description?.trim() ||
          undefined
      }
    );

    const fileUrl =
      `${request.protocol}://${request.get("host")}/${createdFile.filePath}`;

    response.status(201).json({
      success: true,
      message: "Vehicle file uploaded successfully.",
      data: {
        ...createdFile,
        fileUrl
      }
    });

  } catch (error) {
    await removeUploadedFile(request.file);
    next(error);
  }
}

export async function removeFileFromVehicle(
  request: Request<{
    vehicleId: string;
    fileId: string;
  }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parsePositiveInteger(
      request.params.vehicleId
    );

    const fileId = parsePositiveInteger(
      request.params.fileId
    );

    if (vehicleId === null) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    if (fileId === null) {
      response.status(400).json({
        success: false,
        message: "File ID must be a positive integer."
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

    const fileRecord = await getVehicleFileById(fileId);

    if (!fileRecord) {
      response.status(404).json({
        success: false,
        message: "Vehicle file was not found."
      });
      return;
    }

    if (fileRecord.vehicleId !== vehicleId) {
      response.status(404).json({
        success: false,
        message:
          "This file does not belong to the specified vehicle."
      });
      return;
    }

    const absoluteFilePath = path.resolve(
      process.cwd(),
      fileRecord.filePath
    );

    try {
      await fs.unlink(absoluteFilePath);
    } catch (error) {
      const fileSystemError = error as NodeJS.ErrnoException;

      if (fileSystemError.code !== "ENOENT") {
        throw error;
      }
    }

    await deleteVehicleFile(fileId);

    response.status(200).json({
      success: true,
      message: "Vehicle file deleted successfully."
    });
  } catch (error) {
    next(error);
  }
}