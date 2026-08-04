import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
} from "@react-three/drei";
import gsap from "gsap";
import {
  Quaternion,
  Vector3,
} from "three";
import type { Object3D } from "three";

import { GarageEnvironment } from "./GarageEnvironment";
import { VehicleModel } from "./VehicleModel";
import { EngineBayOverlay } from "../engine/EngineBayOverlay";
import { CAMERA_PRESETS } from "../../config/vehicleModel.config";
import type { VehicleSectionId } from "../../types/vehicle";
import { DAMAGE_VIEWS } from "../../config/damageView.config.ts";
import {
  applyDamageHighlight,
  clearDamageHighlight
} from "../../utils/damageHighlight";
import type { SavedMaterial } from "../../utils/damageHighlight";

import { //Import the Icons of the Buttons
  CarFabIcon,
  OpenAllIcon,
  CloseAllIcon,
  FrontRightDoorIcon,
  FrontLeftDoorIcon,
  HoodIcon,
  RearLeftDoorIcon,
  RearRightDoorIcon,
  TrunkIcon,
  EngineIcon,
  BreakDiscIcon,
  CarChairIcon,
} from "./VehicleControlIcons";


import { WheelHotspots } from "../exterior/WheelHotspots";
import {TrunkHotspots} from "../exterior/TrunkHotspots.tsx";
import {InteriorHotspots} from "../exterior/InteriorHotspots.tsx"; 

/*
 * drei'nin OrbitControls bileşeni, altta three-stdlib'in
 * OrbitControls sınıfını instance eder. Burada yalnızca
 * `enabled`, `target` ve `update()` kullandığımız için
 * minimal bir arayüz tanımlıyoruz (tam tipi tekrar
 * tanımlamak yerine daha az kırılgan bir yaklaşım).
 */
export type OrbitControlsHandle = {
  enabled: boolean;
  target: {
    x: number;
    y: number;
    z: number;
  };
  object: {
    position: {
      x: number;
      y: number;
      z: number;
    };
  };
  update: () => void;
};

type VectorValues = {
  x: number;
  y: number;
  z: number;
};

type TransformValues = {
  position: VectorValues;
  rotation: VectorValues;
};

function smootherStep(progress: number) {
  const value = Math.min(
    1,
    Math.max(0, progress),
  );

  return (
    value *
    value *
    value *
    (
      value * (value * 6 - 15) +
      10
    )
  );
}

function readTransform(
  object: Object3D,
): TransformValues {
  return {
    position: {
      x: object.position.x,
      y: object.position.y,
      z: object.position.z,
    },
    rotation: {
      x: object.rotation.x,
      y: object.rotation.y,
      z: object.rotation.z,
    },
  };
}

function ModelLoadingFallback() {
  return (
    <Html center>
      <div className="model-loading">
        Araç modeli yükleniyor...
      </div>
    </Html>
  );
}

/*
 * ========================================
 * KAMERA GEÇİŞİ (CameraRig)
 * ========================================
 *
 * Aktif bölüm ("overview" / "engine") her
 * değiştiğinde, kamerayı ve OrbitControls
 * hedefini ilgili CAMERA_PRESETS değerine
 * yumuşakça (gsap ile) taşır. <Canvas> içinde
 * çalışmalı çünkü useThree yalnızca Canvas'ın
 * içindeki bileşenlerde kullanılabilir.
 */
