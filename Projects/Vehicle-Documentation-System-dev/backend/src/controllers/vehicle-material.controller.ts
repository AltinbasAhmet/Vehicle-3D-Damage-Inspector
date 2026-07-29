import { NextFunction, Request, Response } from "express";
import {
  assignMaterialToVehicle,
  deleteVehicleMaterial,
  getProtectiveMaterialById,
  getVehicleMaterialAssignment,
  getVehicleMaterialById,
  getVehicleMaterials,
  updateVehicleMaterial
} from "../services/material.service";
import { getVehicleById } from "../services/vehicle.service";
import { AssignMaterialToVehicleInput, UpdateVehicleMaterialInput } from "../types/material.types";

function parsePositiveInteger(
  rawValue: string | undefined
): number | null {
  if (!rawValue) {
    return null;
  }

  const value = Number(rawValue);

  if (!Number.isInteger(value) || value <= 0) {
    return null;
  }

  return value;
}

export async function listMaterialsOfVehicle(
  request: Request<{ vehicleId: string }>,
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

    const materials = await getVehicleMaterials(vehicleId);

    response.status(200).json({
      success: true,
      count: materials.length,
      data: materials
    });
  } catch (error) {
    next(error);
  }
}

export async function addMaterialToVehicle(
  request: Request<
    { vehicleId: string },
    unknown,
    AssignMaterialToVehicleInput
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

    const {
      protectiveMaterialId,
      quantity,
      usageLocation,
      notes
    } = request.body;

    if (
      !Number.isInteger(protectiveMaterialId) ||
      protectiveMaterialId <= 0
    ) {
      response.status(400).json({
        success: false,
        message:
          "Protective material ID must be a positive integer."
      });
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      response.status(400).json({
        success: false,
        message: "Quantity must be a positive integer."
      });
      return;
    }

    const normalizedUsageLocation = usageLocation?.trim();

    if (!normalizedUsageLocation) {
      response.status(400).json({
        success: false,
        message: "Usage location is required."
      });
      return;
    }

    const material = await getProtectiveMaterialById(
      protectiveMaterialId
    );

    if (!material) {
      response.status(404).json({
        success: false,
        message: "Protective material was not found."
      });
      return;
    }

    if (!material.isActive) {
      response.status(409).json({
        success: false,
        message:
          "An inactive protective material cannot be assigned."
      });
      return;
    }

    const existingAssignment =
      await getVehicleMaterialAssignment(
        vehicleId,
        protectiveMaterialId
      );

    if (existingAssignment) {
      response.status(409).json({
        success: false,
        message:
          "This protective material is already assigned to the vehicle."
      });
      return;
    }

    const vehicleMaterial = await assignMaterialToVehicle(
      vehicleId,
      {
        protectiveMaterialId,
        quantity,
        usageLocation: normalizedUsageLocation,
        notes: notes?.trim() || undefined
      }
    );

    response.status(201).json({
      success: true,
      message:
        "Protective material assigned to vehicle successfully.",
      data: vehicleMaterial
    });
  } catch (error) {
    next(error);
  }
}

export async function editVehicleMaterial(
  request: Request<
    {
      vehicleId: string;
      assignmentId: string;
    },
    unknown,
    UpdateVehicleMaterialInput
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parsePositiveInteger(
      request.params.vehicleId
    );

    const assignmentId = parsePositiveInteger(
      request.params.assignmentId
    );

    if (vehicleId === null) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    if (assignmentId === null) {
      response.status(400).json({
        success: false,
        message: "Assignment ID must be a positive integer."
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

    const assignment = await getVehicleMaterialById(
      assignmentId
    );

    if (!assignment) {
      response.status(404).json({
        success: false,
        message: "Vehicle material assignment was not found."
      });
      return;
    }

    if (assignment.vehicleId !== vehicleId) {
      response.status(404).json({
        success: false,
        message:
          "This material assignment does not belong to the specified vehicle."
      });
      return;
    }

    const { quantity, usageLocation, notes } = request.body;

    const hasAtLeastOneField =
      quantity !== undefined ||
      usageLocation !== undefined ||
      notes !== undefined;

    if (!hasAtLeastOneField) {
      response.status(400).json({
        success: false,
        message:
          "At least one material assignment field must be provided."
      });
      return;
    }

    if (
      quantity !== undefined &&
      (!Number.isInteger(quantity) || quantity <= 0)
    ) {
      response.status(400).json({
        success: false,
        message: "Quantity must be a positive integer."
      });
      return;
    }

    const normalizedUsageLocation =
      usageLocation === undefined
        ? undefined
        : usageLocation.trim();

    if (
      usageLocation !== undefined &&
      !normalizedUsageLocation
    ) {
      response.status(400).json({
        success: false,
        message: "Usage location cannot be empty."
      });
      return;
    }

    const updatedAssignment = await updateVehicleMaterial(
      assignmentId,
      {
        quantity,
        usageLocation: normalizedUsageLocation,
        notes:
          notes === undefined
            ? undefined
            : notes === null
              ? null
              : notes.trim() || null
      }
    );

    response.status(200).json({
      success: true,
      message:
        "Vehicle material assignment updated successfully.",
      data: updatedAssignment
    });
  } catch (error) {
    next(error);
  }
}

export async function removeVehicleMaterial(
  request: Request<{
    vehicleId: string;
    assignmentId: string;
  }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parsePositiveInteger(
      request.params.vehicleId
    );

    const assignmentId = parsePositiveInteger(
      request.params.assignmentId
    );

    if (vehicleId === null) { //We only check is it null or not bcs the parsePositiveInteger function does the controll step the only step that we need to check is, is it null or not 
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    if (assignmentId === null) {
      response.status(400).json({
        success: false,
        message: "Assignment ID must be a positive integer."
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

    const assignment = await getVehicleMaterialById(
      assignmentId
    );

    if (!assignment) {
      response.status(404).json({
        success: false,
        message: "Vehicle material assignment was not found."
      });
      return;
    }

    if (assignment.vehicleId !== vehicleId) {
      response.status(404).json({
        success: false,
        message:
          "This material assignment does not belong to the specified vehicle."
      });
      return;
    }

    await deleteVehicleMaterial(assignmentId);

    response.status(200).json({
      success: true,
      message:
        "Protective material removed from vehicle successfully."
    });
  } catch (error) {
    next(error);
  }
}