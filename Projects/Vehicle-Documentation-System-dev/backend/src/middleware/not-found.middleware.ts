/*
Aim of this middleware is when we are going to an address which are
invalid, instead of showing an empty page it will 
explain the problem
*/

import { Request, Response } from "express";

export function notFoundHandler(
  request: Request,
  response: Response
): void {
  response.status(404).json({
    success: false,
    message: `Route not found: ${request.method} ${request.originalUrl}`
  });
}