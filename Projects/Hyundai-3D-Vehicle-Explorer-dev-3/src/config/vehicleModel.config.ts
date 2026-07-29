import type {
  CameraPreset,
  EngineHotspotConfig,
  ExteriorHotspotConfig,
  WheelHotspotConfig,
  TrunkHotspotConfig,
  InteriorHotspotConfig,
} from "../types/vehicle";

/*
 * ========================================
 * KAMERA PRESETLERİ
 * ========================================
 *
 * "overview": varsayılan dış görünüm kamerası.
 * "engine"  : kaput açıldığında geçilen,
 *             motora üstten bakan kamera.
 *
 * Gerçek modeldeki kaput/motor bölmesinin
 * tam konumuna göre bu sayıları gözle
 * ayarlamak yeterli (npm run dev açıkken
 * canlı olarak görebilirsin).
 */
export const CAMERA_PRESETS: Record<
  "overview" | "engine" | "cabinLeft" | "cabinRight"
  | "trunk" | "wheel",
  CameraPreset
> = {
  overview: {
    position: [5, 2.6, 6],
    target: [0, 0.8, 0],
  },

  engine: {
    position: [0, 4.6, 4.5],
    target: [0, 0.55, 0.2],
  },

  cabinLeft: {
    position: [0, 1.2, -0.6],
    target: [0, 1.1, -0.58],
  },

  cabinRight: {
    position: [0, 1.2, -0.6],
    target: [0, 1.1, -0.58],  
  },

  trunk: {
    position: [0, 1.2, -3],
    target: [0, 1.2, -3],
  },

  wheel: {
    position: [3, 0.7, 2.7],
    target: [3, 0.7, 2.7],
  },
};

/*
 * ========================================
 * MOTOR HOTSPOT KONUMLARI
 * ========================================
 *
 * xPercent / yPercent, EngineBayOverlay
 * içindeki placeholder motor görselinin
 * üzerindeki yüzdesel konumdur (0-100).
 *
 * Blender modeli veya gerçek motor fotoğrafı
 * geldiğinde yalnızca bu konumları yeni
 * görsele göre güncellemek yeterli olacak.
 */
export const ENGINE_HOTSPOTS: EngineHotspotConfig[] = [
  { partId: "injectorPump", xPercent: 50, yPercent: 25 },
  { partId: "airFilter", xPercent: 80, yPercent: 50 },
  { partId: "battery", xPercent: 76, yPercent: 32.41 },
  { partId: "radiator", xPercent: 60, yPercent: 70 },
];



export const EXTERIOR_HOTSPOTS: ExteriorHotspotConfig[] = [
  { partId: "headlight", position: [0.5,0.65, 1.7] },
  { partId: "wheel",position: [0.85,0.32, 1.3] },
  { partId: "brake",position: [0.85,0.15, 0.59] },
  { partId: "doorHandle",position: [0.95,0.78, -0.6] },
];


export const WHEEL_HOTSPOTS: WheelHotspotConfig[]=[
  {partId:"brakeDisc", position: [1,0.4,1.25]},
  {partId:"brakeCaliper", position: [1,0.29,1.3]},
  {partId:"rim", position: [1,0.4,-1.425]},
  {partId:"suspensionArm", position: [1,0.48,1.1]},
]


export const TRUNK_HOTSPOTS: TrunkHotspotConfig[]=[
  {partId:"pandizot", position: [0, 1.09, -1.7]},
]


export const INTERIOR_HOTSPOTS: InteriorHotspotConfig[]=[
  {partId:"steeringWheel", position: [-0.38, 0.85, 0.3]},
  {partId:"vehicleDigitalDisplay", position: [0.05, 0.97, 0.483]},
  {partId:"gear", position: [0.008, 0.67, 0.35]},
  {partId:"gasPaddle", position: [-0.53, 0.46, 0.8]},
  {partId:"brakePaddle", position: [-0.40, 0.47, 0.9]},
  {partId:"vehicleInsideVentilationSystem", position: [-0.03, 0.70, 0.37]},

]
