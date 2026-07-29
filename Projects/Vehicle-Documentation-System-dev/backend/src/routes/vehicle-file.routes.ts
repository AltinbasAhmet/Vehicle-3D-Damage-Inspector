import { Router } from "express";

import {
  addFileToVehicle,
  listFilesOfVehicle,
  removeFileFromVehicle
} from "../controllers/vehicle-file.controller";

import {
  uploadVehicleFile
} from "../middleware/upload.middleware";

const vehicleFileRouter = Router({
  mergeParams: true
});

vehicleFileRouter.get("/",listFilesOfVehicle);

vehicleFileRouter.post("/",uploadVehicleFile.single("file"),addFileToVehicle);

vehicleFileRouter.delete("/:fileId",removeFileFromVehicle);

export default vehicleFileRouter;