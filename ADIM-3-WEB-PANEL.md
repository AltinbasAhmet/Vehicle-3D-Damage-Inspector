# Adım 3 — Web Admin Paneli (Hasar Girişi)

Üretim hattındaki kişinin kullanacağı arayüz. Kodu sen yazacaksın, ben yönlendiriyorum.

## Kullanıcı akışı

```
VIN gir  →  ara
              ├─ araç bulundu   → bilgileri göster, hasar girişine geç
              └─ bulunamadı     → "araç yok" + isteğe bağlı oluşturma formu
                                    └─ oluştur → hasar girişine geç

hasar girişi:  kategori (dropdown) + not  →  "Kaydet"
               │
               ├─ "Yeni Hata Ekle"  → boş bir satır daha aç
               ├─ mevcut satırı düzenle / sil
               └─ "Etiketi Yazdır"  → backend'in /label sayfasını aç
```

---

## 3.1 — Projeyi kur

Panel ayrı bir Vite projesi olacak. `Projects/` klasöründe (yani `backend`'in ve `Hyundai-3D-Vehicle-Explorer-dev-3`'ün kardeşi olarak):

```bash
cd Projects
npm create vite@latest damage-entry-panel -- --template react-ts
cd damage-entry-panel
npm install
```

Neden ayrı proje: bu panel fabrika içi bir araç, 3D Explorer ise QR okutan kişinin göreceği şey. İkisi farklı zamanlarda farklı kişiler tarafından kullanılıyor, tek projede birleştirmek gereksiz bağ yaratır.

Ek kütüphane kurmuyoruz — router yok (tek sayfa yeterli), Tailwind yok (3D Explorer de düz CSS kullanıyor, tutarlı kalsın).

### Portu sabitle

`vite.config.ts` içindeki `defineConfig({...})` objesine ekle:

```ts
server: {
  port: 5174
}
```

5173'ü 3D Explorer'a bırakıyoruz. Sabitlemezsen ikisini aynı anda açtığında Vite portları rastgele kaydırır; 3D Explorer'ın adresini panele gömeceğimiz için sabit olması lazım.

---

## 3.2 — `src/config/api.ts`

Tek satırlık dosya: backend adresi.

```ts
export const API_BASE_URL = "http://localhost:3000";
```

Neden sabit dosya: mobil uygulamada da aynısı var (`mobile/src/config/api.ts`). Adres değiştiğinde tek yeri düzeltiyorsun.

---

## 3.3 — `src/types/api.ts`

Backend'den gelen verinin tipleri. Bunları yazarken **backend'in gerçek cevabına bak**, tahmin etme — `curl` çıktısını aç, alan alan karşılaştır.

Yazacağın tipler:

- `DamageCategory` → `{ id: string; label: string; group: string }` (`/api/damage-categories` cevabındaki `data` elemanları)
- `DamageRecord` → `{ id: number; category: string; note: string; createdAt: string; updatedAt: string }`
- `Vehicle` → `id`, `recordCode`, `vin`, `make`, `model`, `modelYear`, `color`, `engineType`, `productionDate` (`GET /api/vehicles/vin/:vin` cevabına bak)

Dikkat: tarihler JSON'da **string** olarak gelir, `Date` değil. `productionDate: string | null` yaz. JSON'un `Date` tipi yok; Prisma'nın `DateTime`'ı ağdan geçerken ISO string'e dönüşüyor.

---

## 3.4 — `src/services/api.ts`

Backend'e giden 5 fonksiyon. `mobile/src/services/vehicle.service.ts` dosyasını açıp deseni gör — `fetch`, `response.ok` kontrolü, hata mesajını backend'in `message` alanından okuma.

| Fonksiyon | İstek |
|---|---|
| `fetchDamageCategories()` | `GET /api/damage-categories` |
| `fetchVehicleByVin(vin)` | `GET /api/vehicles/vin/:vin` |
| `createVehicle(input)` | `POST /api/vehicles` |
| `fetchDamageRecords(vin)` | `GET /api/vehicles/vin/:vin/damages` |
| `saveDamageRecord(vin, category, note)` | `POST /api/vehicles/vin/:vin/damages` |
| `deleteDamageRecord(vin, category)` | `DELETE /api/vehicles/vin/:vin/damages/:category` |

Her fonksiyonda uyacağın kalıp:

1. URL'i `API_BASE_URL` + yol olarak kur, VIN/kategori gibi dinamik parçaları `encodeURIComponent(...)` ile sar
2. `await fetch(...)`, POST'larda `method`, `headers: { "Content-Type": "application/json" }` ve `body: JSON.stringify(...)` ver
3. `await response.json()` ile gövdeyi oku
4. `!response.ok` ise backend'in `message` alanıyla `throw new Error(...)`
5. `data` alanını dön

