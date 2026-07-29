import { Router } from "express";
import { listVehicleDamageRecords, removeVehicleDamageRecord, saveVehicleDamageRecord } from "../controllers/damage.controller";

const damageRouter = Router({
  mergeParams: true
});

damageRouter.get("/", listVehicleDamageRecords);
damageRouter.post("/", saveVehicleDamageRecord);
damageRouter.delete("/:category", removeVehicleDamageRecord);

export default damageRouter;