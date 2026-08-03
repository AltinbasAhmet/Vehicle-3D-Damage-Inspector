import { API_BASE_URL } from "../config/api";
import type { DamageCategory, Vehicle, DamageRecord, CreateVehicleInput, PublicVehicleData, VehicleFile} from "../types/api";

export async function fetchDamageCategories(): Promise<DamageCategory[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/damage-categories`
  );

  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      body.message || "Kategoriler alınamadı."
    );
  }

  return body.data;
}

export async function fetchVehicleByVin(vin: string): Promise<Vehicle | null >  {
    const response = await fetch(
        `${API_BASE_URL}/api/vehicles/vin/${encodeURIComponent(vin)}`
    );

    const body = await response.json();

    if (response.status === 404){
        return null;
    }

    if (!response.ok) {
        throw new Error(
        body.message || "Araç bilgisi alınamadı"
        );
    }

    return body.data;

}

export async function fetchDamageRecords(vin:string): Promise<DamageRecord[]> {
    const response = await fetch(
        `${API_BASE_URL}/api/vehicles/vin/${encodeURIComponent(vin)}/damages`
    );
    const body = await response.json();

    if (!response.ok) {
        throw new Error(
        body.message || "Hasar kayıtları alınamadı"
        );
    }

    return body.data;

}

/*
 * Hasar kaydını kaydeder.
 *
 * Backend upsert kullandığı için "ekle" ve "düzenle" ayrı
 * fonksiyon değil: aynı kategori ikinci kez gönderilirse
 * yeni kayıt açılmaz, mevcut notun üstüne yazılır.
 */
export async function saveDamageRecord(
    vin: string,
    category: string,
    note: string
): Promise<DamageRecord> {
    const response = await fetch(
        `${API_BASE_URL}/api/vehicles/vin/${encodeURIComponent(vin)}/damages`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category, note })
        }
    );

    const body = await response.json();

    if (!response.ok) {
        throw new Error(
        body.message || "Hasar kaydı kaydedilemedi"
        );
    }

    return body.data;

}

/*
 * Hasar kaydını siler.
 *
 * Kategori URL'de gidiyor, gövdede değil — DELETE
 * isteklerinde gövde güvenilir taşınmaz.
 *
 * Dönüş void: backend sadece { success, message } dönüyor,
 * taşınacak veri yok.
 */
export async function deleteDamageRecord(
    vin: string,
    category: string
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/api/vehicles/vin/${encodeURIComponent(vin)}` +
            `/damages/${encodeURIComponent(category)}`,
        {
            method: "DELETE"
        }
    );

    const body = await response.json();

    if (!response.ok) {
        throw new Error(
        body.message || "Hasar kaydı silinemedi"
        );
    }

}

/*
 * Yeni araç oluşturur — araç bulunamadığında açılan form
 * bunu kullanacak.
 */
export async function createVehicle(
    input: CreateVehicleInput
): Promise<Vehicle> {
    const response = await fetch(
        `${API_BASE_URL}/api/vehicles`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input)
        }
    );

    const body = await response.json();

    if (!response.ok) {
        throw new Error(
        body.message || "Araç oluşturulamadı"
        );
    }

    return body.data;

}


export async function fetchPublicVehicle(
    recordCode: string
): Promise<PublicVehicleData | null>{
    const response = await fetch(
    `${API_BASE_URL}/api/public/vehicles/` +
      encodeURIComponent(recordCode)
    );

    const body =await response.json();

    if(response.status === 404)
        return null;

    if(!response.ok)
        throw new Error(body.message || "Araç bilgisi alınamadı");

    return {
        vehicle:body.data.vehicle,
        damageRecords:body.data.damageRecords,
        files:body.data.files
    }


}


export async function fetchVehicleFiles(
  vehicleId: number
): Promise<VehicleFile[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/vehicles/${vehicleId}/files`
  );

  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      body.message || "Dosyalar alınamadı"
    );
  }

  return body.data;
}

export async function uploadVehicleFile(
  vehicleId: number,
  file: File,
  category: string
): Promise<VehicleFile> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("category", category);

  const response = await fetch(
    `${API_BASE_URL}/api/vehicles/${vehicleId}/files`,
    {
      method: "POST",
      body: formData
    }
  );

  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      body.message || "Dosya yüklenemedi"
    );
  }

  return body.data;
}

export async function deleteVehicleFile(
  vehicleId: number,
  fileId: number
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/vehicles/${vehicleId}/files/${fileId}`,
    {
      method: "DELETE"
    }
  );

  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      body.message || "Dosya silinemedi"
    );
  }
}