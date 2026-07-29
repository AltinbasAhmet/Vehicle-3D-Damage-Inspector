//It decides that URL will go to the which Controller

import { Router } from "express";
import {
  addVehicle,
  changeVehicleStatus,
  editVehicle,
  findVehicleById,
  findVehicleByRecordCode,
  findVehicleByVin,
  listVehicles
} from "../controllers/vehicle.controller";
import shipmentRouter from "./shipment.routes";
import vehicleMaterialRouter from "./vehicle-material.routes";
import vehicleFileRouter from "./vehicle-file.routes";
import damageRouter from "./damage.routes";

const vehicleRouter = Router();

vehicleRouter.get("/", listVehicles);
vehicleRouter.post("/", addVehicle);

vehicleRouter.get("/vin/:vin", findVehicleByVin);
vehicleRouter.use("/vin/:vin/damages", damageRouter);
vehicleRouter.get("/record/:recordCode", findVehicleByRecordCode);

vehicleRouter.use("/:vehicleId/shipment", shipmentRouter);
vehicleRouter.use("/:vehicleId/materials",vehicleMaterialRouter);
vehicleRouter.use("/:vehicleId/files",vehicleFileRouter);


vehicleRouter.get("/:id", findVehicleById);
vehicleRouter.put("/:id", editVehicle);
vehicleRouter.patch("/:id/status", changeVehicleStatus); //patch only used for when there will be a only one parameter change

export default vehicleRouter;