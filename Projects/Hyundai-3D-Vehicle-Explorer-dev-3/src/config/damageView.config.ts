import type {CameraPreset} from "../types/vehicle";


/*
 * Bir hasar kategorisine tıklandığında açılacak parça.
 * null = açılacak parça yok, sadece kamera hareket eder
 * (tavan ve tekerlekler için).
 */
export type DamagePartAction =
|"engine"
|"hood"
|"trunk"
|"frontLeftDoor"
|"frontRightDoor"
|"rearLeftDoor"
|"rearRightDoor"
| null;


export  type DamageViewConfig ={
    camera:CameraPreset;
    openPart: DamagePartAction;
};


/*
 * Modelde:  +X = sağ taraf,  +Z = aracın önü
 * (EXTERIOR_HOTSPOTS'taki far [0.5, 0.65, 1.7] ve
 * kapı kulpu [0.95, 0.78, -0.6] değerlerinden çıkarıldı)
 *
 * Aşağıdaki sayılar başlangıç tahmini. npm run dev açıkken
 * canlı olarak deneyip gözle ayarla — vehicleModel.config.ts
 * içindeki CAMERA_PRESETS de aynı şekilde ayarlanmış.
 */


export const DAMAGE_VIEWS:Record<
    string,
    DamageViewConfig
> = {
    ENGINE: {
        camera: {
            position: [0,4.6,4.5],
            target: [0,0.55,0.2]
        },
        openPart:"hood"
    },
    HOOD: {
        camera: {
            position: [0,2.4,4.8],
            target: [0,0.85,1.4]
        },
        openPart:null
    },
    TRUNK:{
        camera: {
            position: [0,2.0,-4.8],
            target:[0,0.95,-1.7]
        },
        openPart:"trunk"
    },
    ROOF:{
        camera: {
            position: [0,4.6,2.6],
            target:[0,1.2,0]
        },
        openPart:null
    },
    FRONT_LEFT_DOOR:{
        camera: {
            position: [4.2,1.5,2.0],
            target:[0.9,0.9,0.4]
        },
        openPart: "frontLeftDoor"
    },
    FRONT_RIGHT_DOOR:{
        camera: {
            position: [-4.2,1.5,2.0],
            target:[-0.9,0.9,0.4]
        },
        openPart:"frontRightDoor"
    },
    REAR_RIGHT_DOOR: {
    camera: {
      position: [4.2, 1.5, -1.8],
      target: [0.9, 0.9, -0.7]
    },
    openPart: "rearRightDoor"
  },
  REAR_LEFT_DOOR: {
    camera: {
      position: [-4.2, 1.5, -1.8],
      target: [-0.9, 0.9, -0.7]
    },
    openPart: "rearLeftDoor"
  },

  FRONT_RIGHT_WHEEL: {
    camera: {
      position: [3.0, 0.9, 2.8],
      target: [0.85, 0.35, 1.3]
    },
    openPart: null
  },

  FRONT_LEFT_WHEEL: {
    camera: {
      position: [-3.0, 0.9, 2.8],
      target: [-0.85, 0.35, 1.3]
    },
    openPart: null
  },

  REAR_RIGHT_WHEEL: {
    camera: {
      position: [3.0, 0.9, -2.2],
      target: [0.85, 0.35, -1.3]
    },
    openPart: null
  },

  REAR_LEFT_WHEEL: {
    camera: {
      position: [-3.0, 0.9, -2.2],
      target: [-0.85, 0.35, -1.3]
    },
    openPart: null
  }
};