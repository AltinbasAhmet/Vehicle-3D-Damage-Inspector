import {
  NextFunction,
  Request,
  Response
} from "express";

import {
  getPublicVehicleByRecordCode
} from "../services/public-vehicle.service";

import {
  generateCode128Buffer,
  generateQrCodeBuffer
} from "../services/code-image.service";

function normalizeRecordCode(
  rawRecordCode: string | undefined
): string | null {
  const recordCode = rawRecordCode
    ?.trim()
    .toUpperCase();

  return recordCode || null;
}

async function findActiveVehicle(
  recordCode: string,
  response: Response
) {
  const vehicle = await getPublicVehicleByRecordCode(
    recordCode
  );

  if (!vehicle) {
    response.status(404).json({
      success: false,
      message:
        "An active vehicle with this record code was not found."
    });

    return null;
  }

  return vehicle;
}

export async function generateVehicleQrCode(
  request: Request<{ recordCode: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const recordCode = normalizeRecordCode(
      request.params.recordCode
    );

    if (!recordCode) {
      response.status(400).json({
        success: false,
        message: "Vehicle record code is required."
      });
      return;
    }

    const vehicle = await findActiveVehicle(
      recordCode,
      response
    );

    if (!vehicle) {
      return;
    }

    const baseUrl =
      process.env.PUBLIC_BASE_URL || //This parts get the PBUrl from the .env file and use it in here to generate the base URL
      `${request.protocol}://${request.get("host")}`; //If there is no URL address in the .env file it will use the coming request's host information

    const publicVehicleUrl =
      `${baseUrl}/api/public/vehicles/` +
      encodeURIComponent(recordCode);

    const qrCodeBuffer = await generateQrCodeBuffer(
      publicVehicleUrl
    );

    response.setHeader(
      "Content-Type",
      "image/png"
    );

    response.setHeader(
      "Content-Disposition",
      `inline; filename="${recordCode}-qr.png"`
    );

    response.status(200).send(qrCodeBuffer);
  } catch (error) {
    next(error);
  }
}

export async function generateVehicleBarcode(
  request: Request<{ recordCode: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const recordCode = normalizeRecordCode(
      request.params.recordCode
    );

    if (!recordCode) {
      response.status(400).json({
        success: false,
        message: "Vehicle record code is required."
      });
      return;
    }

    const vehicle = await findActiveVehicle(
      recordCode,
      response
    );

    if (!vehicle) {
      return;
    }

    const barcodeBuffer = await generateCode128Buffer(
      recordCode
    );

    response.setHeader(
      "Content-Type",
      "image/png"
    );

    response.setHeader(
      "Content-Disposition",
      `inline; filename="${recordCode}-barcode.png"`
    );

    response.status(200).send(barcodeBuffer);
  } catch (error) {
    next(error);
  }
}