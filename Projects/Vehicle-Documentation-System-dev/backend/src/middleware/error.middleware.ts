/*
Aim of this middleware is to response a proper JSON when there is an 
unexpected and undefined error
*/

import { Prisma } from "../generated/prisma/client";  
import { NextFunction, Request, Response } from "express";

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
): void {
  console.error("Unhandled error:", error);

  if(
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" //This is the prisma error code when the unique parameters cause a unique parameters constains 
  ){
    response.status(409).json({ //Response status 409 is valid for when we try to create an isntance with using the  of one unique params that already used
      success: false,
      message: "There is a vehicle with this VIN or record code already exists"
    })
  }

  response.status(500).json({
    success: false,
    message: "An unexpected server error occurred."
  });
}