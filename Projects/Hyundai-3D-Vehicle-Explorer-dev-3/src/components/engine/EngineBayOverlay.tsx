import {
  useEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";

import { ENGINE_HOTSPOTS } from "../../config/vehicleModel.config";
import { ENGINE_PARTS } from "../../data/vehicleParts";
import type { EnginePartId } from "../../types/vehicle";

type EngineBayOverlayProps = {
  /*
   * true olduğunda overlay görünür olur
   * (kaput açılıp kamera motora yaklaştığında
   * VehicleCanvas tarafından true yapılır).
   */
  visible: boolean;
};

/*
 * ========================================
 * MOTOR BÖLMESİ OVERLAY'İ (PLACEHOLDER)
 * ========================================
 *
 * Şu an gerçek bir motor 3D modeli / fotoğrafı
 * olmadığı için, motor bölmesini basit bir SVG
 * illüstrasyonla temsil ediyoruz. Üzerindeki
 * hotspot'lar (nokta işaretler) ENGINE_HOTSPOTS
 * konfigürasyonundaki yüzdesel konumlara göre
 * yerleştiriliyor.
 *
 * Gerçek görsel/model geldiğinde yapılması
 * gereken tek şey:
 *   1) Aşağıdaki <svg> illüstrasyonunu gerçek
 *      görsel/model ile değiştirmek
 *      (örn. <img src="..."> veya 3D canvas),
 *   2) ENGINE_HOTSPOTS içindeki konumları yeni
 *      görsele göre güncellemek.
 *
 * Hotspot tıklama, parçanın yukarı kalkması ve
 * bilgi panelinin açılması mantığı olduğu gibi
 * çalışmaya devam eder.
 */
export function EngineBayOverlay({
  visible,
}: EngineBayOverlayProps) {
  const [activePartId, setActivePartId] =
    useState<EnginePartId | null>(null);

  const partRefs = useRef<
    Partial<
      Record<EnginePartId, SVGGElement | null>
    >
  >({});

  /*
   * Seçili parça değiştiğinde: seçili parça
   * yukarı kalkıp öne çıkar, diğerleri
   * odaktan çıkıp hafifçe soluklaşır.
   */
  useEffect(() => {
    (Object.keys(ENGINE_PARTS) as EnginePartId[]).forEach(
      (partId) => {
        const element = partRefs.current[partId];

        if (!element) {
          return;
        }

        const isActive = partId === activePartId;
        const isDimmed =
          activePartId !== null && !isActive;

        gsap.to(element, {
          y: isActive ? -22 : 0,
          scale: isActive ? 1.1 : 1,
          opacity: isDimmed ? 0.3 : 1,
          duration: 0.7,
          ease: "back.out(1.6)",
          transformOrigin: "50% 50%",
        });
      },
    );
  }, [activePartId]);

  const activePart = activePartId
    ? ENGINE_PARTS[activePartId]
    : null;

  return (
    <div
      className={
        visible
          ? "engine-bay-overlay visible"
          : "engine-bay-overlay"
      }
      aria-hidden={!visible}
    >
      <div className="engine-bay-stage">
        <div className="engine-bay-hint">
          Motor bölmesi · yer tutucu görsel
        </div>

      <img
        className="engine-bay-illustration"
        src="/textures/engine-bay-photo.png"
        alt="Motor bölmesi"
      />

        {ENGINE_HOTSPOTS.map((hotspot) => {
          const part =
            ENGINE_PARTS[hotspot.partId];

          const isActive =
            hotspot.partId === activePartId;

          return (
            <button
              key={hotspot.partId}
              type="button"
              className={
                isActive
                  ? "engine-hotspot active"
                  : "engine-hotspot"
              }
              style={{
                left: `${hotspot.xPercent}%`,
                top: `${hotspot.yPercent}%`,
              }}
              onClick={() =>
                setActivePartId((current) =>
                  current === hotspot.partId
                    ? null
                    : hotspot.partId,
                )
              }
            >
              <span className="engine-hotspot-dot" />
              <span className="engine-hotspot-label">
                {part.name}
              </span>
            </button>
          );
        })}

        <div
          className={
            activePart
              ? "engine-part-panel visible"
              : "engine-part-panel"
          }
        >
          {activePart ? (
            <>
              <div className="engine-part-panel-header">
                <h3>{activePart.name}</h3>

                <button
                  type="button"
                  className="engine-part-panel-close"
                  onClick={() =>
                    setActivePartId(null)
                  }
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
                    <span className="engine-part-panel-spec-label">
                      {spec.label}
                    </span>

                    <span className="engine-part-panel-spec-value">
                      {spec.value}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
