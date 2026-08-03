/*
 * ========================================
 * HASAR GİRİŞ PANELİ
 * ========================================
 *
 * Bu dosyada ŞU AN sadece ilk aşama var:
 *   VIN gir  →  ara  →  araç bilgilerini göster
 *
 */

import { useEffect, useState } from "react";

import {
  fetchDamageCategories,
  fetchDamageRecords,
  fetchVehicleByVin,
  saveDamageRecord,
  deleteDamageRecord,
  createVehicle,
  fetchPublicVehicle,
  fetchVehicleFiles,
  deleteVehicleFile,
  uploadVehicleFile,
  
} from "./services/api";

import type {
  DamageCategory,
  DamageRow,
  Vehicle,
  VehicleFile
} from "./types/api";

import "./App.css";
import { API_BASE_URL } from "./config/api";
import { ScanView } from "./components/ScanView";

/*
 * Ekranın hangi durumda olduğunu tek bir değişkende
 * tutuyoruz. Ayrı ayrı isLoading/isNotFound/isReady
 * boolean'ları tutsaydık ikisi aynı anda true olabilir
 * ve imkânsız durumlar oluşurdu ("hem yükleniyor hem
 * bulunamadı"). Tek değişken bunu imkânsız kılıyor.
 */
type Status = "idle" | "loading" | "notFound" | "ready";
type NewVehicleForm ={
  recordCode:string;
  vin:string;
  model:string;
  modelYear:string;
  color:string;
  engineType:string;
}

