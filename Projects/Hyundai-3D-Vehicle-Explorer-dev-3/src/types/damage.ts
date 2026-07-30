export type DamageRecord ={
    id:number;
    category:string;
    categoryLabel:string;
    note:string;
}

export type VehicleSummary={
    recordCode:string;
    vin:string;
    make:string;
    model:string;
    modelYear:string;
    color:string;
}

export type VehicleDamageData={
    vehicle:VehicleSummary[];
    damageRecords:DamageRecord[];
}