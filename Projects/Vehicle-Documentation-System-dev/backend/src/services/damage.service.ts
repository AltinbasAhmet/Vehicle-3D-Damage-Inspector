import prisma from "../config/prisma";
import { UpsertDamageRecordInput } from "../types/damage.types";


export async function getDamageRecordsByVehicleId(vehicleId: number) {
    return prisma.damageRecord.findMany({
        where:{
            vehicleId
        },
        orderBy:{
            createdAt:"desc"
        }
    });
}

export async function upsertDamageRecord(vehicleId: number, input: UpsertDamageRecordInput) {
    return prisma.damageRecord.upsert({
        where: {
            vehicleId_category: {
                vehicleId,
                category: input.category
            }
        },
        create:{
            vehicleId, 
            category: input.category, 
            note: input.note
        },
        update: {
            note:input.note
        }
    });
}

export async function deleteDamageRecord(vehicleId: number, category: string){
    return prisma.damageRecord.delete({
        where: {
            vehicleId_category: {
                vehicleId,
                category:category
            }
        }
    })
}