function CameraRig({ //Gelen parametre çözümlemesi, gelen prop objesinden şu isimleri çıkar, değişken yap der
  activeSection,
  cabinEntrySide,
  controlsRef,
  onOrbitLimitsChange,
  activeDamageCategory,
  resetCameraSignal,
}: {
  activeSection: VehicleSectionId;
  cabinEntrySide: "left" | "right" | null;
  controlsRef: React.RefObject<OrbitControlsHandle | null>;
  activeDamageCategory: string | null;
  resetCameraSignal:number; //Bu bileşen bu propları kabul eder demek için 

  onOrbitLimitsChange:(limits:{
    min:number,
    max:number;
  })=> void;
}) {
  const { camera } = useThree();

  const previousSectionRef =
    useRef<VehicleSectionId>(activeSection);

useEffect(() => {
    if (
      previousSectionRef.current ===
      activeSection
    ) {
      return;
    }

    const previousSection = previousSectionRef.current;
    previousSectionRef.current = activeSection;

    if ( //Eğer kabinden diğer viewlara gidiyorsak limitleri değiştir
      previousSection ==="cabin" &&
      activeSection !== "cabin"
    ) {
      onOrbitLimitsChange({
        min: 2.5,
        max: 15,
      })
    }
    const preset =
      activeSection === "engine"
        ? CAMERA_PRESETS.engine
        : activeSection==="cabin"
         ? cabinEntrySide==="left"
          ? CAMERA_PRESETS.cabinLeft
          : CAMERA_PRESETS.cabinRight
        : activeSection === "trunk"
         ? CAMERA_PRESETS.trunk
         : activeSection === "wheel"
         ? CAMERA_PRESETS.wheel
         : CAMERA_PRESETS.overview;
    

    const controls = controlsRef.current;

    if (controls) {
      controls.enabled = false;
    }

    onOrbitLimitsChange({
      min: 0.05,
      max: 15,
    });

    gsap.killTweensOf(camera.position);

    if (controls) {
      gsap.killTweensOf(controls.target);
    }

    gsap.to(camera.position, {
      x: preset.position[0],
      y: preset.position[1],
      z: preset.position[2],
      duration: 4, //Time needed for camera position move
      ease: "power2.inOut",
      onUpdate: () => {
        controls?.update();
      },
    });

    if (controls) {
      gsap.to(controls.target, {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: 5.5, //Time needed for camera rotation
        ease: "power2.inOut",
        onUpdate: () => {
          controls.update();
        },
        onComplete: () => {
          controls.enabled =
            activeSection !== "engine" 

          if(activeSection === "cabin"){ //Eğer anlık section cabinse değerleri ona göre değiştir
            onOrbitLimitsChange({
              min: 0.05,
              max: 0.5,
            });
          } 
          else if (activeSection === "trunk"){
            onOrbitLimitsChange({
              min: 0.05,
              max: 0.8
            })
          }
          else if (activeSection === "wheel"){
            onOrbitLimitsChange({
              min: 0.1,
              max: 2
            })
          }
          else {
            onOrbitLimitsChange({
              min: 2.5,
              max:15,
            })
          }
        },
      });
    }
  }, [
    activeSection, 
    cabinEntrySide, 
    camera, 
    controlsRef,
    onOrbitLimitsChange,
  ]);

  useEffect(() => {
  if (!activeDamageCategory) {
    return;
  }

  const view = DAMAGE_VIEWS[activeDamageCategory];

  if (!view) {
    return;
  }

  const controls = controlsRef.current;

  if (controls) {
    controls.enabled = false;
  }

  onOrbitLimitsChange({ min: 0.05, max: 15 });

  gsap.killTweensOf(camera.position);

  if (controls) {
    gsap.killTweensOf(controls.target);
  }

  gsap.to(camera.position, {
    x: view.camera.position[0],
    y: view.camera.position[1],
    z: view.camera.position[2],
    duration: 2,
    ease: "power2.inOut",
    onUpdate: () => {
      controls?.update();
    }
  });

  if (controls) {
    gsap.to(controls.target, {
      x: view.camera.target[0],
      y: view.camera.target[1],
      z: view.camera.target[2],
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => {
        controls.update();
      },
      onComplete: () => {
        controls.enabled = true;
        onOrbitLimitsChange({ min: 1.5, max: 15 });
      }
    });
  }
}, [
  activeDamageCategory,
  camera,
  controlsRef,
  onOrbitLimitsChange
]);


  useEffect(()=>{
    if(resetCameraSignal ===0){
      return;
    }
    const controls =controlsRef.current;

    if(controls){
      controls.enabled=false;
    }

    onOrbitLimitsChange({min:0.05, max: 15});

    gsap.killTweensOf(camera.position);

    if(controls){
      gsap.killTweensOf(controls.target);
    }
    
    gsap.to(camera.position,{
      x:CAMERA_PRESETS.overview.position[0],
      y:CAMERA_PRESETS.overview.position[1],
      z:CAMERA_PRESETS.overview.position[2],
      duration:2,
      ease:"power2.inOut",
      onUpdate:()=>{
        controls?.update();
      }
    });

    if(controls){
      gsap.to(controls.target, {
        x:CAMERA_PRESETS.overview.target[0],
        y:CAMERA_PRESETS.overview.target[1],
        z:CAMERA_PRESETS.overview.target[2],
        duration:2,
        ease:"power2.inOut",
        onUpdate:()=>{
          controls.update();
        },
        onComplete:()=>{
          controls.enabled=true;
          onOrbitLimitsChange({min:2.5,max:15});
        }
      });
    }
  } ,[
    resetCameraSignal,
    camera,
    controlsRef,
    onOrbitLimitsChange
  ]);

  return null;
}

type VehicleCanvasProps = {
  activeSection: VehicleSectionId;
  onSectionChange: (
    section: VehicleSectionId,
  ) => void;
  activeDamageCategory: string | null;
  damageMode:boolean;
  resetCameraSignal:number;
  damagedCategories: string[];
};

