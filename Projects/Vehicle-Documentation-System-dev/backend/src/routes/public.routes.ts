import { Router } from "express";

import {
  findPublicVehicleByRecordCode
} from "../controllers/public-vehicle.controller";

import{
    generateVehicleQrCode,
    generateVehicleBarcode
} from "../controllers/code-image.controller"

import{
    showVehicleLabel
} from "../controllers/vehicle-label.controller"

const publicRouter = Router();

publicRouter.get("/vehicles/:recordCode/qr",generateVehicleQrCode);
publicRouter.get("/vehicles/:recordCode/barcode",generateVehicleBarcode);
publicRouter.get("/vehicles/:recordCode/label",showVehicleLabel);
publicRouter.get("/vehicles/:recordCode",findPublicVehicleByRecordCode);

export default publicRouter;