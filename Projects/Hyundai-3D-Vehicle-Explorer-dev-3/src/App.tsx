import { useEffect, useState } from "react";

import { VehicleCanvas } from "./components/viewer/VehicleCanvas";
import type { VehicleSectionId } from "./types/vehicle";
import { fetchVehicleDamageData } from "./services/damageApi";
import type { VehicleDamageData } from "./types/damage";

/*
 * Şu an yalnızca "overview" ve "engine" bölümleri
 * işlevsel. "cabin" ve "trunk" için de aynı desen
 * (kamera preseti + overlay bileşeni) uygulanabilir;
 * bu yüzden buton yapısı ve VehicleSectionId tipi
 * şimdiden dört bölümü de içeriyor.
 */

const SECTION_LABELS: Record<VehicleSectionId, string> = {
  overview: "Genel Görünüm",
  engine: "Motor Bölümü",
  cabin: "İç Kabin",
  trunk: "Bagaj",
  wheel: "Tekerlek",
};


function App() {
  const [activeSection, setActiveSection] =
    useState<VehicleSectionId>("overview");

  const [damageData, setDamageData]=
    useState<VehicleDamageData | null>(null);

  const [loadError, setLoadError]=
  useState<string |null>(null);

  const [activeDamageCategory, setActiveDamageCategory] =
  useState<string | null>(null);

  const [resetCameraSignal, setResetCameraSignal]=
  useState(0);

  useEffect(()=> {
    const recordCode = new URLSearchParams(
      window.location.search
    ).get("recordCode");
    
    if(!recordCode){
      return;
    }

    fetchVehicleDamageData(recordCode)
      .then(setDamageData)
      .catch((error:unknown)=> {
        setLoadError(
          error instanceof Error
            ? error.message : "Veri alınamadı"
        );
      });
  }, []);

  const activeRecord =
    damageData?.damageRecords.find(
      (record) => record.category === activeDamageCategory
    ) ?? null;
    
  return (
    <main className="app">
      <header className="app-header">
        <div>
          <span className="brand">HYUNDAI</span>
          <span className="divider" />
          <span className="module-name">3D Vehicle Explorer</span>
        </div>

        <span className="status">
          Demo Module
          </span>
      </header>

      <section className="viewer-section">
        <VehicleCanvas 
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        activeDamageCategory={activeDamageCategory}
        damageMode={damageData !== null}
        resetCameraSignal={resetCameraSignal}
        damagedCategories={
          damageData?.damageRecords.map(
            (record) => record.category
          ) ?? []
        }
        />
      </section>

    <div className="section-indicator">
      {SECTION_LABELS[activeSection]}
    </div>

    {damageData && damageData.damageRecords.length > 0 && (
      <aside className="damage-panel">
        <h2 className="damage-panel-title">
          Hasarlı Bölgeler
        </h2>

        <p className="damage-panel-vehicle">
          {damageData.vehicle.make} {damageData.vehicle.model}
          <br />
          {damageData.vehicle.recordCode}
        </p>

        {damageData.damageRecords.map((record) => (
          <button
            key={record.id}
            type="button"
            className={
              activeDamageCategory === record.category
                ? "damage-button active"
                : "damage-button"
            }
            onClick={() =>
              setActiveDamageCategory(
                activeDamageCategory === record.category
                  ? null
                  : record.category
              )
            }
          >
            {record.categoryLabel}
          </button>
        ))}

        {activeRecord && (
          <div className="damage-note">
            <span className="damage-note-title">
              {activeRecord.categoryLabel}
            </span>
            <p>{activeRecord.note}</p>
          </div>
        )}

        {activeDamageCategory && (
          <button
            type="button"
            className="damage-button"
            style={{marginTop:12}}
            onClick={()=>{
              setActiveDamageCategory(null);
              setResetCameraSignal((current)=>current+1);
            }}
            >
            ← Genel Görünüme Dön
            </button>
        )}
      </aside>
    )}

    {loadError && (
      <div className="section-indicator">
        HATA: {loadError}
      </div>
    )}
          
    </main>
  );
}

export default App;