export function VehicleCanvas({
  activeSection,
  onSectionChange,
  activeDamageCategory,
  damageMode,
  resetCameraSignal,
  damagedCategories,
}: VehicleCanvasProps) {
  const [isHighlightOn, setIsHighlightOn] =
    useState(false);

  const savedMaterialsRef = useRef<SavedMaterial[]>([]);
  const controlsRef =
    useRef<OrbitControlsHandle | null>(null);

  
  const modelRef =
  useRef<Object3D | null>(null);

  const handleModelReady =
  useCallback((model: Object3D) => {
    modelRef.current = model;
  }, []);

  /*
   * ========================================
   * HASAR VURGULAMA
   * ========================================
   */
  useEffect(() => {
    const model = modelRef.current;

    if (!model) {
      return;
    }

    // Önce varsa eski boyamayı temizle
    clearDamageHighlight(savedMaterialsRef.current);
    savedMaterialsRef.current = [];

    if (!isHighlightOn) {
      return;
    }

    /*
     * flatMap: her kategoriyi meshNames dizisine çevirip
     * hepsini tek diziye düzleştiriyor.
     *
     * new Set: tekrarları siliyor. Sol ön ve sağ ön tampon
     * kategorilerinin ikisi de "Front_Bumper004" içeriyor;
     * temizlemezsek aynı mesh iki kez boyanır ve geri
     * alırken turuncu takılı kalır.
     */
    const meshNames = [
      ...new Set(
        damagedCategories.flatMap(
          (category) =>
            DAMAGE_VIEWS[category]?.meshNames ?? []
        )
      )
    ];

    savedMaterialsRef.current = applyDamageHighlight(
      model,
      meshNames
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHighlightOn]);


  const [
    isControlPanelOpen,
    setIsControlPanelOpen,
  ] = useState(false);

  /*
   * ========================================
   * KAPUT
   * ========================================
   */

  const hoodPivotRef =
    useRef<Object3D | null>(null);

  const hoodProgressRef = useRef({
    value: 0,
  });

  const hoodInitialTransformRef =
    useRef<TransformValues | null>(null);

  const [isHoodOpen, setIsHoodOpen] =
    useState(false);

  const [
    isHoodAnimating,
    setIsHoodAnimating,
  ] = useState(false);

  /*
   * ========================================
   * SOL ÖN KAPI
   * ========================================
   */

  const frontLeftDoorPivotRef =
    useRef<Object3D | null>(null);

  const frontLeftDoorProgressRef =
    useRef({
      value: 0,
    });

  const frontLeftDoorInitialTransformRef =
    useRef<TransformValues | null>(null);

  const [
    isFrontLeftDoorOpen,
    setIsFrontLeftDoorOpen,
  ] = useState(false);

  const [
    isFrontLeftDoorAnimating,
    setIsFrontLeftDoorAnimating,
  ] = useState(false);

  /*
   * ========================================
   * SAĞ ÖN KAPI
   * ========================================
   */

  const frontRightDoorPivotRef =
    useRef<Object3D | null>(null);

  const frontRightDoorProgressRef =
    useRef({
      value: 0,
    });

  const frontRightDoorInitialTransformRef =
    useRef<TransformValues | null>(null);

  const [
    isFrontRightDoorOpen,
    setIsFrontRightDoorOpen,
  ] = useState(false);

  const [
    isFrontRightDoorAnimating,
    setIsFrontRightDoorAnimating,
  ] = useState(false);

  /*
   * ========================================
   * SOL ARKA KAPI
   * ========================================
   */

  const rearLeftDoorPivotRef =
    useRef<Object3D | null>(null);

  const rearLeftDoorProgressRef =
    useRef({
      value: 0,
    });

  const rearLeftDoorInitialTransformRef =
    useRef<TransformValues | null>(null);

  const [
    isRearLeftDoorOpen,
    setIsRearLeftDoorOpen,
  ] = useState(false);

  const [
    isRearLeftDoorAnimating,
    setIsRearLeftDoorAnimating,
  ] = useState(false);

  /*
   * ========================================
   * SAĞ ARKA KAPI
   * ========================================
   */

  const rearRightDoorPivotRef =
    useRef<Object3D | null>(null);

  const rearRightDoorProgressRef =
    useRef({
      value: 0,
    });

  const rearRightDoorInitialTransformRef =
    useRef<TransformValues | null>(null);

  const [
    isRearRightDoorOpen,
    setIsRearRightDoorOpen,
  ] = useState(false);

  const [
    isRearRightDoorAnimating,
    setIsRearRightDoorAnimating,
  ] = useState(false);

  /*
   * ========================================
   * BAGAJ
   * ========================================
   */

  const trunkPivotRef =
    useRef<Object3D | null>(null);

  const trunkProgressRef =
    useRef({
      value: 0,
    });

  const trunkInitialTransformRef =
    useRef<TransformValues | null>(null);

  const trunkInitialQuaternionRef =
    useRef<Quaternion | null>(null);

  const [
    isTrunkOpen,
    setIsTrunkOpen,
  ] = useState(false);

  const [
    isTrunkAnimating,
    setIsTrunkAnimating,
  ] = useState(false);

  /*
   * ========================================
   * PANDİZOT
   * ========================================
   */

  const parcelShelfRef =
    useRef<Object3D | null>(null);

  const parcelShelfInitialQuaternionRef =
    useRef<Quaternion | null>(null);

  const parcelShelfInitialPositionRef =
    useRef<VectorValues | null>(null);

  /*
   * ========================================
   * PIVOT CALLBACK'LERİ
   * ========================================
   */

  const handleHoodPivotReady =
    useCallback(
      (hoodPivot: Object3D) => {
        hoodPivotRef.current =
          hoodPivot;

        hoodInitialTransformRef.current =
          readTransform(hoodPivot);

        hoodProgressRef.current.value =
          0;
      },
      [],
    );

  const handleFrontLeftDoorPivotReady =
    useCallback(
      (doorPivot: Object3D) => {
        frontLeftDoorPivotRef.current =
          doorPivot;

        frontLeftDoorInitialTransformRef.current =
          readTransform(doorPivot);

        frontLeftDoorProgressRef.current.value =
          0;
      },
      [],
    );

  const handleFrontRightDoorPivotReady =
    useCallback(
      (doorPivot: Object3D) => {
        frontRightDoorPivotRef.current =
          doorPivot;

        frontRightDoorInitialTransformRef.current =
          readTransform(doorPivot);

        frontRightDoorProgressRef.current.value =
          0;
      },
      [],
    );

  const handleRearLeftDoorPivotReady =
    useCallback(
      (doorPivot: Object3D) => {
        rearLeftDoorPivotRef.current =
          doorPivot;

        rearLeftDoorInitialTransformRef.current =
          readTransform(doorPivot);

        rearLeftDoorProgressRef.current.value =
          0;
      },
      [],
    );

  const handleRearRightDoorPivotReady =
    useCallback(
      (doorPivot: Object3D) => {
        rearRightDoorPivotRef.current =
          doorPivot;

        rearRightDoorInitialTransformRef.current =
          readTransform(doorPivot);

        rearRightDoorProgressRef.current.value =
          0;
      },
      [],
    );

  const handleTrunkPivotReady =
    useCallback(
      (trunkPivot: Object3D) => {
        trunkPivotRef.current =
          trunkPivot;

        trunkInitialTransformRef.current =
          readTransform(trunkPivot);

        trunkInitialQuaternionRef.current =
          trunkPivot.quaternion.clone();

        trunkProgressRef.current.value =
          0;
      },
      [],
    );

  const handleParcelShelfReady =
    useCallback(
      (parcelShelf: Object3D) => {
        parcelShelfRef.current =
          parcelShelf;

        parcelShelfInitialQuaternionRef.current =
          parcelShelf.quaternion.clone();

        parcelShelfInitialPositionRef.current =
          {
            x: parcelShelf.position.x,
            y: parcelShelf.position.y,
            z: parcelShelf.position.z,
          };
      },
      [],
    );

  /*
   * ========================================
   * KAPUT HAREKETİ
   * ========================================
   */

  const updateHoodTransform = (
    progress: number,
    hoodPivot: Object3D,
    initialTransform: TransformValues,
  ) => {
    const maximumAngleDegrees = 50;

    const maximumAngleRadians =
      (maximumAngleDegrees * Math.PI) /
      180;

    const maximumLift = 0.16;
    const maximumForward = 0.38;

    const smoothProgress =
      smootherStep(progress);

    const translationProgress =
      Math.pow(smoothProgress, 0.72);

    const currentAngle =
      maximumAngleRadians *
      smoothProgress;

    const translationAngle =
      maximumAngleRadians *
      translationProgress;

    const lift =
      maximumLift *
      Math.sin(translationAngle);

    const forward =
      maximumForward *
      (1 - Math.cos(translationAngle));

    hoodPivot.rotation.set(
      initialTransform.rotation.x -
        currentAngle,
      initialTransform.rotation.y,
      initialTransform.rotation.z,
    );

    hoodPivot.position.set(
      initialTransform.position.x,
      initialTransform.position.y +
        lift,
      initialTransform.position.z +
        forward,
    );
  };

  const toggleHood = useCallback(() => {
    const hoodPivot =
      hoodPivotRef.current;

    const initialTransform =
      hoodInitialTransformRef.current;

    if (
      !hoodPivot ||
      !initialTransform ||
      isHoodAnimating
    ) {
      return;
    }

    const nextOpenState =
      !isHoodOpen;

    setIsHoodAnimating(true);

    gsap.killTweensOf(
      hoodProgressRef.current,
    );

    gsap.to(hoodProgressRef.current, {
      value: nextOpenState ? 1 : 0,
      duration: 1.6,
      ease: "none",

      onUpdate: () => {
        updateHoodTransform(
          hoodProgressRef.current.value,
          hoodPivot,
          initialTransform,
        );
      },

      onComplete: () => {
        const finalProgress =
          nextOpenState ? 1 : 0;

        hoodProgressRef.current.value =
          finalProgress;

        updateHoodTransform(
          finalProgress,
          hoodPivot,
          initialTransform,
        );

        setIsHoodOpen(nextOpenState);
        setIsHoodAnimating(false);
      },
    });
  }, [isHoodOpen, isHoodAnimating]);

  /*
   * ========================================
   * BÖLÜM DEĞİŞİNCE KAPUT OTOMASYONU
   * ========================================
   *
   * "Motor Bölümü" seçildiğinde kaput
   * otomatik açılır; başka bir bölüme
   * geçildiğinde otomatik kapanır.
   */
  useEffect(() => {
    if (isHoodAnimating) {
      return;
    }

    if (
      activeSection === "engine" &&
      !isHoodOpen
    ) {
      toggleHood();
    } else if (
      activeSection !== "engine" &&
      isHoodOpen
    ) {
      toggleHood();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  /*
   * ========================================
   * KAPI HAREKETLERİ
   * ========================================
   */

  const updateDoorTransform = (
    progress: number,
    doorPivot: Object3D,
    initialTransform: TransformValues,
    direction: 1 | -1,
  ) => {
    const maximumAngleDegrees = 52;

    const maximumAngleRadians =
      (maximumAngleDegrees * Math.PI) /
      180;

    const currentAngle =
      maximumAngleRadians *
      smootherStep(progress);

    doorPivot.position.set(
      initialTransform.position.x,
      initialTransform.position.y,
      initialTransform.position.z,
    );

    doorPivot.rotation.set(
      initialTransform.rotation.x,
      initialTransform.rotation.y +
        currentAngle * direction,
      initialTransform.rotation.z,
    );
  };

  const animateDoor = (
    progressRef: React.MutableRefObject<{
      value: number;
    }>,
    doorPivot: Object3D,
    initialTransform: TransformValues,
    nextOpenState: boolean,
    direction: 1 | -1,
    setAnimating: (
      value: boolean,
    ) => void,
    setOpen: (
      value: boolean,
    ) => void,
  ) => {
    setAnimating(true);

    gsap.killTweensOf(
      progressRef.current,
    );

    gsap.to(progressRef.current, {
      value: nextOpenState ? 1 : 0,
      duration: 1.25,
      ease: "none",

      onUpdate: () => {
        updateDoorTransform(
          progressRef.current.value,
          doorPivot,
          initialTransform,
          direction,
        );
      },

      onComplete: () => {
        const finalProgress =
          nextOpenState ? 1 : 0;

        progressRef.current.value =
          finalProgress;

        updateDoorTransform(
          finalProgress,
          doorPivot,
          initialTransform,
          direction,
        );

        setOpen(nextOpenState);
        setAnimating(false);
      },
    });
  };

  const toggleFrontLeftDoor = () => {
    const doorPivot =
      frontLeftDoorPivotRef.current;

    const initialTransform =
      frontLeftDoorInitialTransformRef.current;

    if (
      !doorPivot ||
      !initialTransform ||
      isFrontLeftDoorAnimating
    ) {
      return;
    }

    animateDoor(
      frontLeftDoorProgressRef,
      doorPivot,
      initialTransform,
      !isFrontLeftDoorOpen,
      -1,
      setIsFrontLeftDoorAnimating,
      setIsFrontLeftDoorOpen,
    );
  };

  const toggleFrontRightDoor = () => {
    const doorPivot =
      frontRightDoorPivotRef.current;

    const initialTransform =
      frontRightDoorInitialTransformRef.current;

    if (
      !doorPivot ||
      !initialTransform ||
      isFrontRightDoorAnimating
    ) {
      return;
    }

    animateDoor(
      frontRightDoorProgressRef,
      doorPivot,
      initialTransform,
      !isFrontRightDoorOpen,
      1,
      setIsFrontRightDoorAnimating,
      setIsFrontRightDoorOpen,
    );
  };

  const toggleRearLeftDoor = () => {
    const doorPivot =
      rearLeftDoorPivotRef.current;

    const initialTransform =
      rearLeftDoorInitialTransformRef.current;

    if (
      !doorPivot ||
      !initialTransform ||
      isRearLeftDoorAnimating
    ) {
      return;
    }

    animateDoor(
      rearLeftDoorProgressRef,
      doorPivot,
      initialTransform,
      !isRearLeftDoorOpen,
      -1,
      setIsRearLeftDoorAnimating,
      setIsRearLeftDoorOpen,
    );
  };

  const toggleRearRightDoor = () => {
    const doorPivot =
      rearRightDoorPivotRef.current;

    const initialTransform =
      rearRightDoorInitialTransformRef.current;

    if (
      !doorPivot ||
      !initialTransform ||
      isRearRightDoorAnimating
    ) {
      return;
    }

    animateDoor(
      rearRightDoorProgressRef,
      doorPivot,
      initialTransform,
      !isRearRightDoorOpen,
      1,
      setIsRearRightDoorAnimating,
      setIsRearRightDoorOpen,
    );
  };


     /*
 * ========================================
 * BÖLÜM DEĞİŞİNCE KABİN OTOMASYONU
 * ========================================
 */
const [cabinEntrySide, setCabinEntrySide] =
  useState<"left" | "right" | null>(null);


const [orbitDistanceLimits, setOrbitDistanceLimits,]
= useState({min:2.5,max: 15,}); 


useEffect(() => {
  if (activeSection === "cabin") {
    if (cabinEntrySide !== null) {
      return;
    }

    const leftX =
      frontLeftDoorPivotRef.current
        ?.position.x ?? -1;

    const rightX =
      frontRightDoorPivotRef.current
        ?.position.x ?? 1;

    const cameraX =
      controlsRef.current?.object
        .position.x ?? 0;

    const side: "left" | "right" =
      Math.abs(cameraX - leftX) <=
      Math.abs(cameraX - rightX)
        ? "left"
        : "right";

    setCabinEntrySide(side);

    if (
      side === "left" &&
      !isFrontLeftDoorOpen &&
      !isFrontLeftDoorAnimating
    ) {
      toggleFrontLeftDoor();
    } else if (
      side === "right" &&
      !isFrontRightDoorOpen &&
      !isFrontRightDoorAnimating
    ) {
      toggleFrontRightDoor();
    }
  } else if (cabinEntrySide !== null) {
    if (
      cabinEntrySide === "left" &&
      isFrontLeftDoorOpen &&
      !isFrontLeftDoorAnimating
    ) {
      toggleFrontLeftDoor();
    } else if (
      cabinEntrySide === "right" &&
      isFrontRightDoorOpen &&
      !isFrontRightDoorAnimating
    ) {
      toggleFrontRightDoor();
    }

    setCabinEntrySide(null);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeSection]);



  /*
   * ========================================
   * BAGAJ VE PANDİZOT HAREKETİ
   * ========================================
   */

  const updateTrunkTransform = (
    progress: number,
    trunkPivot: Object3D,
    initialTransform: TransformValues,
    initialQuaternion: Quaternion,
  ) => {
    const maximumAngleDegrees = 68;

    const maximumAngleRadians =
      (maximumAngleDegrees * Math.PI) /
      180;

    const currentAngle =
      maximumAngleRadians *
      smootherStep(progress);

    trunkPivot.position.set(
      initialTransform.position.x,
      initialTransform.position.y,
      initialTransform.position.z,
    );

    const openingQuaternion =
      new Quaternion().setFromAxisAngle(
        new Vector3(1, 0, 0),
        currentAngle,
      );

    trunkPivot.quaternion
      .copy(initialQuaternion)
      .multiply(openingQuaternion);
  };

  const updateParcelShelfTransform = (
    progress: number,
    parcelShelf: Object3D,
    initialQuaternion: Quaternion,
    initialPosition: VectorValues,
  ) => {
    const maximumAngleDegrees = 16;

    const currentAngle =
      (
        maximumAngleDegrees *
        Math.PI /
        180
      ) * smootherStep(progress);

    parcelShelf.position.set(
      initialPosition.x,
      initialPosition.y,
      initialPosition.z,
    );

    const openingQuaternion =
      new Quaternion().setFromAxisAngle(
        new Vector3(1, 0, 0),
        currentAngle,
      );

    parcelShelf.quaternion
      .copy(initialQuaternion)
      .multiply(openingQuaternion);
  };

  const toggleTrunk = () => {
    const trunkPivot =
      trunkPivotRef.current;

    const initialTransform =
      trunkInitialTransformRef.current;

    const initialQuaternion =
      trunkInitialQuaternionRef.current;

    const parcelShelf =
      parcelShelfRef.current;

    const parcelShelfInitialQuaternion =
      parcelShelfInitialQuaternionRef.current;

    const parcelShelfInitialPosition =
      parcelShelfInitialPositionRef.current;

    if (
      !trunkPivot ||
      !initialTransform ||
      !initialQuaternion ||
      isTrunkAnimating
    ) {
      console.error(
        "Bagaj pivotu veya başlangıç değerleri hazır değil.",
      );

      return;
    }

    const nextOpenState =
      !isTrunkOpen;

    setIsTrunkAnimating(true);

    gsap.killTweensOf(
      trunkProgressRef.current,
    );

    gsap.to(
      trunkProgressRef.current,
      {
        value: nextOpenState ? 1 : 0,
        duration: 1.45,
        ease: "none",

        onUpdate: () => {
          const currentProgress =
            trunkProgressRef.current.value;

          updateTrunkTransform(
            currentProgress,
            trunkPivot,
            initialTransform,
            initialQuaternion,
          );

          if (
            parcelShelf &&
            parcelShelfInitialQuaternion &&
            parcelShelfInitialPosition
          ) {
            updateParcelShelfTransform(
              currentProgress,
              parcelShelf,
              parcelShelfInitialQuaternion,
              parcelShelfInitialPosition,
            );
          }
        },

        onComplete: () => {
          const finalProgress =
            nextOpenState ? 1 : 0;

          trunkProgressRef.current.value =
            finalProgress;

          updateTrunkTransform(
            finalProgress,
            trunkPivot,
            initialTransform,
            initialQuaternion,
          );

          if (
            parcelShelf &&
            parcelShelfInitialQuaternion &&
            parcelShelfInitialPosition
          ) {
            updateParcelShelfTransform(
              finalProgress,
              parcelShelf,
              parcelShelfInitialQuaternion,
              parcelShelfInitialPosition,
            );
          }

          setIsTrunkOpen(
            nextOpenState,
          );

          setIsTrunkAnimating(
            false,
          );
        },
      },
    );
  };


  useEffect(() => {
  if (isTrunkAnimating) {
    return;
  }

  if (
    activeSection === "trunk" &&
    !isTrunkOpen
  ) {
    toggleTrunk();
  } else if (
    activeSection !== "trunk" &&
    isTrunkOpen
  ) {
    toggleTrunk();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeSection]);

useEffect(() => {
  const view = activeDamageCategory
    ? DAMAGE_VIEWS[activeDamageCategory]
    : null;

  const partToOpen = view?.openPart ?? null;

  // Önce ilgisiz olanları kapat
  if (isHoodOpen && partToOpen !== "hood") toggleHood();
  if (isTrunkOpen && partToOpen !== "trunk") toggleTrunk();

  if (isFrontLeftDoorOpen && partToOpen !== "frontLeftDoor")
    toggleFrontLeftDoor();

  if (isFrontRightDoorOpen && partToOpen !== "frontRightDoor")
    toggleFrontRightDoor();

  if (isRearLeftDoorOpen && partToOpen !== "rearLeftDoor")
    toggleRearLeftDoor();

  if (isRearRightDoorOpen && partToOpen !== "rearRightDoor")
    toggleRearRightDoor();

  // Sonra gerekeni aç
  if (partToOpen === "hood" && !isHoodOpen) toggleHood();
  if (partToOpen === "trunk" && !isTrunkOpen) toggleTrunk();

  if (partToOpen === "frontLeftDoor" && !isFrontLeftDoorOpen)
    toggleFrontLeftDoor();

  if (partToOpen === "frontRightDoor" && !isFrontRightDoorOpen)
    toggleFrontRightDoor();

  if (partToOpen === "rearLeftDoor" && !isRearLeftDoorOpen)
    toggleRearLeftDoor();

  if (partToOpen === "rearRightDoor" && !isRearRightDoorOpen)
    toggleRearRightDoor();

  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeDamageCategory]);





  return (
    <div className="vehicle-viewer-wrapper">
      <div className="vehicle-canvas">
        <Canvas
          shadows
          camera={{
            position: CAMERA_PRESETS.overview.position,
            fov: 38,
            near: 0.1,
            far: 1000,
          }}
        >
          <color
            attach="background"
            args={["#f4f6f8"]}
          />

            
          <ambientLight intensity={0.6} /> 

          <directionalLight
            castShadow
            position={[5, 8, 5]}
            intensity={1.4}
          />

          <Suspense
            fallback={
              <ModelLoadingFallback />
            }
          >
            <VehicleModel
              onHoodPivotReady={
                handleHoodPivotReady
              }
              onFrontLeftDoorPivotReady={
                handleFrontLeftDoorPivotReady
              }
              onFrontRightDoorPivotReady={
                handleFrontRightDoorPivotReady
              }
              onRearLeftDoorPivotReady={
                handleRearLeftDoorPivotReady
              }
              onRearRightDoorPivotReady={
                handleRearRightDoorPivotReady
              }
              onTrunkPivotReady={
                handleTrunkPivotReady
              }
              onParcelShelfReady={
                handleParcelShelfReady
              }
              onModelReady={handleModelReady}
            />

            <GarageEnvironment />


            <WheelHotspots
              visible={!damageMode && activeSection === "wheel"}
              occludeRef={modelRef}
              controlsRef={controlsRef}
            />

            <TrunkHotspots
              visible={!damageMode && activeSection === "trunk"}
              occludeRef={modelRef}
            />

            <InteriorHotspots
              visible={!damageMode && activeSection === "cabin"}
              occludeRef={modelRef}
            />

            <Environment preset="studio" />

            <ContactShadows
              position={[0, 0.01, 0]}
              opacity={0.3}
              scale={12}
              blur={2.5}
              far={6}
            />
          </Suspense>

          <CameraRig
            activeSection={activeSection}
            cabinEntrySide={cabinEntrySide}
            controlsRef={controlsRef}
            onOrbitLimitsChange={setOrbitDistanceLimits}
            activeDamageCategory={activeDamageCategory}
            resetCameraSignal={resetCameraSignal}
          />

          <OrbitControls
            ref={controlsRef as never}
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enablePan={true}
            minDistance={orbitDistanceLimits.min}
            maxDistance={orbitDistanceLimits.max}
            //Yer içine girmeme
            minPolarAngle={Math.PI / 2.7}
            maxPolarAngle={Math.PI / 1.9}
            target={CAMERA_PRESETS.overview.target}
          />
        </Canvas>
      </div>

      <EngineBayOverlay
        visible={!damageMode && activeSection === "engine"}
      />

      {!damageMode && (<div className="vehicle-fab-wrap">

        {activeSection !== "overview" ? (
          <button
            type="button"
            className="vehicle-fab"
            aria-label="Genel Görünüme Dön"
            onClick={() => onSectionChange("overview")}
          >
            ↩
          </button>
        ) : null}
        
{activeSection === "overview" ? (        
        <div
          className={
            isControlPanelOpen
              ? "vehicle-fab-panel visible"
              : "vehicle-fab-panel"
          }
        >
          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleHood}
            disabled={isHoodAnimating}
          >
            <HoodIcon />
            <span>
              {isHoodOpen ? "Kaputu Kapat" : "Kaputu Aç"}
            </span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleFrontLeftDoor}
            disabled={isFrontLeftDoorAnimating}
          >
            <FrontLeftDoorIcon />
            <span>
              {isFrontLeftDoorOpen
                ? "Sol Ön Kapıyı Kapat"
                : "Sol Ön Kapıyı Aç"}
            </span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleFrontRightDoor}
            disabled={isFrontRightDoorAnimating}
          >
            <FrontRightDoorIcon />
            <span>
              {isFrontRightDoorOpen
                ? "Sağ Ön Kapıyı Kapat"
                : "Sağ Ön Kapıyı Aç"}
            </span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleRearLeftDoor}
            disabled={isRearLeftDoorAnimating}
          >
            <RearLeftDoorIcon />
            <span>
              {isRearLeftDoorOpen
                ? "Sol Arka Kapıyı Kapat"
                : "Sol Arka Kapıyı Aç"}
            </span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleRearRightDoor}
            disabled={isRearRightDoorAnimating}
          >
            <RearRightDoorIcon />
            <span>
              {isRearRightDoorOpen
                ? "Sağ Arka Kapıyı Kapat"
                : "Sağ Arka Kapıyı Aç"}
            </span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={toggleTrunk}
            disabled={isTrunkAnimating}
          >
            <TrunkIcon />
            <span>
              {isTrunkOpen ? "Bagajı Kapat" : "Bagajı Aç"}
            </span>
          </button>


          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={() => {
              if (!isHoodOpen) toggleHood();
              if (!isFrontLeftDoorOpen) toggleFrontLeftDoor();
              if (!isFrontRightDoorOpen) toggleFrontRightDoor();
              if (!isRearLeftDoorOpen) toggleRearLeftDoor();
              if (!isRearRightDoorOpen) toggleRearRightDoor();
              if (!isTrunkOpen) toggleTrunk();
            }}
          >
            <OpenAllIcon />
            <span>Tümünü Aç</span>
          </button>

          <button
            type="button"
            className="vehicle-fab-icon-button"
            onClick={() => {
              if (isHoodOpen) toggleHood();
              if (isFrontLeftDoorOpen) toggleFrontLeftDoor();
              if (isFrontRightDoorOpen) toggleFrontRightDoor();
              if (isRearLeftDoorOpen) toggleRearLeftDoor();
              if (isRearRightDoorOpen) toggleRearRightDoor();
              if (isTrunkOpen) toggleTrunk();
            }}
          >
            <CloseAllIcon />
            <span>Tümünü Kapa</span>
          </button>


        
  </div>
): null }


{activeSection ==="overview"? (       
        <button
          type="button"
          className="vehicle-fab"
          aria-label="İç Kabin"
          onClick={() =>
      onSectionChange("cabin")
          }
        >
          <CarChairIcon />

        </button>
 
):null}

{activeSection ==="overview"? (
        <button
          type="button"
          className="vehicle-fab"
          aria-label="Bagaj"
          onClick={() =>
      onSectionChange("trunk")
          }
        >
          <TrunkIcon />

        </button>

): null }

{activeSection ==="overview"? (        
         <button
          type="button"
          className="vehicle-fab"
          aria-label="Tekerlek Bölümü"
          onClick={() =>
      onSectionChange("wheel")
          }
        >
          <BreakDiscIcon />
        </button>
):null}

{activeSection ==="overview"? (
         <button
          type="button"
          className="vehicle-fab"
          aria-label="Kapı kontrol menüsü"
          onClick={() =>
      onSectionChange("engine")
          }
        >
          <EngineIcon />
        </button>

): null}


{activeSection ==="overview"? (
        <button
          type="button"
          className="vehicle-fab"
          aria-label="Kapı kontrol menüsü"
          onClick={() =>
            setIsControlPanelOpen((current) => !current)
          }
        >
          <CarFabIcon />
        </button>
):null}

      </div>
      )}

      {/* Hasar modunda: hasarlı bölgeleri vurgulama butonu */}
      {damageMode && (
        <div className="vehicle-fab-wrap">
          <button
            type="button"
            className={
              isHighlightOn
                ? "vehicle-fab highlight-active"
                : "vehicle-fab"
            }
            title="Hasarlı bölgeleri vurgula"
            aria-label="Hasarlı bölgeleri vurgula"
            onClick={() =>
              setIsHighlightOn((current) => !current)
            }
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </button>
        </div>
      )}</div>

  );
}