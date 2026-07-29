import { Router } from "express";
import {
  addShipment,
  editShipment,
  findShipmentByVehicleId
} from "../controllers/shipment.controller";

const shipmentRouter = Router({
  mergeParams: true
});

shipmentRouter.get("/", findShipmentByVehicleId);
shipmentRouter.post("/", addShipment);
shipmentRouter.put("/", editShipment);

export default shipmentRouter;