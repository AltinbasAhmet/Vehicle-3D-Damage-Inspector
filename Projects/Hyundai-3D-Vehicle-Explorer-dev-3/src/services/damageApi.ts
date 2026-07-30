import { API_BASE_URL } from "../config/api";

import type { VehicleDamageData } from "../types/damage";


export async function fetchVehicleDamageData(
    recordCode:string
): Promise <VehicleDamageData> {
    const response = await fetch (
    `${API_BASE_URL}/api/public/vehicles/` +
        encodeURIComponent(recordCode)
    );

    const body= await response.json();

    if(!response.ok){
        throw new Error(
            body.message || "Araç bilgisi alınamadı"
        );
    }

    return { //Body datanın hepsini değilde sadece ihtiyacımız olan iki alanı döndürüyoruz
        vehicle:body.data.vehicle,
        damageRecords:body.data.damageRecords
    };
}