function App() {
  /*
   * ========================================
   * STATE
   * ========================================
   *
   * useState'in döndürdüğü iki şey:
   *   [okunacak değer, değeri değiştiren fonksiyon]
   *
   * Değeri doğrudan atayamazsın (vinInput = "x" çalışmaz).
   * Set fonksiyonunu çağırdığında React bileşeni yeniden
   * çizer — ekrandaki her şey state'ten türer.
   */

  // Arama kutusundaki metin
  const [vinInput, setVinInput] = useState("");

  // Bulunan araç (henüz aranmadıysa null)
  const [vehicle, setVehicle] = useState<Vehicle | null>(
    null
  );

  // Dropdown seçenekleri — açılışta bir kez çekiliyor
  const [categories, setCategories] = useState<
    DamageCategory[]
  >([]);

  // Ekrandaki hasar satırları
  const [damageRows, setDamageRows] = useState<DamageRow[]>(
    []
  );

  const [status, setStatus] = useState<Status>("idle");

  const [errorMessage, setErrorMessage] = useState<
    string | null
  >(null);

  const [mode, setMode] = useState<"entry" | "scan">("entry");
  
  const [vehicleFiles, setVehicleFiles] =
  useState<VehicleFile[]>([]);

const [isUploading, setIsUploading] = useState(false);

const [fileCategory, setFileCategory] = useState("VEHICLE_PHOTO");

  const [newVehicle, setNewVehicle]=
    useState <NewVehicleForm>({
      recordCode:"",
      vin:"",
      model:"",
      modelYear:"",
      color:"",
      engineType:"",
    })

  /*
   * ========================================
   * AÇILIŞTA KATEGORİLERİ ÇEK
   * ========================================
   *
   * useEffect: "bileşen ekrana geldikten sonra şunu yap".
   *
   * Sondaki [] bağımlılık dizisi ve BOŞ olması kritik:
   * "hiçbir şeye bağlı değilim, sadece bir kez çalış"
   * demek. Orayı boş bırakmazsan her yeniden çizimde
   * tekrar istek atar ve sonsuz döngüye girersin.
   *
   * Kategori listesi hiç değişmiyor, her VIN aramasında
   * tekrar çekmek gereksiz.
   */
  useEffect(() => {
    fetchDamageCategories()
      .then(setCategories)
      .catch((error: unknown) => {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Kategoriler yüklenemedi."
        );
      });
  }, []);

  /*
   * ========================================
   * VIN ARAMA
   * ========================================
   */
  async function handleSearch(): Promise<void> {
    const vin = vinInput.trim().toUpperCase();

    if (!vin) {
      setErrorMessage("VIN girmelisiniz.");
      return;
    }

    /*
     * Yeni aramaya başlarken önceki sonucu temizliyoruz.
     * Temizlemezsen yeni VIN bulunamadığında ekranda
     * eski aracın bilgileri kalır ve kullanıcı yanlış
     * araca hasar girdiğini sanır.
     */
    setStatus("loading");
    setErrorMessage(null);
    setVehicle(null);
    setDamageRows([]);
    setVehicleFiles([]);

    try {
      const foundVehicle = await fetchVehicleByVin(vin);

      if (!foundVehicle) {
        // Hata değil — beklenen dal. Oluşturma formu açılacak.
        setNewVehicle({
          recordCode: `HYU-EXP-${new Date().getFullYear()}-`,
          vin,
          model:"",
          modelYear:"",
          color:"",
          engineType:""
        });
        setStatus("notFound");
        return;
      }

      /*
       * Araç bulundu; mevcut hasar kayıtlarını da çekiyoruz.
       *
       * Bu ikinci çağrı önemli: aynı araca ikinci kez VIN
       * girildiğinde daha önce girilmiş hasarları görmesi
       * lazım, yoksa kullanıcı aynı kategoriyi tekrar
       * girmeye çalışır.
       *
       * isSaved: true → bu satırlar veritabanında var,
       * silinirken DELETE isteği atılması gerekiyor.
       */
      const records = await fetchDamageRecords(vin);

      const files =await fetchVehicleFiles(foundVehicle.id);
      setVehicleFiles(files);

      setVehicle(foundVehicle);

      setDamageRows(
        records.map((record) => ({
          category: record.category,
          note: record.note,
          isSaved: true
        }))
      );

      setStatus("ready");
    } catch (error: unknown) {
      setStatus("idle");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Beklenmeyen bir hata oluştu."
      );
    }
  }

  async function handleCreateVehicle():Promise<void>{
    const recordCode=
      newVehicle.recordCode.trim().toUpperCase();
    
    const vin=newVehicle.vin.trim().toUpperCase();
    const model = newVehicle.model.trim().toUpperCase();
    const color = newVehicle.color.trim().toUpperCase();
    const modelYear = Number(newVehicle.modelYear);

    if(!recordCode){
      setErrorMessage("Kayıt kodu zorunlu");
      return;
    }

    if(vin.length!==17){
      setErrorMessage("VIN tam 17 karakter olmalı");
      return;
    }

    if(!model){
      setErrorMessage("Model zorunlu");
      return;
    }

    if(
      !Number.isInteger(modelYear) ||
      modelYear < 1967 ||
      modelYear > new Date().getFullYear() +1
    ) {
      setErrorMessage("Geçerli bir model yılı girin")
      return;
    }

    if(!color){
      setErrorMessage("Renk zorunlu");
      return;
    }

    try{
      setErrorMessage(null);

      const created =await createVehicle({
        recordCode,
        vin,
        model,
        modelYear,
        color,
        engineType:
          newVehicle.engineType.trim() || undefined
      });

      setVehicle(created);
      setDamageRows([]);
      setVinInput(created.vin);
      setStatus("ready");
    }catch(error:unknown){
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Araç oluşturulamadı"
      );
    }
  }

  async function handleFileUpload(file: File): Promise<void> {
  if (!vehicle) {
    return;
  }

  setIsUploading(true);
  setErrorMessage(null);

  try {
    const uploaded = await uploadVehicleFile(
      vehicle.id,
      file,
      fileCategory
    );

    setVehicleFiles([...vehicleFiles, uploaded]);
  } catch (error: unknown) {
    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Dosya yüklenemedi."
    );
  } finally {
    setIsUploading(false);
  }
}

