/*Aim of the controller is getting the HTTP request then getting the 
 tools from service and convert it to the a special json format like 
 {"success":true,
  "count": 1,
  "data": [] 
 }
*/

import { NextFunction, Request, Response } from "express";
import { 
    getAllVehicles,
    getVehicleById,
    getVehicleByRecordCode,
    getVehicleByVin,
    createVehicle,
    updateVehicle,
    updateVehicleStatus
} from "../services/vehicle.service";
import { 
    CreateVehicleInput,
    UpdateVehicleInput,
    UpdateVehicleStatusInput
 } from "../types/vehicle.types";

export async function listVehicles(
  request: Request<
  Record<string,never>,
  unknown,
  unknown,
  { status?: string}
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = request.query.status?.trim().toLowerCase();

    let isActive: boolean | undefined;

    if(status === "active"){
        isActive=true;
    }
    else if (status === "inactive"){
        isActive=false;
    }
    else if (status !== undefined && status !== "all"){
        response.status(400).json({
            success: false,
            message: "Status must be active, inactive or all"
        });
        return;
    }


    const vehicles = await getAllVehicles(isActive);

    response.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    next(error);
  }
}

export async function findVehicleById(
    request:Request,
    response: Response,
    next:NextFunction
): Promise<void> {
  try {
    const id = await Number(request.params.id)

    if(!Number.isInteger(id) || id <=0){
        response.status(400).json({
            success: false,
            message: "Vehicle Id must be a positive integer"
        });
        return;
    }

    const vehicle = await getVehicleById(id);

    if (!vehicle){
        response.status(400).json({
            success: false,
            message: "Vehicle not found!"
        });
        return;
    }
    response.status(200).json({
        success: true,
        data: vehicle 
    });
  } catch (error){
    next(error);
  }
}

