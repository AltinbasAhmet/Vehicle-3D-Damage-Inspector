import { NextFunction, Request, Response } from "express";
import {
  createProtectiveMaterial,
  getAllProtectiveMaterials,
  getProtectiveMaterialByCode,
  getProtectiveMaterialById
} from "../services/material.service";
import { CreateProtectiveMaterialInput } from "../types/material.types";

export async function listProtectiveMaterials(
  _request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const materials = await getAllProtectiveMaterials();

    response.status(200).json({
      success: true,
      count: materials.length,
      data: materials
    });
  } catch (error) {
    next(error);
  }
}

export async function findProtectiveMaterialById(
  request: Request<{ id: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      response.status(400).json({
        success: false,
        message: "Material ID must be a positive integer."
      });
      return;
    }

    const material = await getProtectiveMaterialById(id);

    if (!material) {
      response.status(404).json({
        success: false,
        message: "Protective material was not found."
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: material
    });
  } catch (error) {
    next(error);
  }
}

export async function addProtectiveMaterial(
  request: Request<
    Record<string, never>,
    unknown,
    CreateProtectiveMaterialInput
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      materialCode,
      name,
      materialType,
      supplier,
      standardName,
      certificateNumber,
      description
    } = request.body;

    const normalizedMaterialCode = materialCode
      ?.trim()
      .toUpperCase();

    const normalizedName = name?.trim();
    const normalizedMaterialType = materialType?.trim();

    if (!normalizedMaterialCode) {
      response.status(400).json({
        success: false,
        message: "Material code is required."
      });
      return;
    }

    if (!normalizedName) {
      response.status(400).json({
        success: false,
        message: "Material name is required."
      });
      return;
    }

    if (!normalizedMaterialType) {
      response.status(400).json({
        success: false,
        message: "Material type is required."
      });
      return;
    }

    const existingMaterial = await getProtectiveMaterialByCode(
      normalizedMaterialCode
    );

    if (existingMaterial) {
      response.status(409).json({
        success: false,
        message: "A material with this code already exists."
      });
      return;
    }

    const material = await createProtectiveMaterial({
      materialCode: normalizedMaterialCode,
      name: normalizedName,
      materialType: normalizedMaterialType,
      supplier: supplier?.trim() || undefined,
      standardName: standardName?.trim() || undefined,
      certificateNumber:
        certificateNumber?.trim().toUpperCase() || undefined,
      description: description?.trim() || undefined
    });

    response.status(201).json({
      success: true,
      message: "Protective material created successfully.",
      data: material
    });
  } catch (error) {
    next(error);
  }
}