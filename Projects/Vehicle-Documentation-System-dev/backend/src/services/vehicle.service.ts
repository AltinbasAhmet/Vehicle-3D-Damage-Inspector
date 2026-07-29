import { describe } from "node:test";
import prisma from "../config/prisma";
import { 
    CreateVehicleInput,
    UpdateVehicleInput
} from "../types/vehicle.types";

export async function getAllVehicles(isActive?:boolean) {
  return prisma.vehicle.findMany({ //getting all vehicles inside of the vehicle table
    where:
        isActive === undefined
        ?undefined
        :{
            isActive
        },
    orderBy: {
      createdAt: "desc" //The order is descanding depanding on when they are created
    }
  });
}


export async function getVehicleById(id: number) {
    return prisma.vehicle.findUnique({ 
        //getting unique vehicles that are match with the provided id
        where: {
            id
        },
        include:{
            shipment:true,
            vehicleMaterials:{
                include:{
                    protectiveMaterial: true
                }
            },
            files:{
                orderBy:{
                    createdAt:"desc"
                }
            }
        }
    });
}

export async function getVehicleByVin(vin: string) {
    return prisma.vehicle.findUnique({ 
        //getting unique vehicles that are match with the provided Vin
        where: {
            vin
        },
        include:{
            shipment:true,
            vehicleMaterials:{
                include:{
                    protectiveMaterial: true
                }
            },
            files:{
                orderBy:{
                    createdAt:"desc"
                }
            }
        }
    });
}


export async function getVehicleByRecordCode(recordCode: string) {
    return prisma.vehicle.findUnique({ 
        //getting unique vehicles that are match with the provided recordCode
        where: {
            recordCode
        },include:{
            shipment:true,
            vehicleMaterials:{
                include:{
                    protectiveMaterial: true
                }
            },
            files:{
                orderBy:{
                    createdAt:"desc"
                }
            }
        }
    });
}

export async function createVehicle(input: CreateVehicleInput) { //We are sending the CVI interface as a input of that func
    return prisma.vehicle.create({ 
        data:{
            recordCode: input.recordCode,
            vin: input.vin,
            make: input.make ?? "Hyundai",
            model: input.model,
            modelYear: input.modelYear,
            color: input.color,
            engineType: input.engineType,
            productionDate: input.productionDate?new Date(input.productionDate):null,
            description: input.description
        }
    });
}

export async function updateVehicle(
    id:number,
    input: UpdateVehicleInput 
) {
    return prisma.vehicle.update({
        where:{ //Due to we are updating an existing vehicle we need to use where clause with the given id
            id
        },
        data:{ 
            recordCode: input.recordCode,
            vin: input.vin,
            make: input.make,
            model: input.model,
            modelYear: input.modelYear,
            color: input.color,
            engineType: input.engineType,
            productionDate: input.productionDate === undefined 
            ? undefined: input.productionDate === null
            ? null
            : new Date(input.productionDate),

            description: input.description
        }
    });
}

export async function updateVehicleStatus(
    id: number,
    isActive: boolean
){
    return prisma.vehicle.update({
        where: {
            id
        },
        data:{
            isActive
        }
    });
}