export async function findVehicleByVin(
    request: Request<{vin: String}>, //It just identfy that the HTTP request will found a parameter which called vin and it will be string
    response: Response,
    next: NextFunction
): Promise<void> {
    try{
        const vin = request.params.vin?.trim().toUpperCase();

        if(!vin || vin.length !== 17){
            response.status(400).json({
                success:false,
                message:"VIN must contain exactly 17 digit number!"
            })
            return;
        }
        const vehicle =await getVehicleByVin(vin);
    
        if(!vehicle){
            response.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
            return;
        }
        response.status(200).json({
            success: true,
            data: vehicle
        });
    } catch(error){
        next(error);
    }
}
export async function findVehicleByRecordCode(
    request: Request<{recordCode:String}>,//It just identfy that the HTTP request will found a parameter which called RecordCode and it will be string
    response: Response,
    next: NextFunction
): Promise<void>{
    try{
        const recordCode = request.params.recordCode?.trim().toUpperCase();
    
        if(!recordCode){
            response.status(400).json({
                success:false,
                message:"Vehicle record is required!"
            });
            return;
        }
        const vehicle =await getVehicleByRecordCode(recordCode);
        
        if(!vehicle){
            response.status(400).json({
                success: false,
                message:"Vehicle not found!"
            });
            return;
        }
        response.status(200).json({
            success: true,
            data: vehicle
        });
    }catch(error){
        next(error);
    }
}
export async function addVehicle(
    request: Request<Record<string,never>,unknown, CreateVehicleInput>,
    response: Response,
    next: NextFunction
): Promise<void> {
    try{
        const currentYear = new Date().getFullYear();
        const maximumModelYear = currentYear +1;
        const {
            recordCode,
            vin,
            make,
            model,
            modelYear,
            color,
            engineType,
            productionDate,
            description
        } =request.body;

        const normalizedRecordCode = recordCode?.trim().toUpperCase();
        const normalizedVin = vin?.trim().toUpperCase();
        const normalizedModel = model?.trim();
        const normalizedColor = color?.trim();

        if(!normalizedRecordCode){
            response.status(400).json({
                success:false,
                message:"Record code is required"
            });
            return;
        }

        if(!normalizedVin || normalizedVin.length !==17) {//It also check is the vin contains 17 char
            response.status(400).json({
                success:false,
                message:"VIN must contain exactly 17 character"
            });
            return;
        }

        if(!normalizedModel){
            response.status(400).json({
                success:false,
                message:"Vehicle model is required"
            });
            return;
        }

        if(!Number.isInteger(modelYear) || modelYear <1967 || modelYear > maximumModelYear){ //The model year at most become one year bigger than the current year
            response.status(400).json({
                success:false,
                message:"Model Year must be a valid integer"
            });
            return;

        }
        
        
            if(!normalizedColor){
            response.status(400).json({
                success:false,
                message:"Vehicle color is required"
            });
            return;
        }


        if(productionDate && Number.isNaN(new Date(productionDate).getTime())){
              response.status(400).json({
                success:false,
                message:"Production date must be a valid date"
            });
            return;
        }

        const vehicle =await createVehicle({
            recordCode:normalizedRecordCode,
            vin:normalizedVin,
            make: make?.trim() || "Hyundai",
            model: normalizedModel,
            modelYear,
            color: normalizedColor,
            engineType: engineType?.trim() || undefined,
            productionDate,
            description: description?.trim() || undefined
        });
        response.status(201).json({
            success: true,
            message:"Vehicle created successfully",
            data:vehicle
        });
    }catch(error){
        next(error);
    }
}
export async function editVehicle(

    request: Request<{id:string},unknown,UpdateVehicleInput>,
    response: Response,
    next: NextFunction
):Promise<void>{
    try{
        const id= Number(request.params.id);

        if(!Number.isInteger(id) || id <=0){
            response.status(400).json({
                success:false,
                message:"Vehicle ID must be positive integer"
            });
            return;            
        }

        const existingVehicle = await getVehicleById(id);
        
        if(!existingVehicle){
            response.status(404).json({
                success:false,
                message:"Vehicle not found"
            });
            return;
        }

        const{
            recordCode,
            vin,
            make,
            model,
            modelYear,
            color,
            engineType,
            productionDate,
            description
        } = request.body;

    const hasAtLeastOneField = recordCode !== undefined ||
        vin !== undefined ||
        make !== undefined ||
        model !== undefined ||
        modelYear !== undefined ||
        color !== undefined ||
        engineType !== undefined ||
        productionDate !== undefined ||
        description !== undefined;

        if(!hasAtLeastOneField){
            response.status(400).json({
                success:false,
                message:"At least one field must be provided for update "
            });
            return;
        }

    const normalizedRecordCode = 
    recordCode === undefined ? 
    undefined : recordCode.trim().toUpperCase();

    const normalizedVin = 
    vin === undefined ? 
    undefined : vin.trim().toUpperCase();

    const normalizedMake = 
    make === undefined ? 
    undefined : make.trim().toUpperCase();

    const normalizedModel = 
    model === undefined ? 
    undefined : model.trim().toUpperCase();

    const normalizedColor = 
    color === undefined ? 
    undefined : color.trim().toUpperCase();

    if(recordCode !== undefined && !normalizedRecordCode){
        response.status(400).json({
            success:false,
            message:"Record code connot be empty"
        });
        return;
    }

    if(
        normalizedVin !== undefined &&
        normalizedVin.length !==17
    ){
        response.status(400).json({
            success:false,
            message:"VIN must contain exactly 17 characters"
        });
        return;
    }

    if(
        model !== undefined &&
        !normalizedModel
    ){
        response.status(400).json({
            success:false,
            message:"Vehicle model cannot be empty"
        });
        return;
    }


    if(
        color !== undefined &&
        !normalizedColor
    ){
        response.status(400).json({
            success:false,
            message:"Vehicle color cannot be empty"
        });
        return;
    }
    
    if(modelYear !== undefined){
        const currentYear = new Date().getFullYear();
        const maximumModelYear = currentYear +1;

        if(
            !Number.isInteger(modelYear) || 
            modelYear < 1967 ||
            modelYear > maximumModelYear
        ) {
            response.status(400).json({
            success:false,
            message: `Model year must be between 1900 and ${maximumModelYear}.`
            
            });
            
         return;
        }
    }

    if(
        productionDate !== undefined &&
        productionDate !== null &&
        Number.isNaN(new Date(productionDate).getTime())
    ){
        response.status(400).json({
            success: false,
            message:"Production date must be a valid date"
        });
        return;
    }

    const updatedVehicle = await updateVehicle(id,{
        recordCode: normalizedRecordCode,
        vin: normalizedVin,
        make: normalizedMake,
        modelYear,
        color:normalizedColor,
        engineType:
            engineType === undefined
                ? undefined
                : engineType === null
                    ? null
                    : engineType.trim() || null,
        productionDate,
        description:
            description === undefined
                ? undefined
                : description === null
                    ? null
                    : description.trim() || null
    });

    response.status(200).json({
        success: true,
        message:"Vehicle update successfully.",
        data:updatedVehicle
    });
} catch (error){
    next(error);
}
}

export async function changeVehicleStatus(
  request: Request<
    { id: string },
    unknown,
    UpdateVehicleStatusInput
  >,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      response.status(400).json({
        success: false,
        message: "Vehicle ID must be a positive integer."
      });
      return;
    }

    const { isActive } = request.body;

    if (typeof isActive !== "boolean") {
      response.status(400).json({
        success: false,
        message: "isActive must be a boolean value."
      });
      return;
    }

    const existingVehicle = await getVehicleById(id);

    if (!existingVehicle) {
      response.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
      return;
    }

    if (existingVehicle.isActive === isActive) {
      response.status(200).json({
        success: true,
        message: isActive
          ? "Vehicle is already active."
          : "Vehicle is already inactive.",
        data: existingVehicle
      });
      return;
    }

    const updatedVehicle = await updateVehicleStatus(id, isActive);

    response.status(200).json({
      success: true,
      message: isActive
        ? "Vehicle activated successfully."
        : "Vehicle deactivated successfully.",
      data: updatedVehicle
    });
  } catch (error) {
    next(error);
  }
}

export async function findVehicle(
  _request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicles = await getAllVehicles();

    response.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    next(error);
  }
}