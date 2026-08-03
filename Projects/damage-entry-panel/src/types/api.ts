/*
 * ========================================
 * BACKEND CEVAPLARININ TİPLERİ
 * ========================================
 *
 * Bu dosyada çalışan kod yok — sadece "backend'den
 * gelen veri şu şekilde" tarifleri var.
 *
 * Neden gerekli: fetch ile gelen veriyi TypeScript
 * bilemez, sana `any` verir. `any` olunca editör alan
 * önermez ve `record.catagory` gibi yazım hataları
 * derlemede yakalanmaz, çalışma anında sessizce
 * `undefined` olur.
 *
 * Bu tipler derleme sonrası silinir, tarayıcıya hiç
 * gitmez. Yani doğrulama yapmazlar — backend başka
 * bir şey gönderirse burada yazan yalan olur. O yüzden
 * bu dosyayı tahminle değil, gerçek curl çıktısına
 * bakarak güncelle.
 */

/*
 * GET /api/damage-categories
 *
 * Cevap:
 * {
 *   "success": true,
 *   "count": 11,
 *   "data": [
 *     { "id": "HOOD", "label": "Kaput", "group": "Gövde" }
 *   ]
 * }
 *
 * Aşağıdaki tip `data` dizisinin BİR elemanını tarif
 * eder. Dışarıdaki { success, count, data } katmanını
 * tiplemiyoruz; onu services/api.ts soyup sadece
 * `data`yı döndürecek.
 */
export interface DamageCategory {
  id: string;
  label: string;
  group: string;
}

/*
 * GET /api/vehicles/vin/:vin/damages
 *
 * Cevaptaki data elemanı:
 * {
 *   "id": 1,
 *   "vehicleId": 1,
 *   "category": "FRONT_RIGHT_DOOR",
 *   "note": "Kapı kulbu kırık",
 *   "createdAt": "2026-07-29T09:12:44.000Z",
 *   "updatedAt": "2026-07-29T09:12:44.000Z"
 * }
 *
 * DİKKAT: createdAt/updatedAt `string`, `Date` DEĞİL.
 * Veritabanında DateTime ama JSON'un tarih tipi yok,
 * ağdan geçerken metne dönüşüyor. `Date` yazarsan
 * .getTime() çağırınca çalışma anında patlar.
 */
export interface DamageRecord {
  id: number;
  vehicleId: number;
  category: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

/*
 * GET /api/vehicles/vin/:vin
 *
 * Backend bundan çok daha fazlasını döndürüyor
 * (sevkiyat, koruyucu malzemeler, dosyalar — çünkü
 * getVehicleByVin hepsini include ediyor). Panelde
 * onları kullanmadığımız için tipe yazmıyoruz.
 *
 * TypeScript "en az bunlar olsun" der, fazla alan
 * gelmesi sorun değil.
 *
 * `| null` olanlar şemada opsiyonel (String? / DateTime?).
 */
export interface Vehicle {
  id: number;
  recordCode: string;
  vin: string;
  make: string;
  model: string;
  modelYear: number;
  color: string;
  engineType: string | null;
  productionDate: string | null;
}

/*
 * POST /api/vehicles — gövdesi (araç oluşturma formu)
 *
 * Bu tip diğerlerinin tersi: backend'den GELEN değil,
 * backend'e GÖNDERDİĞİMİZ verinin tarifi.
 *
 * Zorunlu/opsiyonel ayrımı backend'in addVehicle
 * doğrulamasına göre. `?` olanlar gönderilmese de olur;
 * make boş bırakılırsa backend "Hyundai" yapıyor.
 *
 * modelYear `number` — form input'undan string gelir,
 * göndermeden önce Number(...) ile çevirmen gerekecek.
 */
export interface CreateVehicleInput {
  recordCode: string;
  vin: string;
  model: string;
  modelYear: number;
  color: string;
  make?: string;
  engineType?: string;
  productionDate?: string;
  description?: string;
}

/*
 * Ekrandaki bir hasar satırı.
 *
 * Bu tip backend'de KARŞILIĞI OLMAYAN tek tip —
 * sadece arayüzde yaşıyor.
 *
 * isSaved: satır veritabanına kaydedildi mi?
 *   "Yeni Hata Ekle" ile açılan satır henüz DB'de yok.
 *   Silerken bu ayrım lazım: kaydedilmişse DELETE isteği
 *   atman gerekir, kaydedilmemişse sadece diziden
 *   çıkarman yeterli. Ayırmazsan olmayan kaydı silmeye
 *   çalışıp 404 alırsın.
 *
 * category: "" = kullanıcı henüz dropdown'dan seçmedi.
 */
export interface DamageRow {
  category: string;
  note: string;
  isSaved: boolean;
}


export interface PublicDamageRecord {
  id: number;
  category:string;
  categoryLabel: string;
  note: string;
}

export interface PublicVehicleFiles {
  vehiclePhotos: VehicleFile[];
  protectiveMaterialPhotos: VehicleFile[];
  shipmentDocuments: VehicleFile[];
  qualityDocuments: VehicleFile[];
  otherFiles: VehicleFile[];
}


export interface PublicVehicleData{
  vehicle:Vehicle;
  damageRecords:PublicDamageRecord[];
  files:PublicVehicleFiles;
}

export interface VehicleFile {
  id: number;
  originalName: string;
  filePath: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  category: string;
  description: string | null;
  createdAt: string;
}