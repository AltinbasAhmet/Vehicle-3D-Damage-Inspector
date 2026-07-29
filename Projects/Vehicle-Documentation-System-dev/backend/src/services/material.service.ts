import prisma from "../config/prisma";
import { CreateProtectiveMaterialInput, AssignMaterialToVehicleInput,UpdateVehicleMaterialInput } from "../types/material.types";

export async function getAllProtectiveMaterials() {
  return prisma.protectiveMaterial.findMany({
    orderBy: {
      createdAt: "asc"
    }
  });
}

export async function getProtectiveMaterialById(id: number) {
  return prisma.protectiveMaterial.findUnique({
    where: {
      id
    }
  });
}

export async function getProtectiveMaterialByCode(
  materialCode: string
) {
  return prisma.protectiveMaterial.findUnique({
    where: {
      materialCode
    }
  });
}

export async function createProtectiveMaterial(
  input: CreateProtectiveMaterialInput
) {
  return prisma.protectiveMaterial.create({
    data: {
      materialCode: input.materialCode,
      name: input.name,
      materialType: input.materialType,
      supplier: input.supplier,
      standardName: input.standardName,
      certificateNumber: input.certificateNumber,
      description: input.description
    }
  });
}


export async function getVehicleMaterials(vehicleId: number) {
  return prisma.vehicleMaterial.findMany({
    where: {
      vehicleId
    },
    include: {
      protectiveMaterial: true
    },
    orderBy: {
      createdAt: "asc"
    }
  });
}

export async function getVehicleMaterialAssignment(
  vehicleId: number,
  protectiveMaterialId: number
) {
  return prisma.vehicleMaterial.findUnique({
    where: {
      vehicleId_protectiveMaterialId: {
        vehicleId,
        protectiveMaterialId
      }
    }
  });
}

export async function assignMaterialToVehicle(
  vehicleId: number,
  input: AssignMaterialToVehicleInput
) {
  return prisma.vehicleMaterial.create({
    data: {
      vehicleId,
      protectiveMaterialId: input.protectiveMaterialId,
      quantity: input.quantity,
      usageLocation: input.usageLocation,
      notes: input.notes
    },
    include: {
      protectiveMaterial: true //With that part we are not only get the ID of the protectiveMaterial but also reaching to the all information regarding that material
    }
  });
}


export async function getVehicleMaterialById(
  assignmentId: number
) {
  return prisma.vehicleMaterial.findUnique({
    where: {
      id: assignmentId
    },
    include: {
      protectiveMaterial: true
    }
  });
}

export async function updateVehicleMaterial(
  assignmentId: number,
  input: UpdateVehicleMaterialInput
) {
  return prisma.vehicleMaterial.update({
    where: {
      id: assignmentId
    },
    data: {
      quantity: input.quantity,
      usageLocation: input.usageLocation,
      notes: input.notes
    },
    include: {
      protectiveMaterial: true
    }
  });
}

export async function deleteVehicleMaterial(
  assignmentId: number
) {
  return prisma.vehicleMaterial.delete({
    where: {
      id: assignmentId
    }
  });
}