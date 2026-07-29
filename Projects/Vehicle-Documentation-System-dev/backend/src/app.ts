import cors from "cors"; //To get requests from a mobile app to the backend
import express, { Request, Response } from "express";
import { errorHandler} from "./middleware/error.middleware";
import { notFoundHandler} from "./middleware/not-found.middleware";
import vehicleRouter from "./routes/vehicle.routes";
import materialRouter from "./routes/material.routes";
import publicRouter from "./routes/public.routes";
import { listDamageCategories } from "./controllers/damage.controller";



import path from "path";




const app = express();

app.use(cors());

app.use(express.json()); //Helps to read the Json data

//We are testing is the backend connected well
app.get("/api/health", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "Hyundai Vehicle Documentation API is running",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/public", publicRouter);
app.use("/uploads",express.static(path.resolve(process.cwd(), "uploads")));
app.use("/api/vehicles",vehicleRouter);
app.use("/api/materials",materialRouter);
app.get("/api/damage-categories",listDamageCategories)

app.use(notFoundHandler);
app.use(errorHandler);


export default app;