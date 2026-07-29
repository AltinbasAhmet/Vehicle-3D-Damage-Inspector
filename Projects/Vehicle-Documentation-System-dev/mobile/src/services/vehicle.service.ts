import { API_BASE_URL } from "../config/api";
import {
  PublicVehicleResponse
} from "../types/vehicle.types";

interface ErrorResponse {
  success?: boolean;
  message?: string;
}

export async function getVehicleByRecordCode(
  recordCode: string
): Promise<PublicVehicleResponse> {
  const normalizedRecordCode = recordCode
    .trim()
    .toUpperCase();

  const url =
    `${API_BASE_URL}/api/public/vehicles/` +
    encodeURIComponent(normalizedRecordCode);

  const response = await fetch(url);

  let responseBody:
    | PublicVehicleResponse
    | ErrorResponse;

  try {
    responseBody = await response.json();
  } catch {
    throw new Error(
      "Sunucudan geçerli bir cevap alınamadı."
    );
  }

  if (!response.ok) {
    const errorResponse =
      responseBody as ErrorResponse;

    throw new Error(
      errorResponse.message ||
        "Araç bilgileri getirilemedi."
    );
  }

  return responseBody as PublicVehicleResponse;
}