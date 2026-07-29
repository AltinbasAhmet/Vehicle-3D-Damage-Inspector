import { useEffect, useMemo } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import {
  Box3,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  Vector3,
  SRGBColorSpace,
} from "three";

const MODEL_PATH =
  "/models/hyundai-i20-nline-2022-edited.glb";

/*
 * Motor bölmesi için gerçek bir 3D model yerine
 * tek bir fotoğraf kullanıyoruz (üstten çekilmiş
 * gerçek Hyundai motor bölmesi fotoğrafı). Kaput
 * sabit bir kameradan açıldığı için tek bir eğik
 * düzlem (plane) yeterli oluyor.
 */
const ENGINE_PHOTO_PATH =
  "/textures/engine-photo.png";

/*
 * Modelde kullandığımız ana nesne isimleri.
 *
 * Yeni model geldiğinde yalnızca buradaki
 * isimleri değiştirmemiz yeterli olacak.
 */
const MODEL_OBJECT_NAMES = {
  hood: "Hood01",

  frontLeftDoor: "Frnt_Lt",
  frontRightDoor: "Frnt_rt",

  rearLeftDoor: "Back_Lt_Door",
  rearRightDoor: "Back_Rt_Door",

  trunk: "Diggi1",
  parcelShelf: "ParcelShelfPivot",

  frontLeftDoorSupport:
    "door_front_left_support",

  frontRightDoorSupport:
    "door_front_right_support",

  frontLeftMirror:"mirror_left",
  frontRightMirror:"mirror_right",
};


/*
 * Pivot noktalarında küçük ayarlama gerekirse
 * yalnızca bu değerlerle oynayacağız.
 *
 * Sol kapı şu an düzgün çalıştığı için
 * sol offset değerlerini değiştirme.
 */
const HINGE_OFFSETS = {
  frontLeft: {
    x: 0,
    y: 0,
    z: 0,
  },

  frontRight: {
    x: 0,
    y: 0,
    z: 0,
  },
};

/*
 * ========================================
 * MOTOR FOTOĞRAFI YERLEŞİM AYARLARI
 * ========================================
 *
 * Fotoğraf düzlemi, kaput bölmesinin gerçek
 * (kod içinde her seferinde yeniden hesaplanan)
 * hoodBox/hoodCenter değerlerine göre
 * konumlanıyor - yani model değişse bile
 * otomatik olarak doğru yeri bulur. Aşağıdaki
 * üç ayar yalnızca ince ayar (offset) için:
 *
 *  - ENGINE_PHOTO_SIZE: düzlemin genişlik/
 *    derinliği (metre)
 *  - ENGINE_PHOTO_ROTATION_X: düzlemin eğim
 *    açısı (radyan) - kameraya bakış açısını
 *    ayarlar
 *  - ENGINE_PHOTO_OFFSET: hoodCenter/hoodBox'a
 *    göre x (sağ/sol), y (yukarı/aşağı),
 *    z (ileri/geri) ince kayma
 */
const ENGINE_PHOTO_SIZE = {
  width: 0.999,
  depth: 3.8,
};

const ENGINE_PHOTO_ROTATION_X = -1.3;

const ENGINE_PHOTO_OFFSET = {
  x: 0,
  y: 0.05,
  z: 0.07,
};

type VehicleModelProps = {
  onHoodPivotReady: (
    hoodPivot: Object3D,
  ) => void;

  onFrontLeftDoorPivotReady: (
    doorPivot: Object3D,
  ) => void;

  onFrontRightDoorPivotReady: (
    doorPivot: Object3D,
  ) => void;

  onRearLeftDoorPivotReady: (
    doorPivot: Object3D,
  ) => void;

  onRearRightDoorPivotReady: (
    doorPivot: Object3D,
  ) => void;

  onTrunkPivotReady: (
    doorPivot: Object3D,
  ) => void;

  onParcelShelfReady: (
  parcelShelf: Object3D,
) => void;

onModelReady: (
  model: Object3D
) => void;

};

type DoorHingeSide = "minZ" | "maxZ";

function normalizeName(name: string) {
  return name.trim().toLowerCase();
}


