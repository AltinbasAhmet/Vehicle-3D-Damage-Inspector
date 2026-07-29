import { NextFunction, Request, Response} from "express";

import { getVehicleByVin } from "../services/vehicle.service";
import { DAMAGE_CATEGORIES,isDamageCategoryId } from "../constants/damage-categories";
import { UpsertDamageRecordInput } from "../types/damage.types";
import { deleteDamageRecord, getDamageRecordsByVehicleId, upsertDamageRecord } from "../services/damage.service";


function parseVIN(rawVIN : string | undefined): string | null {
    
    const normalizedVIN =
      rawVIN
        ?.trim()
        .toUpperCase();

    if (!normalizedVIN)
        return null;


    return normalizedVIN;
}

export function listDamageCategories(
    request:Request,
    response:Response,
    _next:NextFunction
){
        response.status(200).json({
            success: true,
            count:DAMAGE_CATEGORIES.length,
            data:DAMAGE_CATEGORIES
        })
    }



export async function listVehicleDamageRecords(
    request:Request<
        { vin: string }
      >,
    response:Response,
    next:NextFunction
){
    try{
        const normalizedVin=parseVIN(request.params.vin);
        if(!normalizedVin){
            response.status(400).json({
                success: false,
                message:"VIN is required"
            })
            return;
        }

        const vehicle=await getVehicleByVin(normalizedVin);

        if(!vehicle){
            response.status(404).json({
                success: false,
                message:"Vehicle with that VIN number doesn't exists"
            })
            return;
        }

        const damageRecords=await getDamageRecordsByVehicleId(vehicle.id)

        response.status(200).json({
            success: true,
            count:damageRecords.length,
            data:damageRecords
        })

    } catch(error) {
        next(error);
    }
}

export async function saveVehicleDamageRecord(
    request:Request<
        { vin: string },
        unknown,
        UpsertDamageRecordInput
      >,
    response:Response,
    next:NextFunction){
    try{
        const normalizedVin=parseVIN(request.params.vin);
        if(!normalizedVin){
            response.status(400).json({
                success: false,
                message:"VIN is required"
            })
            return;
        }

        const category= request.body.category?.trim().toUpperCase();
        const note= request.body.note?.trim();


        if(!category){
            response.status(400).json({
                success:false,
                message:"The category shouldn't be empty"
            })
            return
        }

        if(!note){
            response.status(400).json({
                success:false,
                message:"The note section shouldn't be empty"
            })
            return
        }

        

        if(!isDamageCategoryId(category)){
            response.status(400).json({
                success:false,
                message:"There is no category on that ID"
            })
            return
        }

        const vehicle =await getVehicleByVin(normalizedVin);

        if(!vehicle){
            response.status(404).json({
                success: false,
                message:"The vehicle cannot be found with corresponding Vin"
            })
            return
        }

        const damageRecord= await upsertDamageRecord(vehicle.id,{category,note})

        response.status(200).json({
            success:true,
            data:damageRecord
        })


    }catch(error){
        next(error);
    }
}

export async function removeVehicleDamageRecord
       (request:Request<
        { vin: string; category:string }
      >,
        response:Response,
        next:NextFunction){
    try{
        const normalizedVin=parseVIN(request.params.vin);
        if(!normalizedVin){
            response.status(400).json({
                success: false,
                message:"VIN is required"
            })
            return;
        }

        const normalizedCategory=request.params.category.trim().toUpperCase();
        

        if(!isDamageCategoryId(normalizedCategory)){
            response.status(400).json({
                success:false,
                message:"There is no category on that ID"
            })
            return
        }


        const vehicle =await getVehicleByVin(normalizedVin);

        if(!vehicle){
            response.status(404).json({
                success: false,
                message:"The vehicle cannot be found with corresponding Vin"
            })
            return
        }

        const damageRecords= await getDamageRecordsByVehicleId(vehicle.id);

        if(!damageRecords.some((record)=>record.category === normalizedCategory)){
            response.status(404).json({
                success:false,
                message:"There is no damaged vehicle in that category"
            })
            return;
        }

        await deleteDamageRecord(vehicle.id,normalizedCategory);

        response.status(200).json({
            success:true,
            message:"The damage record has been deleted"
        })

    }catch(error){
        next(error);
    }
}
