/*
 * ========================================
 * ARAÇ / MOTOR VERİ TİPLERİ
 * ========================================
 *
 * Bu dosya, 3D katalogdaki bölüm gezinmesi
 * (genel görünüm / motor / kabin / bagaj),
 * kamera geçişleri ve motor parçası bilgi
 * kartları için ortak tipleri tanımlar.
 */

/** Üst nav'daki bölümler. */
export type VehicleSectionId =
  | "overview"
  | "engine"
  | "cabin"
  | "trunk"
  | "wheel";

/** Bir parçanın bilgi panelinde gösterilecek tek bir teknik veri satırı. */
export type PartSpecItem = {
  label: string;
  value: string;
};

/** Motor bölümünde tıklanabilir parçaların kimlikleri. */
export type EnginePartId =
  | "radiator"
  | "injectorPump"
  | "turbocharger"
  | "airFilter"
  | "battery";

/** Bir motor parçasının bilgi panelinde gösterilecek verisi. */
export type EnginePart = {
  id: EnginePartId;
  name: string;
  shortDescription: string;
  specs: PartSpecItem[];
};

/** Tekerlek parça modelleri */

export type WheelPartId=
|"brakeDisc"
|"brakeCaliper"
|"rim"
|"suspensionArm"

export type WheelPart={
id: WheelPartId;
name: string;
shortDescription: string;
specs:PartSpecItem[];
modelPath?: string;
};

export type WheelHotspotConfig ={
  partId: WheelPartId;
  position: Vector3Tuple;
};


/** Bagaj parça modelleri */

export type TrunkPartId=
|"pandizot"


export type TrunkPart={
id: TrunkPartId;
name: string;
shortDescription: string;
specs:PartSpecItem[];
};

export type TrunkHotspotConfig ={
  partId: TrunkPartId;
  position: Vector3Tuple;
};


/** Iç parça modelleri */
export type InteriorPartId=
 |"steeringWheel"
 |"vehicleDigitalDisplay"
 |"gear"
 |"gasPaddle"
 |"brakePaddle"
 |"vehicleInsideVentilationSystem"


export type InteriorPart ={
  id: InteriorPartId;
  name: string;
  shortDescription: string;
  specs: PartSpecItem[];
};

export type InteriorHotspotConfig ={
  partId: InteriorPartId;
  position: Vector3Tuple;

}



/** Dış parça modelleri */
export type ExteriorPartId=
 |"headlight"
 |"brake"
 |"wheel"
 |"doorHandle"


export type ExteriorPart ={
  id: ExteriorPartId;
  name: string;
  shortDescription: string;
  specs: PartSpecItem[];
};

export type ExteriorHotspotConfig ={
  partId: ExteriorPartId;
  position: Vector3Tuple;
}

/** Motor görseli üzerindeki bir hotspot'un yüzdesel konumu (0-100). */
export type HotspotPosition = {
  xPercent: number;
  yPercent: number;
};

/** Hotspot konumu + hangi parçaya ait olduğu. */
export type EngineHotspotConfig = HotspotPosition & {
  partId: EnginePartId;
};

export type Vector3Tuple = [number, number, number];

/** Bir bölüme geçildiğinde kameranın gideceği pozisyon + bakış noktası. */
export type CameraPreset = {
  position: Vector3Tuple;
  target: Vector3Tuple;
};