///YARDIMCI OTOMATİK AYNA BULUCU FONKS

function findSideMirror(
  model: Object3D,
  side: "left" | "right",
) {
  const directName =
    side === "left"
      ? MODEL_OBJECT_NAMES.frontLeftMirror
      : MODEL_OBJECT_NAMES.frontRightMirror;

  const directMatch =
    model.getObjectByName(directName);

  if (directMatch) {
    return directMatch;
  }

  let bestCandidate: Object3D | null =
    null;

  model.traverse((object) => {
    const name = normalizeName(
      object.name,
    );

    const isMirror =
      name.includes("mirror") ||
      name.includes("rearview");

    const matchesSide =
      side === "left"
        ? name.includes("left") ||
          name.includes("_l") ||
          name.includes("lt")
        : name.includes("right") ||
          name.includes("_r") ||
          name.includes("rt");

    if (
      isMirror &&
      matchesSide &&
      object.type === "Object3D"
    ) {
      if (
        !bestCandidate ||
        object.children.length >
          bestCandidate.children.length
      ) {
        bestCandidate = object;
      }
    }
  });

  return bestCandidate;
}



/////BİTİŞŞŞŞŞŞ AYNA BULUCU FONKS




function createPivotFromSupport(
  model: Object3D,
  object: Object3D,
  support: Object3D | null,
  pivotName: string,
  offset: {
    x: number;
    y: number;
    z: number;
  },
  fallbackHingeSide: DoorHingeSide,
) {
  const pivot = new Group();
  pivot.name = pivotName;

  if (support) {
    const supportWorldPosition =
      new Vector3();

    support.getWorldPosition(
      supportWorldPosition,
    );

    pivot.position.set(
      supportWorldPosition.x + offset.x,
      supportWorldPosition.y + offset.y,
      supportWorldPosition.z + offset.z,
    );
  } else {
    const objectBox =
      new Box3().setFromObject(object);

    const objectCenter =
      objectBox.getCenter(new Vector3());

    const hingeZ =
      fallbackHingeSide === "maxZ"
        ? objectBox.max.z
        : objectBox.min.z;

    pivot.position.set(
      objectCenter.x + offset.x,
      objectCenter.y + offset.y,
      hingeZ + offset.z,
    );
  }

  model.add(pivot);

  pivot.attach(object);

  return pivot;
}

