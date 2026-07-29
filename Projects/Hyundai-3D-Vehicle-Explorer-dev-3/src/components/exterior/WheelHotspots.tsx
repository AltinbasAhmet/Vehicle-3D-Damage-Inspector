import { useEffect, useState } from "react";
import { Html } from "@react-three/drei";
import type { Object3D } from "three";

import { WHEEL_HOTSPOTS } from "../../config/vehicleModel.config";
import { WHEEL_PARTS } from "../../data/wheelParts";
import type { WheelPartId } from "../../types/vehicle";
import type { OrbitControlsHandle } from "../viewer/VehicleCanvas";
import { PartModelViewer } from "../viewer/PartModelViewer";

type WheelHotspotsProps = {
  visible: boolean;
  occludeRef: React.RefObject<Object3D | null>;
  controlsRef: React.RefObject<OrbitControlsHandle | null>;
};

export function WheelHotspots({ visible, occludeRef, controlsRef }: WheelHotspotsProps) {
  const [activePartId, setActivePartId] = useState<WheelPartId | null>(null);
  const [isModelViewOpen, setIsModelViewOpen] = useState(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.enabled = !isModelViewOpen;
  }, [isModelViewOpen, controlsRef]);


  if (!visible) {
    return null;
  }

  const activeHotspot = WHEEL_HOTSPOTS.find(
    (hotspot) => hotspot.partId === activePartId,
  );
  const activePart = activePartId ? WHEEL_PARTS[activePartId] : null;
  
  return (
    <>
      {WHEEL_HOTSPOTS.map((hotspot) => {
        const part = WHEEL_PARTS[hotspot.partId];
        const isActive = hotspot.partId === activePartId;

        if (activePartId && !isActive) {
          return null;
        }

        return (
          <Html
            key={hotspot.partId}
            position={hotspot.position}
            center
            occlude={[occludeRef as never]}
          >
            <button
              type="button"
              className={isActive ? "engine-hotspot active" : "engine-hotspot"}
              onClick={() =>
                setActivePartId((current) =>
                  current === hotspot.partId ? null : hotspot.partId,
                )
              }
            >
              <span className="engine-hotspot-dot" />
              <span className="engine-hotspot-label">{part.name}</span>
            </button>
          </Html>
        );
      })}

      {activePart && activeHotspot ? (
        <Html position={activeHotspot.position} center occlude={[occludeRef as never]}>
          <div className="part-detail-row">
            {isModelViewOpen && activePart.modelPath ? (
              <PartModelViewer modelPath={activePart.modelPath} />
            ) : null}
          
          <div className="exterior-part-card-3d">
            <div className="engine-part-panel-header">
              <h3>{activePart.name}</h3>
              <button
                type="button"
                className="engine-part-panel-close"
                onClick={() => {setActivePartId(null); setIsModelViewOpen(false);}}
                aria-label="Kapat"
              >
                ×
              </button>
            </div>
            <p className="engine-part-panel-description">
              {activePart.shortDescription}
            </p>
            <ul className="engine-part-panel-specs">
              {activePart.specs.map((spec) => (
                <li key={spec.label}>
                  <span className="engine-part-panel-spec-label">{spec.label}</span>
                  <span className="engine-part-panel-spec-value">{spec.value}</span>
                </li>
              ))}
            </ul>

              {activePart.modelPath ? (
                <button
                type="button"
                className="vehicle-fab-icon-button"
                onClick={() => setIsModelViewOpen((current) => !current)}
              >
                {isModelViewOpen ? "Modeli Gizle" : "Modeli Gör"}
              </button>
            ) : null}
          </div>
          </div>
        </Html>
      ) : null}
    </>
  );
}