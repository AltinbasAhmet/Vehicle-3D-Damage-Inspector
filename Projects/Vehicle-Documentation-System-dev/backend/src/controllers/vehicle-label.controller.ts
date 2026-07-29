import {
  NextFunction,
  Request,
  Response
} from "express";

import {
  getPublicVehicleByRecordCode
} from "../services/public-vehicle.service";


//In order to prevent some conceptional HTML mistakes that can be caused by the user input 
//This func converts them into the safe inputs 
function escapeHtml(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function showVehicleLabel(
  request: Request<{ recordCode: string }>,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const recordCode = request.params.recordCode
      ?.trim()
      .toUpperCase();

    if (!recordCode) {
      response.status(400).json({
        success: false,
        message: "Vehicle record code is required."
      });
      return;
    }

    const vehicle = await getPublicVehicleByRecordCode(
      recordCode
    );

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message:
          "An active vehicle with this record code was not found."
      });
      return;
    }

    const baseUrl =
      process.env.PUBLIC_BASE_URL ||
      `${request.protocol}://${request.get("host")}`;

    const encodedRecordCode =
      encodeURIComponent(recordCode);

    const qrCodeUrl =
      `${baseUrl}/api/public/vehicles/` +
      `${encodedRecordCode}/qr`;

    const barcodeUrl =
      `${baseUrl}/api/public/vehicles/` +
      `${encodedRecordCode}/barcode`;

    const publicVehicleUrl =
      `${baseUrl}/api/public/vehicles/` +
      encodedRecordCode;

    const html = `
      <!DOCTYPE html>
      <html lang="tr">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />

          <title>
            ${escapeHtml(recordCode)} - Vehicle Label
          </title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              padding: 30px;
              background: #f3f4f6;
              font-family:
                Arial,
                Helvetica,
                sans-serif;
              color: #111827;
            }

            .toolbar {
              width: 900px;
              max-width: 100%;
              margin: 0 auto 16px;
              display: flex;
              justify-content: flex-end;
            }

            .print-button {
              border: none;
              border-radius: 8px;
              padding: 10px 18px;
              background: #002c5f;
              color: white;
              font-size: 14px;
              font-weight: 700;
              cursor: pointer;
            }

            .label {
              width: 900px;
              max-width: 100%;
              min-height: 480px;
              margin: 0 auto;
              padding: 36px;
              background: white;
              border: 3px solid #002c5f;
              border-radius: 16px;
            }

            .header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding-bottom: 18px;
              border-bottom: 2px solid #d1d5db;
            }

            .brand {
              color: #002c5f;
              font-size: 34px;
              font-weight: 800;
              letter-spacing: 3px;
            }

            .title {
              font-size: 18px;
              font-weight: 700;
              text-align: right;
            }

            .vehicle-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 14px 30px;
              margin-top: 24px;
            }

            .info-item {
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 8px;
            }

            .info-label {
              display: block;
              margin-bottom: 4px;
              color: #6b7280;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
            }

            .info-value {
              font-size: 18px;
              font-weight: 700;
              overflow-wrap: anywhere;
            }

            .codes {
              display: grid;
              grid-template-columns: 1fr 230px;
              gap: 30px;
              align-items: center;
              margin-top: 34px;
            }

            .barcode-container,
            .qr-container {
              text-align: center;
            }

            .barcode {
              width: 100%;
              max-height: 150px;
              object-fit: contain;
            }

            .qr {
              width: 200px;
              height: 200px;
              object-fit: contain;
            }

            .code-description {
              margin-top: 8px;
              color: #4b5563;
              font-size: 12px;
            }

            .public-url {
              margin-top: 24px;
              padding-top: 14px;
              border-top: 1px solid #d1d5db;
              color: #4b5563;
              font-size: 11px;
              overflow-wrap: anywhere;
              text-align: center;
            }

            @media print {
              @page {
                size: landscape;
                margin: 10mm;
              }

              body {
                padding: 0;
                background: white;
              }

              .toolbar {
                display: none;
              }

              .label {
                width: 100%;
                border-radius: 0;
                break-inside: avoid;
              }
            }

            @media (max-width: 700px) {
              body {
                padding: 12px;
              }

              .vehicle-info,
              .codes {
                grid-template-columns: 1fr;
              }

              .qr-container {
                order: -1;
              }
            }
          </style>
        </head>

        <body>
          <div class="toolbar">
            <button
              class="print-button"
              onclick="window.print()"
            >
              Etiketi Yazdır
            </button>
          </div>

          <main class="label">
            <header class="header">
              <div class="brand">HYUNDAI</div>

              <div class="title">
                Araç İhracat Bilgi Etiketi
              </div>
            </header>

            <section class="vehicle-info">
              <div class="info-item">
                <span class="info-label">
                  Record Code
                </span>

                <span class="info-value">
                  ${escapeHtml(vehicle.recordCode)}
                </span>
              </div>

              <div class="info-item">
                <span class="info-label">
                  VIN
                </span>

                <span class="info-value">
                  ${escapeHtml(vehicle.vin)}
                </span>
              </div>

              <div class="info-item">
                <span class="info-label">
                  Marka / Model
                </span>

                <span class="info-value">
                  ${escapeHtml(vehicle.make)}
                  ${escapeHtml(vehicle.model)}
                </span>
              </div>

              <div class="info-item">
                <span class="info-label">
                  Model Year
                </span>

                <span class="info-value">
                  ${vehicle.modelYear}
                </span>
              </div>

              <div class="info-item">
                <span class="info-label">
                  Renk
                </span>

                <span class="info-value">
                  ${escapeHtml(vehicle.color)}
                </span>
              </div>

              <div class="info-item">
                <span class="info-label">
                  Motor Tipi
                </span>

                <span class="info-value">
                  ${escapeHtml(vehicle.engineType) || "-"}
                </span>
              </div>
            </section>

            <section class="codes">
              <div class="barcode-container">
                <img
                  class="barcode"
                  src="${barcodeUrl}"
                  alt="Araç barkodu"
                />

              </div>

              <div class="qr-container">
                <img
                  class="qr"
                  src="${qrCodeUrl}"
                  alt="Vehicle QR code"
                />

                <div class="code-description">
                  Scan the QR code to see vehicle details
                </div>
              </div>
            </section>

          </main>
        </body>
      </html>
    `;

    response
      .status(200)
      .type("html")
      .send(html);
  } catch (error) {
    next(error);
  }
}