export function VehicleModel({
  onHoodPivotReady,
  onFrontLeftDoorPivotReady,
  onFrontRightDoorPivotReady,
  onRearLeftDoorPivotReady,
  onRearRightDoorPivotReady,
  onTrunkPivotReady,
  onParcelShelfReady,
  onModelReady,
}: VehicleModelProps) {
  const { scene } = useGLTF(MODEL_PATH);

  const engineTexture = useTexture(
    ENGINE_PHOTO_PATH,
    (texture) => {  //Bu kısım renklerin canlanmasına yardımcı oluyor renk paleti ekliyor
    texture.colorSpace = SRGBColorSpace;
    },
  );

  const preparedModel = useMemo(() => {
    const model = scene.clone(true);




    //////geçici

    const parcelShelf =
  model.getObjectByName(
    MODEL_OBJECT_NAMES.parcelShelf,
  ) ?? null;

if (parcelShelf) {
  console.log(
    "Bagaj pandizotu bulundu:",
    parcelShelf.name,
  );
} else {
  console.warn(
    `Bagaj pandizotu bulunamadı: ${MODEL_OBJECT_NAMES.parcelShelf}`,
  );
}

    /////////btiş



    /*
     * ========================================
     * GENEL MESH AYARLARI
     * ========================================
     */

    model.traverse((object) => {
      if (object instanceof Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    /*
     * ========================================
     * KAPUT
     * ========================================
     */

    const hoodObject =
      model.getObjectByName(
        MODEL_OBJECT_NAMES.hood,
      ) ?? null;

    let hoodPivot: Group | null = null;

    if (hoodObject) {
      const hoodBox =
        new Box3().setFromObject(
          hoodObject,
        );

      const hoodCenter =
        hoodBox.getCenter(new Vector3());


      const hoodSize = hoodBox.getSize(new Vector3());

      hoodPivot = new Group();
      hoodPivot.name = "HoodPivot";

      hoodPivot.position.set(
        hoodCenter.x,
        hoodBox.min.y,
        hoodBox.min.z,
      );

      model.add(hoodPivot);
      hoodPivot.attach(hoodObject);

      console.log(
        "Kaput pivotu oluşturuldu:",
        hoodObject.name,
      );

      /*
       * ========================================
       * MOTOR FOTOĞRAFI (kaput bölmesine yerleştirme)
       * ========================================
       *
       * Fotoğraf düzlemi kaputa değil doğrudan
       * araca bağlı - kaput açılınca sabit kalır,
       * yalnızca kaput üstünden kalkar. Konum,
       * kaputun (dolayısıyla motor bölmesinin)
       * o anki gerçek merkezine (hoodCenter/
       * hoodBox) göre hesaplanıyor - model
       * değişse bile otomatik doğru yeri bulur.
       */
      const enginePhotoGeometry =
        new PlaneGeometry(
          hoodSize.x * ENGINE_PHOTO_SIZE.width,
          hoodSize.y *ENGINE_PHOTO_SIZE.depth,
        );

      const enginePhotoMaterial =
        new MeshBasicMaterial({
          map: engineTexture,
          side: DoubleSide,
          alphaTest: 0.5,
          toneMapped: false,
        });

      const enginePhotoMesh = new Mesh(
        enginePhotoGeometry,
        enginePhotoMaterial,
      );

      enginePhotoMesh.name =
        "EnginePhoto";

      enginePhotoMesh.rotation.x =
        ENGINE_PHOTO_ROTATION_X;

      //enginePhotoMesh.rotation.x = Math.PI;
     
        

      enginePhotoMesh.position.set(
        hoodCenter.x +
          ENGINE_PHOTO_OFFSET.x,
        hoodBox.min.y +
          ENGINE_PHOTO_OFFSET.y,
        hoodCenter.z +
          ENGINE_PHOTO_OFFSET.z,
      );

      model.add(enginePhotoMesh);

      console.log(
        "Motor fotoğrafı bölmeye yerleştirildi:",
        {
          hoodCenter:
            hoodCenter.toArray(),
          hoodMinY: hoodBox.min.y,
          photoPosition:
            enginePhotoMesh.position.toArray(),
        },
      );
    } else {
      console.error(
        `Kaput bulunamadı: ${MODEL_OBJECT_NAMES.hood}`,
      );
    }

    /*
     * ========================================
     * SOL ÖN KAPI
     * ========================================
     */

    const frontLeftDoor =
      model.getObjectByName(
        MODEL_OBJECT_NAMES.frontLeftDoor,
      ) ?? null;

    const frontLeftDoorSupport =
      model.getObjectByName(
        MODEL_OBJECT_NAMES.frontLeftDoorSupport,
      ) ?? null;

    let frontLeftDoorPivot:
      Group | null = null;

    if (frontLeftDoor) {
      frontLeftDoorPivot =
        createPivotFromSupport(
          model,
          frontLeftDoor,
          frontLeftDoorSupport,
          "FrontLeftDoorPivot",
          HINGE_OFFSETS.frontLeft,
          "minZ",
        );

      console.log(
        "Sol ön kapı pivotu oluşturuldu:",
        {
          door: frontLeftDoor.name,
          support:
            frontLeftDoorSupport?.name ??
            "Support bulunamadı",
        },
      );
    } else {
      console.error(
        `Sol ön kapı bulunamadı: ${MODEL_OBJECT_NAMES.frontLeftDoor}`,
      );
    }

    /*
     * ========================================
     * SAĞ ÖN KAPI
     * ========================================
     */

    const frontRightDoor =
      model.getObjectByName(
        MODEL_OBJECT_NAMES.frontRightDoor,
      ) ?? null;

    const frontRightDoorSupport =
      model.getObjectByName(
        MODEL_OBJECT_NAMES.frontRightDoorSupport,
      ) ?? null;

    let frontRightDoorPivot:
      Group | null = null;

    if (frontRightDoor) {
      frontRightDoorPivot =
        createPivotFromSupport(
          model,
          frontRightDoor,
          frontRightDoorSupport,
          "FrontRightDoorPivot",
          HINGE_OFFSETS.frontRight,
          "maxZ",
        );

      console.log(
        "Sağ ön kapı pivotu oluşturuldu:",
        {
          door: frontRightDoor.name,
          support:
            frontRightDoorSupport?.name ??
            "Support bulunamadı",
        },
      );
    } else {
      console.error(
        `Sağ ön kapı bulunamadı: ${MODEL_OBJECT_NAMES.frontRightDoor}`,
      );
    }


    const frontLeftMirror =
    findSideMirror(model, "left");

    const frontRightMirror =
    findSideMirror(model, "right");



    if (
        frontLeftDoorPivot &&
        frontLeftMirror
        ) {
        frontLeftDoorPivot.attach(
            frontLeftMirror,
        );

        console.log(
            "Sol ayna sol ön kapıya bağlandı:",
            frontLeftMirror.name,
        );
    } else {
        console.warn(
            "Sol ayna veya sol kapı pivotu bulunamadı.",
        );
        }

    if (
        frontRightDoorPivot &&
        frontRightMirror
        ) {
        frontRightDoorPivot.attach(
            frontRightMirror,
        );

        console.log(
            "Sağ ayna sağ ön kapıya bağlandı:",
            frontRightMirror.name,
        );
    } else {
        console.warn(
            "Sağ ayna veya sağ kapı pivotu bulunamadı.",
        );
    }

    /*
     * ========================================
     * Sol Arka Kapı
     * ========================================
     */


    const rearLeftDoor =
  model.getObjectByName(
    MODEL_OBJECT_NAMES.rearLeftDoor,
  ) ?? null;

let rearLeftDoorPivot:
  Group | null = null;

if (rearLeftDoor) {
  rearLeftDoorPivot =
    createPivotFromSupport(
      model,
      rearLeftDoor,
      null,
      "RearLeftDoorPivot",
      {
        x: 0,
        y: 0,
        z: 0,
      },
      "maxZ", //Sol arka kapı Pivotunun nerede olduğunu belirliyor
      //Max Z ön taraf oluyor eğer min z olsa o zaman arka tarafa doğru açılır
    );

  console.log(
    "Sol arka kapı pivotu oluşturuldu:",
    rearLeftDoor.name,
  );
} else {
  console.error(
    `Sol arka kapı bulunamadı: ${MODEL_OBJECT_NAMES.rearLeftDoor}`,
  );
}



    /*
     * ========================================
     * Sağ Arka Kapı
     * ========================================
     */



    const rearRightDoor =
  model.getObjectByName(
    MODEL_OBJECT_NAMES.rearRightDoor,
  ) ?? null;

let rearRightDoorPivot:
  Group | null = null;

if (rearRightDoor) {
  rearRightDoorPivot =
    createPivotFromSupport(
      model,
      rearRightDoor,
      null,
      "RearRightDoorPivot",
      {
        x: 0,
        y: 0,
        z: 0,
      },
      "maxZ", //Sağ arka kapı Pivotunun nerede olduğunu belirliyor
      //Max Z ön taraf oluyor eğer min z olsa o zaman arka tarafa doğru açılır
    );

  console.log(
    "Sağ arka kapı pivotu oluşturuldu:",
    rearRightDoor.name,
  );
} else {
  console.error(
    `Sağ arka kapı bulunamadı: ${MODEL_OBJECT_NAMES.rearRightDoor}`,
  );
}

/*
 * ========================================
 * BAGAJ KAPAĞI — DIGGI1 GRUBU
 * ========================================
 */

const trunkObject =
  model.getObjectByName(
    MODEL_OBJECT_NAMES.trunk,
  ) ?? null;

let trunkPivot: Group | null = null;

if (trunkObject) {
  /*
   * Diggi1 grubunun içindeki bütün bagaj
   * kapağı parçalarının ortak sınırlarını
   * hesaplıyoruz.
   */
  const trunkBox =
    new Box3().setFromObject(
      trunkObject,
    );

  const trunkCenter =
    trunkBox.getCenter(
      new Vector3(),
    );

  trunkPivot = new Group();
  trunkPivot.name = "TrunkPivot";

  /*
   * Bagaj menteşesi:
   *
   * X: kapağın yatay merkezi
   * Y: kapağın en üst kısmı
   * Z: kabine/tavana yakın kenar
   *
   * Bu modelde doğru kenar max.z.
   */
  trunkPivot.position.set(
    trunkCenter.x,
    trunkBox.max.y,
    trunkBox.max.z,
  );

  model.add(trunkPivot);

  /*
   * Diggi1 grubunu mevcut dünya konumunu
   * bozmadan bagaj pivotuna bağlıyoruz.
   */
  trunkPivot.attach(
    trunkObject,
  );

  console.log(
    "Bagaj pivotu oluşturuldu:",
    {
      group: trunkObject.name,
      pivot:
        trunkPivot.position.toArray(),
      children:
        trunkObject.children.length,
    },
  );
} else {
  console.error(
    `Bagaj grubu bulunamadı: ${MODEL_OBJECT_NAMES.trunk}`,
  );
}


    /*
     * ========================================
     * MODELİ SAHNEDE ORTALAMA
     * ========================================
     */

    const modelBox =
      new Box3().setFromObject(model);

    const modelCenter =
      modelBox.getCenter(new Vector3());

    model.position.set(
      -modelCenter.x,
      -modelBox.min.y,
      -modelCenter.z,
    );

    return {
      model,
      hoodPivot,
      frontLeftDoorPivot,
      frontRightDoorPivot,
      rearLeftDoorPivot,
      rearRightDoorPivot,
      trunkPivot,
      parcelShelf,
    };
  }, [scene, engineTexture]);

  /*
   * ========================================
   * PIVOTLARI CANVAS'A GÖNDER
   * ========================================
   */

  useEffect(() => {

    if (!preparedModel.hoodPivot) {
      return;
    }

    onHoodPivotReady(
      preparedModel.hoodPivot,
    );
  }, [
    preparedModel.hoodPivot,
    onHoodPivotReady,
  ]);

  useEffect(() => {
    if (
      !preparedModel.frontLeftDoorPivot
    ) {
      return;
    }

    onFrontLeftDoorPivotReady(
      preparedModel.frontLeftDoorPivot,
    );
  }, [
    preparedModel.frontLeftDoorPivot,
    onFrontLeftDoorPivotReady,
  ]);

  useEffect(() => {
    if (
      !preparedModel.frontRightDoorPivot
    ) {
      return;
    }

    onFrontRightDoorPivotReady(
      preparedModel.frontRightDoorPivot,
    );
  }, [
    preparedModel.frontRightDoorPivot,
    onFrontRightDoorPivotReady,
  ]);


  useEffect(() => {
  const doorPivot =
    preparedModel.rearLeftDoorPivot;

  if (!doorPivot) {
    return;
  }

  onRearLeftDoorPivotReady(
    doorPivot,
  );
}, [
  preparedModel.rearLeftDoorPivot,
  onRearLeftDoorPivotReady,
]);

useEffect(() => {
  const doorPivot =
    preparedModel.rearRightDoorPivot;

  if (!doorPivot) {
    return;
  }

  onRearRightDoorPivotReady(
    doorPivot,
  );
}, [
  preparedModel.rearRightDoorPivot,
  onRearRightDoorPivotReady,
]);

useEffect(() => {
  const trunkPivot =
    preparedModel.trunkPivot;

  if (!trunkPivot) {
    return;
  }

  onTrunkPivotReady(
    trunkPivot,
  );
}, [
  preparedModel.trunkPivot,
  onTrunkPivotReady,
]);

useEffect(() => {
  const parcelShelf =
    preparedModel.parcelShelf;

  if (!parcelShelf) {
    return;
  }

  onParcelShelfReady(parcelShelf);
}, [
  preparedModel.parcelShelf,
  onParcelShelfReady,
]);

useEffect(() => {
  onModelReady(preparedModel.model);
}, [preparedModel.model, onModelReady]);

  return (
    <primitive
      object={preparedModel.model}
    />
  );
}

useGLTF.preload(MODEL_PATH);
