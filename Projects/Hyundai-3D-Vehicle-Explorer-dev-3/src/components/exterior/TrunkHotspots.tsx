import { useState } from "react";
import { Html } from "@react-three/drei";
import type { Object3D } from "three";

import { TRUNK_HOTSPOTS } from "../../config/vehicleModel.config";
import { TRUNK_PARTS } from "../../data/trunkParts.ts";
import type { TrunkPartId } from "../../types/vehicle";

type TrunkHotspotsProps = {
  visible: boolean;
  occludeRef: React.RefObject<Object3D | null>;
};

export function TrunkHotspots({ visible, occludeRef }: TrunkHotspotsProps) {
  const [activePartId, setActivePartId] = useState<TrunkPartId | null>(null);

  if (!visible) {
    return null;
  }

  const activeHotspot = TRUNK_HOTSPOTS.find(
    (hotspot) => hotspot.partId === activePartId,
  );
  const activePart = activePartId ? TRUNK_PARTS[activePartId] : null;

  return (
    <>
      {TRUNK_HOTSPOTS.map((hotspot) => {
        const part = TRUNK_PARTS[hotspot.partId];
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
          <div className="exterior-part-card-3d">
            <div className="engine-part-panel-header">
              <h3>{activePart.name}</h3>
              <button
                type="button"
                className="engine-part-panel-close"
                onClick={() => setActivePartId(null)}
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
          </div>
        </Html>
      ) : null}
    </>
  );
}