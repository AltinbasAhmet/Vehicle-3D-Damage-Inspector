import { Router } from "express";
import {
  addProtectiveMaterial,
  findProtectiveMaterialById,
  listProtectiveMaterials
} from "../controllers/material.controller";

const materialRouter = Router();

materialRouter.get("/", listProtectiveMaterials);
materialRouter.post("/", addProtectiveMaterial);
materialRouter.get("/:id", findProtectiveMaterialById);

export default materialRouter;