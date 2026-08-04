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
    meshNames:string [];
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
        openPart:"hood",
        meshNames:[]
    },
    HOOD: {
        camera: {
            position: [0,2.4,4.8],
            target: [0,0.85,1.4]
        },
        openPart:null,
        meshNames:["Hood01"]
    },
    TRUNK:{
        camera: {
            position: [0,2.0,-4.8],
            target:[0,0.95,-1.7]
        },
        openPart:"trunk",
        meshNames:["Diggi1"]
    },
    ROOF:{
        camera: {
            position: [0.03,3.21,2.55],
            target:[-0.02,1.97,-0]
        },
        openPart:null,
        meshNames:["Roof01"]
    },
    FRONT_LEFT_DOOR:{
        camera: {
            position: [4.2,1.5,2.0],
            target:[0.9,0.9,0.4]
        },
        openPart: "frontLeftDoor",
        meshNames:["Frnt_Lt"]
    },
    FRONT_RIGHT_DOOR:{
        camera: {
            position: [-4.2,1.5,2.0],
            target:[-0.9,0.9,0.4]
        },
        openPart:"frontRightDoor",
        meshNames:["Frnt_rt"]
    },
    REAR_RIGHT_DOOR: {
    camera: {
      position: [-4.2,1.68,1.04],
      target:[-1.28,1.08,-0.47]
    },
    openPart: "rearRightDoor",
    meshNames:["Back_Rt_Door"]
  },
  REAR_LEFT_DOOR: {
    camera: {
      position: [4.2, 1.68, 1.04],
      target: [-1.28, 1.08, -0.47]
    },
    openPart: "rearLeftDoor",
    meshNames:["Back_Lt_Door"]
  },

  FRONT_LEFT_WHEEL: {
    camera: {
      position: [3.0, 0.9, 2.8],
      target: [0.85, 0.35, 1.3]
    },
    openPart: null,
    meshNames:[]
  },

  FRONT_RIGHT_WHEEL: {
    camera: {
      position: [-3.0, 0.9, 2.8],
      target: [-0.85, 0.35, 1.3]
    },
    openPart: null,
    meshNames:[]
  },

  REAR_LEFT_WHEEL: {
    camera: {
      position: [3.0, 0.9, -2.2],
      target: [0.85, 0.35, -1.3]
    },
    openPart: null,
    meshNames:[]
  },

  REAR_RIGHT_WHEEL: {
    camera: {
      position: [-3.0, 0.9, -2.2],
      target: [-0.85, 0.35, -1.3]
    },
    openPart: null,
    meshNames:[]
  },
  FRONT_RIGHT_BUMPER: {
    camera: {
      position: [-2.45, 0.95, 4.16],
      target: [0.55, 0.12, 0.72]
    },
    openPart: null,
    meshNames:["Front_Bumber004"]
  },
  FRONT_LEFT_BUMPER: {
    camera: {
      position: [2.45, 0.95, 4.16],
      target: [0.55, 0.12, 0.72]
    },
    openPart: null,
    meshNames:["Front_Bumber004"]
  },
  REAR_RIGHT_BUMPER: {
    camera: {
      position: [-2.19, 1.07, -4.29],
      target: [-0.53, 0.45, -0.25]
    },
    openPart: null,
    meshNames:["Rear_Bumber002"]
  },
  REAR_LEFT_BUMPER: {
    camera: {
      position: [2.19, 1.07, -4.29],
      target: [-0.53, 0.45, -0.25]
    },
    openPart: null,
    meshNames:["Rear_Bumber002"]
  },
};