async function handleFileDelete(
  fileId: number
): Promise<void> {
  if (!vehicle) {
    return;
  }

  try {
    await deleteVehicleFile(vehicle.id, fileId);

    setVehicleFiles(
      vehicleFiles.filter((file) => file.id !== fileId)
    );
  } catch (error: unknown) {
    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Dosya silinemedi."
    );
  }
}


  function updateRow( //The func traverse the row until found the wanted index and write the wanted changes on top if it doesn't found it, it leaves it as it same
    index:number,
    changes: Partial<DamageRow> //Bu kısım DamageRow alanlarının bir kısmı anlamına gelir
  ): void {
      setDamageRows(
        damageRows.map((row,i)=> //We tracing the array
          i === index //If we found the index that we want 
          ?{...row, ...changes} //This part gets the everything in that row and put the changes on top of it
          :row 
      )
    );
  }

  function updateNewVehicle( //UpdataRow gibi sadece dizi değilde tek object olduğu için .map yok
    changes: Partial<NewVehicleForm>
  ): void {
    setNewVehicle((current)=> ({
      ...current,
      ...changes
    }));
  }

  async function handleSaveRow(index:number):Promise<void>{
    if (!vehicle)
      return;

    const row =damageRows[index];

    if(!row.category){
      setErrorMessage("Kategori seçmelisiniz.");
      return;
    }

    if(!row.note.trim()){
      setErrorMessage("Not boş olamaz");
      return;
    }

    try{
      setErrorMessage(null);

      await saveDamageRecord(
        vehicle.vin,
        row.category,
        row.note.trim()
      );
      updateRow(index,{isSaved:true});
    }
    catch(error:unknown){
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Hasar kaydı kaydedilemedi"
      );
    }
  }

  async function handleDeleteRow(index:number):Promise<void>{
    const row =damageRows[index];
    if (row.isSaved && vehicle){
      try{
        setErrorMessage(null);

        await deleteDamageRecord(vehicle.vin,row.category);
      }catch(error){
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Hasar kaydı silinemedi"
        );
        return;
      }
    }
    setDamageRows(
      damageRows.filter((_,i) => i!== index)
    );
  }


  function getAvailableCategories(
    index: number
  ): DamageCategory[]{
    const usedByOtherRows= damageRows
      .filter((_,i)=>i!==index) 
      .map((row)=> row.category);

      return categories.filter(
        (category) => !usedByOtherRows.includes(category.id)
      );
  }

  /*
   * ========================================
   * EKRAN
   * ========================================
   */
  return (
    <main className="panel">
      <header className="panel-header">
        <span className="brand">HYUNDAI</span>
        <span className="module-name">
          Hasar Giriş Paneli
        </span>
      </header>

      <div className="tab-row">
        <button
          type="button"
          className={
            mode === "entry" ? "tab-button active" : "tab-button"
          }
          onClick={() => setMode("entry")}
        >
          Hasar Girişi
        </button>

        <button
          type="button"
          className={
            mode === "scan" ? "tab-button active" : "tab-button"
          }
          onClick={() => setMode("scan")}
        >
          Barkod Okut
        </button>
      </div>

      {/* --- VIN ARAMA --- */}
      {mode ==="entry" ? (
        <>
      <section className="card">
        <h2>Araç Ara</h2>

        <div className="search-row">
          <input
            className="text-input"
            type="text"
            placeholder="VIN (17 karakter)"
            maxLength={17}
            value={vinInput}
            /*
             * Kontrollü input: değer state'ten geliyor,
             * her tuş vuruşunda state güncelleniyor.
             * value + onChange ikisi birlikte olmalı;
             * onChange'i koymazsan input'a yazamazsın.
             */
            onChange={(event) =>
              setVinInput(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                void handleSearch();
              }
            }}
          />

          <button
            className="primary-button"
            type="button"
            onClick={() => void handleSearch()}
            disabled={status === "loading"}
          >
            {status === "loading" ? "Aranıyor..." : "Ara"}
          </button>
        </div>

        {/*
         * && ile koşullu gösterim: soldaki doğruysa
         * sağdaki çizilir, yanlışsa hiçbir şey çizilmez.
         */}
        {errorMessage && (
          <p className="error-text">{errorMessage}</p>
        )}
      </section>

      {/* --- ARAÇ BULUNAMADI --- */}
      {status === "notFound" && (
        <section className="card">
          <h2>Araç Bulunamadı</h2>

          <p className="muted-text">
            {vinInput.trim().toUpperCase()} numaralı VIN ile
            kayıtlı araç yok. İstersen yeni araç
            oluşturabilirsin.
          </p>

          <div className="search-row" style={{ flexDirection: "column", marginTop: 14 }}>
            <input
              className="text-input"
              placeholder="Kayıt Kodu (HYU-EXP-2026-000002)"
              value={newVehicle.recordCode}
              onChange={(event) =>
                updateNewVehicle({ recordCode: event.target.value })
              }
            />

            <input
              className="text-input"
              placeholder="VIN (17 karakter)"
              maxLength={17}
              value={newVehicle.vin}
              onChange={(event) =>
                updateNewVehicle({ vin: event.target.value })
              }
            />

            <input
              className="text-input"
              placeholder="Model (i20)"
              value={newVehicle.model}
              onChange={(event) =>
                updateNewVehicle({ model: event.target.value })
              }
            />

            <input
              className="text-input"
              type="number"
              placeholder="Model Yılı (2026)"
              value={newVehicle.modelYear}
              onChange={(event) =>
                updateNewVehicle({ modelYear: event.target.value })
              }
            />

            <input
              className="text-input"
              placeholder="Renk (Atlas White)"
              value={newVehicle.color}
              onChange={(event) =>
                updateNewVehicle({ color: event.target.value })
              }
            />

            <input
              className="text-input"
              placeholder="Motor Tipi (opsiyonel)"
              value={newVehicle.engineType}
              onChange={(event) =>
                updateNewVehicle({ engineType: event.target.value })
              }
            />

            <button
              className="primary-button"
              type="button"
              onClick={() => void handleCreateVehicle()}
            >
              Aracı Oluştur
            </button>
          </div>
        </section>
      )}

      {/* --- ARAÇ BİLGİLERİ --- */}
      {status === "ready" && vehicle && (
        <section className="card">
          <h2>Araç Bilgileri</h2>

          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Kayıt Kodu</span>
              <span className="info-value">
                {vehicle.recordCode}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">VIN</span>
              <span className="info-value">
                {vehicle.vin}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">
                Marka / Model
              </span>
              <span className="info-value">
                {vehicle.make} {vehicle.model}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">Model Yılı</span>
              <span className="info-value">
                {vehicle.modelYear}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">Renk</span>
              <span className="info-value">
                {vehicle.color}
              </span>
            </div>

            <div className="info-item">
              <span className="info-label">Motor Tipi</span>
              <span className="info-value">
                {vehicle.engineType ?? "-"}
              </span>
            </div>
          </div>
        </section>
      )}


      {status === "ready" && vehicle && (
  <section className="card">
    <h2>Fotoğraflar ve Belgeler</h2>

    <select
      className="select-input"
      style={{ marginBottom: 10, display: "block" }}
      value={fileCategory}
      onChange={(event) => setFileCategory(event.target.value)}
    >
      <option value="VEHICLE_PHOTO">Araç Fotoğrafı</option>
      <option value="QUALITY_DOCUMENT">Kalite Belgesi</option>
      <option value="SHIPMENT_DOCUMENT">Sevkiyat Belgesi</option>
      <option value="OTHER">Diğer</option>
    </select>

    <input
      type="file"
      accept={
        fileCategory === "VEHICLE_PHOTO"
        ? "image/jpeg,image/png,image/webp"
        : "image/jpeg,image/png,image/webp,application/pdf"
      }
      disabled={isUploading}
      onChange={(event) => {
        const file = event.target.files?.[0];

        if (file) {
          void handleFileUpload(file);
        }

        event.target.value = "";
      }}
    />

    {isUploading && (
      <p className="muted-text">Yükleniyor...</p>
    )}

    <p className="muted-text" style={{ marginTop: 8 }}>
      JPG, PNG, WEBP veya PDF — en fazla 10 MB
    </p>

    {vehicleFiles.length > 0 && (
      <div className="file-grid">
        {vehicleFiles.map((file) => (
          <div key={file.id} className="file-card">
            {file.mimeType.startsWith("image/") ? (
              <img
                src={file.fileUrl}
                alt={file.originalName}
                className="file-thumb"
              />
            ) : (
              <a href={file.fileUrl} target="_blank" rel="noreferrer">
                {file.originalName}
              </a>
            )}

            <button
              type="button"
              className="danger-button"
              style={{ marginTop: 8, width: "100%" }}
              onClick={() => void handleFileDelete(file.id)}
            >
              Sil
            </button>
          </div>
        ))}
      </div>
    )}
  </section>
)}

      {/* --- HASAR KAYITLARI --- */}
      {status === "ready" && vehicle && (
        <section className="card">
          <h2>Hasar Kayıtları</h2>

          {/*
           * Şu an sadece kaç satır olduğunu yazıyor —
           * verinin geldiğini görmen için geçici.
           */}
          <p className="muted-text">
            {damageRows.length} kayıt yüklendi. Kategori
            sayısı: {categories.length}
          </p>

          {damageRows.map((row,index) => ( //Bu kısım her dizi elemanını bir JSX parçasına çeviriyor
          // 2 kayıt varsa iki adet <p> uretecek gibi düşün
            //index kısmı önemli çünkü reactin hangi satırın hangisi olduğunu takip edebilmesi için
            <div
              className="damage-row" key ={index}>
                <select
                  className="select-input"
                  style={{ marginBottom: 10 }}
                  value={row.category}
                  onChange={(event) =>
                    updateRow(index, { category: event.target.value })
                  }
                >
                  <option value="">Kategori seçin...</option>

                  {getAvailableCategories(index).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>

              <textarea
                className="note-input"
                placeholder="Hasar notu"
                value={row.note}
                onChange={(event) =>
                  updateRow(index,{note: event.target.value})
                }
                />

                <div className="damage-row-actions">
                  <button
                    className="primary-button"
                    type="button"
                    onClick={()=> void handleSaveRow(index)}
                    >
                      Kaydet
                    </button>

                    {row.isSaved && (
                      <span className="saved-badge">Kayıtlı</span>
                    )}

                  <button
                    className="danger-button"
                    type="button"
                    onClick={()=> void handleDeleteRow(index)}
                    >
                      Sil
                    </button>
                </div>
            </div>
          ))}

          <button
            className="secondary-button"
            type="button"
            onClick={() =>
              setDamageRows([
                ...damageRows, //Eski dizileride buraya eklemek için ... kullanıyoruz
                {category: "",note:"", isSaved: false}
              ])
            }
            disabled={
              damageRows.length>= categories.length ||
              (damageRows.length >0 && !damageRows[damageRows.length-1].category)
            }
            >
              Yeni Hata Ekle
            </button>

            {damageRows.some((row) => row.isSaved) && (
              <p style={{ marginTop: 16 }}>
                <a href={`${API_BASE_URL}/api/public/vehicles/${encodeURIComponent(vehicle.recordCode)}/label`} target="_blank" rel="noreferrer">
                  Etiketi Aç ve Yazdır (QR + Barkod)
                </a>
              </p>
            )}
        </section>
      )}
      </>
      ):(
        <ScanView/>
      )}
    </main>
  );
}

export default App;
