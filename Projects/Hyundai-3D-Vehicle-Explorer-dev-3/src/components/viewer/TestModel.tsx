import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";

export function TestModel() {
  const meshRef = useRef<Mesh>(null);

  useFrame((_state, delta) => {
    if (!meshRef.current) {
      return;
    }

    meshRef.current.rotation.y += delta * 0.25;
  });

  return (
    <mesh ref={meshRef} castShadow>
      <boxGeometry args={[2.5, 1, 1]} />

      <meshStandardMaterial
        color="#002c5f"
        metalness={0.55}
        roughness={0.25}
      />
    </mesh>
  );
}