import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";

const GARAGE_MODEL_PATH =
  "/models/basement_parking_garage_environment_underground.glb";

// Model çok büyük/küçük görünürse bu sayıyı değiştir (örn. 0.1, 0.01, 10)
const GARAGE_SCALE = 0.2;

export function GarageEnvironment() {
  const { scene } = useGLTF(GARAGE_MODEL_PATH);

  const preparedScene = useMemo(() => {
    scene.scale.setScalar(GARAGE_SCALE);
    scene.updateMatrixWorld(true);

    const box = new Box3().setFromObject(scene);
    const center = new Vector3();
    const size = new Vector3();
    box.getCenter(center);
    box.getSize(size);

    console.log("[garaj] bbox boyutu:", size);
    console.log("[garaj] bbox min/max:", box.min, box.max);

    // X/Z'de ortala, zemini (min.y) y=0'a getir
    scene.position.set(-center.x, -box.min.y, -center.z);

    scene.traverse((child) => {
      // Tıklamaları/occlusion raycast'ini etkilemesin
      child.raycast = () => null;
    });

    return scene;
  }, [scene]);

  return <primitive object={preparedScene} />;
}

useGLTF.preload(GARAGE_MODEL_PATH);