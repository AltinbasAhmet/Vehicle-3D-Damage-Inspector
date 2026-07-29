import prisma from "../config/prisma";
import { 
  CreateVehicleFileInput,
  VehicleFileCategory
 } from "../types/vehicle-file.types";

export async function getVehicleFiles(
  vehicleId: number,
  category?: VehicleFileCategory
) {
  return prisma.vehicleFile.findMany({
    where: {
      vehicleId,
      category
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function getVehicleFileById(
  fileId: number
) {
  return prisma.vehicleFile.findUnique({
    where: {
      id: fileId
    }
  });
}

export async function createVehicleFile(
  vehicleId: number,
  input: CreateVehicleFileInput
) {
  return prisma.vehicleFile.create({
    data: {
      vehicleId,
      originalName: input.originalName,
      storedName: input.storedName,
      filePath: input.filePath,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
      category: input.category,
      description: input.description
    }
  });
}

export async function deleteVehicleFile(
  fileId: number
) {
  return prisma.vehicleFile.delete({
    where: {
      id: fileId
    }
  });
}