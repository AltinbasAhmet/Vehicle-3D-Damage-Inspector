import { Router } from "express";
import {
  addMaterialToVehicle,
  editVehicleMaterial,
  listMaterialsOfVehicle,
  removeVehicleMaterial
} from "../controllers/vehicle-material.controller";

const vehicleMaterialRouter = Router({
  mergeParams: true
});

vehicleMaterialRouter.get("/", listMaterialsOfVehicle);
vehicleMaterialRouter.post("/", addMaterialToVehicle);
vehicleMaterialRouter.put("/:assignmentId", editVehicleMaterial);
vehicleMaterialRouter.delete("/:assignmentId", removeVehicleMaterial);

export default vehicleMaterialRouter;