**404'ün özel durumu:** `fetchVehicleByVin` araç bulunamadığında `404` alacak. Bunu hata olarak fırlatmak yerine `null` dönmesi işine gelir — çünkü "araç yok" senin akışında bir hata değil, beklenen bir dal (oluşturma formunu açacaksın). `response.status === 404` ise `null` dön, diğer hatalarda `throw` et.

`Content-Type` başlığını koymayı unutma; `express.json()` onu görmezse `request.body` boş kalır ve backend "category boş" der.

---

## 3.5 — `src/App.tsx` — state tasarımı

En önemli kısım burası. Kodu yazmadan önce state'i planla, yoksa iç içe geçmiş `useState`'lerde kaybolursun.

Tutman gereken state'ler:

```
vinInput          string              → arama kutusundaki metin
vehicle           Vehicle | null      → bulunan araç
categories        DamageCategory[]    → dropdown seçenekleri
damageRows        DamageRow[]         → ekrandaki hasar satırları
status            "idle" | "loading" | "notFound" | "ready"
errorMessage      string | null
```

`DamageRow` tipini kendin tanımla (bu sadece arayüzde yaşıyor, backend'de karşılığı yok):

```ts
type DamageRow = {
  category: string;      // "" = henüz seçilmedi
  note: string;
  isSaved: boolean;      // backend'e kaydedildi mi
};
```

`isSaved` neden lazım: kullanıcı "Yeni Hata Ekle"ye basınca boş bir satır açılıyor ama o satır henüz veritabanında yok. Kaydedilmiş satırı silmek için `DELETE` isteği atman gerekir, kaydedilmemişi silmek için sadece diziden çıkarman yeterli. Bu ayrımı yapmazsan var olmayan kaydı silmeye çalışıp 404 alırsın.

### Kategori listesini çek

`useEffect` ile, boş bağımlılık dizisiyle (`[]`) — sayfa açılışında bir kez. Bu liste değişmiyor, her VIN aramasında tekrar çekmek gereksiz.

### VIN arama

`fetchVehicleByVin` çağır:

- `null` döndü → `status = "notFound"`, oluşturma formunu göster
- araç geldi → `status = "ready"`, ayrıca `fetchDamageRecords` ile mevcut hasarları çek ve `damageRows`'a `isSaved: true` olarak doldur

O ikinci çağrı önemli: aynı araca ikinci kez VIN girildiğinde daha önce girilmiş hasarları görmesi lazım, yoksa üstüne yazar veya kopya girmeye çalışır.

---

## 3.6 — Hasar satırları arayüzü

Her satırda: kategori `<select>`, not `<textarea>`, "Sil" butonu.

### Aynı kategori iki kez seçilemesin

Senin en başta istediğin kural. Frontend'de şöyle sağlanıyor: bir satırın dropdown'ında, **diğer satırlarda seçili olan kategoriler görünmesin**.

Yani her satır için seçenekleri hesaplarken `categories`'i filtrele: o kategori başka bir satırda kullanılıyorsa listeden çıkar (ama o satırın kendi seçili değeri kalsın, yoksa seçim kaybolur).

Bu sadece arayüz kolaylığı — asıl garanti veritabanındaki `@@unique([vehicleId, category])` ve backend'in `upsert`'ü. Frontend kontrolü kullanıcı deneyimi için, güvenlik için değil. İkisi birlikte olmalı: frontend hatayı önler, backend hatayı imkânsız kılar.

### Gruplama

`categories`'in `group` alanı var (Gövde / Kapılar / Tekerlekler). `<select>` içinde `<optgroup>` kullanarak grupla — 11 kategori düz liste olarak göz yorar.

### "Yeni Hata Ekle" butonu

`damageRows`'a boş bir satır ekler (`{ category: "", note: "", isSaved: false }`).

Şu iki durumda butonu `disabled` yap:

1. Son satır henüz doldurulmamışsa (boş satır üstüne boş satır açılmasın)
2. `damageRows.length === categories.length` (tüm kategoriler kullanılmış, ekleyecek yer yok)

### Kaydetme

Her satırın kendi "Kaydet" butonu olsun (hepsini birlikte kaydeden tek buton yerine). Sebebi: bir satır hata alırsa (mesela not boş) diğerlerinin kaydı etkilenmesin ve kullanıcı hangi satırın sorunlu olduğunu görsün.

Kaydettikten sonra o satırın `isSaved`'ini `true` yap.

`upsert` sayesinde aynı satırı ikinci kez kaydetmek güvenli — yeni kayıt açmaz, notu güncellerken. Yani kullanıcı notu düzeltip tekrar "Kaydet"e basabilir.

### Silme

`isSaved === true` ise `deleteDamageRecord` çağır, sonra diziden çıkar. `false` ise sadece diziden çıkar.

---

## 3.7 — Araç oluşturma formu

`status === "notFound"` olduğunda görünecek. Zorunlu alanlar (backend'in `addVehicle` doğrulamasına göre):

| Alan | Kural |
|---|---|
| `recordCode` | boş olamaz, benzersiz |
| `vin` | **tam 17 karakter** |
| `model` | boş olamaz |
| `modelYear` | 1967 ile (bu yıl + 1) arası tam sayı |
| `color` | boş olamaz |

İsteğe bağlı: `make` (boş bırakılırsa backend "Hyundai" yapıyor), `engineType`, `productionDate`, `description`.

İki pratik detay:

- **VIN alanını aramada girilen VIN ile önceden doldur.** Kullanıcı 17 karakteri ikinci kez yazmasın.
- **`recordCode`'u de öner.** Mevcut kayıt `HYU-EXP-2026-000001` biçiminde. `HYU-EXP-<yıl>-` ön ekini hazır koy, kullanıcı sıra numarasını tamamlasın. Backend bunu otomatik üretmiyor (`generateCode.js` boş), o yüzden kullanıcının girmesi gerekiyor. İleride otomatik üretmek istersen backend'e eklenecek bir iş.

`modelYear` için `<input type="number">` kullan ama dikkat: `input` değerleri her zaman string gelir, `POST` etmeden önce `Number(...)` ile çevir. Çevirmezsen backend'in `Number.isInteger(modelYear)` kontrolü `false` döner ve "Model Year must be a valid integer" hatası alırsın — sebebi anlaşılması zor bir hata.

---

## 3.8 — Etiket yazdırma

Yeni bir şey yazmıyorsun, backend'de hazır. `vehicle.recordCode` elindeyken bir bağlantı göster:

```
http://localhost:3000/api/public/vehicles/<recordCode>/label
```

`<a>` etiketi `target="_blank"` ile aç. Açılan sayfada QR, barkod ve "Etiketi Yazdır" butonu zaten var (`vehicle-label.controller.ts`).

Bu bağlantıyı sadece en az bir hasar kaydedilmişse göster — hasarsız araç için etiket basmanın anlamı yok.

---

## 3.9 — Stil

3D Explorer ve mobil uygulamayla tutarlı kal:

- Ana renk (lacivert): `#002c5f`
- Arka plan: `#f3f4f6`
- Kart/panel: beyaz, `border-radius: 16px`
- Hata kırmızısı: `#991b1b`

`src/App.css` içinde düz CSS yaz. Fabrika ortamında tablet/dokunmatik kullanılabileceği için butonları küçük yapma (en az 44px yükseklik).

---

## Test

Üç terminal:

```bash
# 1
cd Projects/Vehicle-Documentation-System-dev/backend && npm run dev

# 2
cd Projects/damage-entry-panel && npm run dev
```

Tarayıcıda `http://localhost:5174`.

Sırayla dene:

1. **Var olan araç:** `TMAH351AA12345678` ara → araç bilgileri gelmeli
2. **Hasar ekle:** "Sağ Ön Kapı" + "Kapı kulbu kırık" → Kaydet
3. **Aynı kategori engellensin:** "Yeni Hata Ekle" → dropdown'da "Sağ Ön Kapı" **görünmemeli**
4. **İkinci kategori:** "Sol Ön Kapı" + not → Kaydet
5. **Sayfayı yenile, aynı VIN'i tekrar ara** → iki hasar kaydı geri gelmeli (`isSaved: true`)
6. **Düzenleme:** birinci satırın notunu değiştir → Kaydet → tekrar ara, yeni not görünmeli, **kayıt sayısı hâlâ 2** olmalı
7. **Silme:** bir satırı sil → tekrar ara, gitmiş olmalı
8. **Olmayan araç:** rastgele 17 karakter VIN ara → "bulunamadı" + oluşturma formu
9. **Araç oluştur:** formu doldur → oluşsun, hasar girişine geçsin
10. **Etiket:** bağlantıya bas → QR/barkod sayfası açılsın

6. adım en kritik olanı — `upsert`'ün çalıştığını kanıtlıyor. Kayıt sayısı 3'e çıkıyorsa frontend `POST` yerine yeni kayıt açıyor demektir.

---

## Bitince

Panelin ekran görüntüsünü ve takıldığın yerlerdeki hata mesajlarını paylaş.

Sonra **Adım 4 — mobil uygulamaya hasar listesi + "Modeli Gör" butonu**, ardından **Adım 5 — 3D Explorer'ın dinamik menüsü** (projenin en zevkli kısmı) geliyor.
