import { useRef, useState } from "react";

import { EXPLORER_BASE_URL, API_BASE_URL } from "../config/api";
import { fetchPublicVehicle } from "../services/api";
import type { PublicVehicleData } from "../types/api";

/*
 * Okutulan değer iki biçimden biri olabilir:
 *   QR kod  → tam URL (.../vehicles/HYU-EXP-2026-000001)
 *   Barkod  → sadece kod (HYU-EXP-2026-000001)
 * Bu fonksiyon ikisinden de kayıt kodunu çıkarır.
 * Mobil uygulamadaki extractRecordCode'un web sürümü.
 */
const RECORD_CODE_PATTERN = /^HYU-[A-Z0-9-]+$/i;

function extractRecordCode(
  scannedValue: string
): string | null {
  const trimmed = scannedValue.trim();

  if (!trimmed) {
    return null;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    try {
      const url = new URL(trimmed);

      const parts = url.pathname
        .split("/")
        .filter(Boolean);

      const index = parts.indexOf("vehicles");

      const value =
        index >= 0 ? parts[index + 1] : parts.at(-1);

      if (!value) {
        return null;
      }

      const code = decodeURIComponent(value)
        .trim()
        .toUpperCase();

      return RECORD_CODE_PATTERN.test(code) ? code : null;
    } catch {
      return null;
    }
  }

  const code = trimmed.toUpperCase();

  return RECORD_CODE_PATTERN.test(code) ? code : null;
}

type Status = "idle" | "loading" | "notFound" | "ready";

export function ScanView() {
  const [inputValue, setInputValue] = useState("");
  const [scannedCode, setScannedCode] = useState("");
  const [data, setData] =
    useState<PublicVehicleData | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  async function handleScan(rawValue: string): Promise<void> {
    const recordCode = extractRecordCode(rawValue);

    setInputValue("");
    inputRef.current?.focus();
    setData(null);

    if (!recordCode) {
      setStatus("idle");
      setErrorMessage(
        "Okutulan kod geçerli bir kayıt kodu değil."
      );
      return;
    }

    setScannedCode(recordCode);
    setStatus("loading");
    setErrorMessage(null);

    try {
      const found = await fetchPublicVehicle(recordCode);

      if (!found) {
        setStatus("notFound");
        return;
      }

      setData(found);
      setStatus("ready");
    } catch (error: unknown) {
      setStatus("idle");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Araç bilgisi alınamadı."
      );
    }
  }

  return (
    <>
      <section className="card">
        <h2>Barkod / QR Okut</h2>

        <p className="muted-text" style={{ marginBottom: 12 }}>
          Okuyucuyu kullanın veya kodu elle yazıp Enter'a basın.
        </p>

        <input
          ref={inputRef}
          className="text-input"
          style={{ width: "100%" }}
          autoFocus
          placeholder="HYU-EXP-2026-000001"
          value={inputValue}
          onChange={(event) =>
            setInputValue(event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              void handleScan(inputValue);
            }
          }}
        />

        {errorMessage && (
          <p className="error-text">{errorMessage}</p>
        )}

        {status === "loading" && (
          <p className="muted-text">Aranıyor...</p>
        )}

        {status === "notFound" && (
          <p className="error-text">
            {scannedCode} kodlu araç bulunamadı.
          </p>
        )}
      </section>

      {status === "ready" && data && (
        <>
          <section className="card">
            <h2>Araç Bilgileri</h2>

            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Kayıt Kodu</span>
                <span className="info-value">
                  {data.vehicle.recordCode}
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">VIN</span>
                <span className="info-value">
                  {data.vehicle.vin}
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Marka / Model</span>
                <span className="info-value">
                  {data.vehicle.make} {data.vehicle.model}
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Model Yılı</span>
                <span className="info-value">
                  {data.vehicle.modelYear}
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Renk</span>
                <span className="info-value">
                  {data.vehicle.color}
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Motor Tipi</span>
                <span className="info-value">
                  {data.vehicle.engineType ?? "-"}
                </span>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>
              Hasar Kayıtları ({data.damageRecords.length})
            </h2>

            {data.damageRecords.length > 0 ? (
              data.damageRecords.map((record) => (
                <div key={record.id} className="damage-row">
                  <span className="info-label">
                    {record.categoryLabel}
                  </span>
                  <p style={{ margin: "6px 0 0" }}>
                    {record.note}
                  </p>
                </div>
              ))
            ) : (
              <p className="muted-text">
                Bu araç için hasar kaydı bulunmuyor.
              </p>
            )}

            {data.damageRecords.length > 0 && (
              <p style={{ marginTop: 16 }}>
                <a className="primary-button" style={{ textDecoration: "none", display: "inline-block" }} href={`${EXPLORER_BASE_URL}/?recordCode=${encodeURIComponent(data.vehicle.recordCode)}`} target="_blank" rel="noreferrer">
                  3D Modeli Gör
                </a>
              </p>
            )}
          </section>


          {data.files.vehiclePhotos.length > 0 && (
          <section className="card">
            <h2>
              Araç Fotoğrafları ({data.files.vehiclePhotos.length})
            </h2>

            <div className="file-grid">
              {data.files.vehiclePhotos.map((file) => (
                <div key={file.id} className="file-card">
                  <img
                    src={file.fileUrl}
                    alt={file.originalName}
                    className="file-thumb"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {[
          ...data.files.shipmentDocuments,
          ...data.files.qualityDocuments,
          ...data.files.otherFiles
        ].length > 0 && (
          <section className="card">
            <h2>Belgeler</h2>

            {[
              ...data.files.shipmentDocuments,
              ...data.files.qualityDocuments,
              ...data.files.otherFiles
            ].map((file) => (
              <div key={file.id} className="damage-row">
                <a href={file.fileUrl} target="_blank" rel="noreferrer">
                  {file.originalName}
                </a>
                <p className="muted-text" style={{ marginTop: 4 }}>
                  {file.category}
                </p>
              </div>
            ))}
          </section>
        )}

        </>
      )}
    </>
  );
}