import { useState } from "react";

import { VehicleCanvas } from "./components/viewer/VehicleCanvas";
import type { VehicleSectionId } from "./types/vehicle";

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

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <span className="brand">HYUNDAI</span>
          <span className="divider" />
          <span className="module-name">3D Vehicle Explorer</span>
        </div>

        <span className="status">Demo Module</span>
      </header>

      <section className="viewer-section">
        <VehicleCanvas 
        activeSection={activeSection}
        onSectionChange={setActiveSection}/>
      </section>

    <div className="section-indicator">
      {SECTION_LABELS[activeSection]}
    </div>
      
    </main>
  );
}

export default App;