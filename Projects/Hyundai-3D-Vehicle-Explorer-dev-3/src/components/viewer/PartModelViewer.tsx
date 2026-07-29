import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stage, useGLTF } from "@react-three/drei";

function PartModel({ modelPath }: { modelPath: string }) {
  const { scene } = useGLTF(modelPath);
  return <primitive object={scene} />;
}

export function PartModelViewer({ modelPath }: { modelPath: string }) {
  return (
    <div className="part-model-viewer">
      <Canvas camera={{ position: [0, 0, 3.5], fov: 40 }}>
        <Suspense fallback={null}>
          <Stage environment="studio" intensity={0.5}>
            <PartModel modelPath={modelPath} />
          </Stage>
        </Suspense>
        <OrbitControls autoRotate autoRotateSpeed={1.2} enableZoom />
      </Canvas>
    </div>
  );
}