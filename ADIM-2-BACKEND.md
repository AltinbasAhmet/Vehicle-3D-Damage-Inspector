# Adım 2 — Backend Damage Endpoint'leri

Bu adımda kodu **sen** yazacaksın. Her dosya için ne yazman gerektiğini anlatıyorum; kopyala-yapıştır kod vermiyorum, sadece imzalar ve tahmin edilmesi imkânsız olan Prisma/Express detayları.

Çalışma klasörü: `Projects/Vehicle-Documentation-System-dev/backend/`

## Hedef — 4 endpoint

| Metot | Yol | İş |
|---|---|---|
| `GET` | `/api/damage-categories` | Kategori listesi (web formundaki dropdown bunu çeker) |
| `GET` | `/api/vehicles/vin/:vin/damages` | Bir aracın hasar kayıtları |
| `POST` | `/api/vehicles/vin/:vin/damages` | Hasar kaydı **upsert** (varsa güncelle, yoksa oluştur) |
| `DELETE` | `/api/vehicles/vin/:vin/damages/:category` | Hasar kaydını sil |

Ayrıca `public-vehicle.service.ts`'e `damageRecords` ekleyeceğiz — mobil ve 3D Explorer'ın okuyacağı yer orası.

**Neden VIN?** Web formunda kullanıcı VIN girecek, araç `id`'sini bilmiyor. Mevcut kodda `/vin/:vin` deseni zaten var (`vehicle.routes.ts`), onu takip ediyoruz.

---

## 2.1 — `src/types/damage.types.ts` (yeni dosya)

Tek bir interface yeterli:

```ts
export interface UpsertDamageRecordInput {
  category: string;
  note: string;
}
```

`vehicleId`'yi buraya koymuyoruz çünkü o URL'den geliyor, body'den değil. `src/types/material.types.ts` dosyasındaki desenle aynı mantık.

---

## 2.2 — `src/services/damage.service.ts` (yeni dosya)

Servis katmanı sadece veritabanıyla konuşur; HTTP'den, `request`/`response`'tan haberi olmaz. `material.service.ts`'e bakarak deseni gör.

İmport edeceklerin: `prisma` (`../config/prisma`) ve `UpsertDamageRecordInput` (`../types/damage.types`).

Yazacağın 3 fonksiyon:

### `getDamageRecordsByVehicleId(vehicleId: number)`

`prisma.damageRecord.findMany` ile `where: { vehicleId }`, `orderBy: { createdAt: "asc" }`. `getVehicleMaterials` fonksiyonunun neredeyse aynısı.

### `upsertDamageRecord(vehicleId: number, input: UpsertDamageRecordInput)`

Bu adımın en önemli parçası. `prisma.damageRecord.upsert` kullanacaksın ve üç alan vereceksin: `where`, `create`, `update`.

`where` kısmının sözdizimi tahmin edilemez, o yüzden veriyorum:

```ts
where: {
  vehicleId_category: {
    vehicleId,
    category: input.category
  }
}
```

`vehicleId_category` ismi nereden geliyor? Şemaya yazdığımız `@@unique([vehicleId, category])` satırından. Prisma bileşik unique anahtarları alan adlarını alt çizgiyle birleştirerek isimlendirir. Bunu Prisma'ya "bu araç + bu kategori kombinasyonu var mı?" diye sormak için kullanıyoruz.

- `create` → `{ vehicleId, category: input.category, note: input.note }`
- `update` → `{ note: input.note }` (kategori ve araç değişmiyor, sadece not güncellenir)

**Bu tek fonksiyon senin "aynı kategoride iki hata olmasın, eksik yazdıysa düzenlesin" kuralını sağlıyor.** Kullanıcı aynı kategoriyi ikinci kez gönderdiğinde yeni satır açılmıyor, mevcut notun üstüne yazılıyor.

### `deleteDamageRecord(vehicleId: number, category: string)`

`prisma.damageRecord.delete` ile aynı `vehicleId_category` where yapısı.

---

## 2.3 — `src/controllers/damage.controller.ts` (yeni dosya)

Controller katmanı HTTP'yi yönetir: girdiyi doğrular, servisi çağırır, JSON döner. `vehicle-material.controller.ts`'i açık tut, birebir aynı deseni izleyeceksin.

İmport edeceklerin:

- `NextFunction, Request, Response` (express)
- kendi servis fonksiyonların
- `getVehicleByVin` (`../services/vehicle.service`) — zaten var, kullan
- `DAMAGE_CATEGORIES, isDamageCategoryId` (`../constants/damage-categories`)
- `UpsertDamageRecordInput` (`../types/damage.types`)

### Yardımcı: VIN normalize etme

`vehicle-material.controller.ts` dosyasının en üstündeki `parsePositiveInteger` yardımcısı gibi, sen de dosyanın üstüne küçük bir yardımcı yaz: VIN'i `trim()` + `toUpperCase()` yapıp boşsa `null` dönsün. Sebep — `.env`'deki VIN'ler büyük harf, kullanıcı küçük harf yazarsa araç bulunamaz. Aynı normalizasyonu `public-vehicle.controller.ts` de yapıyor, oraya bak.

### `listDamageCategories`

En basiti. Veritabanına hiç gitmez, sadece `DAMAGE_CATEGORIES` sabitini döner:

```
200 → { success: true, count: ..., data: DAMAGE_CATEGORIES }
```

Neden endpoint yapıyoruz? Web formundaki dropdown bunu API'den çekince kategori listesi tek yerde kalır. Yeni kategori eklediğinde frontend'e dokunmadan dropdown güncellenir.

### `listVehicleDamageRecords`

1. VIN'i normalize et → geçersizse `400`
2. `getVehicleByVin` ile aracı bul → yoksa `404`
3. `getDamageRecordsByVehicleId(vehicle.id)` çağır
4. `200` → `{ success: true, count, data }`

### `saveVehicleDamageRecord` (POST — asıl iş burada)

Sıra önemli, önce doğrula sonra veritabanına git:

1. VIN normalize → geçersizse `400`
2. `request.body`'den `category` ve `note` al
3. `isDamageCategoryId(category)` kontrolü → `false` ise `400`, mesajda geçerli değerleri belirt (kullanıcı hatayı anlasın)
4. `note`'u `trim()` et, boşsa `400` — not olmadan hasar kaydının anlamı yok
5. `getVehicleByVin` ile aracı bul → yoksa `404`
6. `upsertDamageRecord(vehicle.id, { category, note })`
7. `200` → `{ success: true, message: ..., data: ... }`

**Neden `201` değil `200`?** `201 Created` yeni kaynak oluşturulduğunu söyler. Upsert bazen oluşturuyor bazen güncelliyor, ve dışarıdan hangisi olduğu belli değil. Bu yüzden `200` daha doğru. (İstersen `upsert` sonucunun `createdAt === updatedAt` olup olmadığına bakıp ayırabilirsin, ama gereksiz karmaşıklık.)

3. adımdaki kontrol neden kritik: `category` alanı veritabanında `String`, yani `"MUZ"` yazsan bile MySQL kabul eder. Tanımlı kategori listesini koruyan tek şey bu doğrulama.

### `removeVehicleDamageRecord` (DELETE)

1. VIN normalize → `400`
2. `request.params.category`'yi al, `isDamageCategoryId` ile doğrula → `400`
3. `getVehicleByVin` → yoksa `404`
4. Kayıt gerçekten var mı diye kontrol et (kayıtları çekip kategoriye bak) → yoksa `404`

   Bu kontrolü atlarsan Prisma `delete` olmayan kayıt için `P2025` hatası fırlatır ve `error.middleware.ts` bunu `500` olarak döner — kullanıcıya yanlış mesaj gider. `vehicle-material.controller.ts`'teki `removeVehicleMaterial` de aynı sebeple önce varlık kontrolü yapıyor.
5. `deleteDamageRecord(vehicle.id, category)`
6. `200` → `{ success: true, message: ... }`

> **Genel kural:** Tüm fonksiyonları `try { ... } catch (error) { next(error); }` içine al. `next(error)` hatayı `error.middleware.ts`'e devreder. Mevcut controller'ların hepsi böyle.

---

## 2.4 — `src/routes/damage.routes.ts` (yeni dosya)

`vehicle-material.routes.ts` dosyasını aç, 10 satır, birebir aynısını yazacaksın.

**Kritik detay:**

```ts
const damageRouter = Router({
  mergeParams: true
});
```

`mergeParams: true` olmazsa alt router üst router'ın parametrelerini görmez — controller'ında `request.params.vin` `undefined` gelir ve saatlerce niye çalışmadığını ararsın. `vehicle-material.routes.ts` de tam bu yüzden kullanıyor.

Rotalar:

```
GET    "/"           → listVehicleDamageRecords
POST   "/"           → saveVehicleDamageRecord
DELETE "/:category"  → removeVehicleDamageRecord
```

Yollar `/` çünkü `/api/vehicles/vin/:vin/damages` kısmı bir üstte tanımlanacak.

---

## 2.5 — `src/routes/vehicle.routes.ts` (mevcut dosyayı düzenle)

`damageRouter`'ı import et ve diğer `.use()` satırlarının yanına ekle:

```ts
vehicleRouter.use("/vin/:vin/damages", damageRouter);
```

Bunu mevcut `vehicleRouter.get("/vin/:vin", findVehicleByVin);` satırının **hemen altına** koy — okurken VIN ile ilgili her şey bir arada olur.

---

## 2.6 — `src/app.ts` (mevcut dosyayı düzenle)

Kategori endpoint'i bir araca bağlı olmadığı için üst seviyede duruyor. `damage.controller.ts`'ten `listDamageCategories`'i import et ve diğer `app.use(...)` satırlarının yanına ekle:

```ts
app.get("/api/damage-categories", listDamageCategories);
```

---

## 2.7 — `src/services/public-vehicle.service.ts` (mevcut dosyayı düzenle)

Bu dosya QR okutulduğunda dönen veriyi hazırlıyor. `select` bloğunun içine, `files: { ... }` bloğunun yanına ekle:

```ts
damageRecords: {
  select: {
    id: true,
    category: true,
    note: true,
    createdAt: true,
    updatedAt: true
  },
  orderBy: {
    createdAt: "asc"
  }
},
```

Prisma'da `select` kullanırken **açıkça istemediğin alan gelmez** — bu satırı eklemezsen hasar kayıtları API cevabında görünmez ve 3D Explorer boş menü gösterir.

---

## 2.8 — `src/controllers/public-vehicle.controller.ts` (mevcut dosyayı düzenle)

`response.status(200).json({...})` içindeki `data` objesine, `protectiveMaterials` satırının yanına `damageRecords` ekle.

Burada küçük bir iyileştirme yap: her kayda Türkçe etiketi de ekle. `getDamageCategoryLabel`'ı (`../constants/damage-categories`) import edip kayıtları `map`'le:

```ts
damageRecords: vehicle.damageRecords.map((record) => ({
  ...record,
  categoryLabel: getDamageCategoryLabel(record.category)
})),
```

**Neden?** Mobil uygulama ve 3D Explorer "Sol Ön Kapı" metnini göstermek isteyecek. Etiketi backend'de ekleyince kategori→Türkçe eşlemesi tek yerde (`damage-categories.ts`) kalır; iki frontend'de ayrı ayrı kopyalamak zorunda kalmazsın.

---

## Test

Sunucuyu başlat:

```bash
npm run dev
```

Seed'deki demo aracın VIN'i: `TMAH351AA12345678`

### Kategori listesi

```bash
curl http://localhost:3000/api/damage-categories
```

11 kategori dönmeli.

### Hasar kaydı ekle

```bash
curl -X POST http://localhost:3000/api/vehicles/vin/TMAH351AA12345678/damages \
  -H "Content-Type: application/json" \
  -d '{"category":"FRONT_RIGHT_DOOR","note":"Kapı kulbu kırık, aynada boya hatası var"}'
```

### Upsert kuralını doğrula (en önemli test)

Aynı komutu **notu değiştirerek** tekrar çalıştır:

```bash
curl -X POST http://localhost:3000/api/vehicles/vin/TMAH351AA12345678/damages \
  -H "Content-Type: application/json" \
  -d '{"category":"FRONT_RIGHT_DOOR","note":"Sadece kapı kulbu kırık"}'
```

Sonra listele:

```bash
curl http://localhost:3000/api/vehicles/vin/TMAH351AA12345678/damages
```

**Beklenen: `count: 1`** — iki değil. Not güncellenmiş olmalı, `id` aynı kalmalı. `count: 2` görüyorsan `upsert` yerine `create` kullanmışsın.

### Geçersiz kategori reddedilmeli

```bash
curl -X POST http://localhost:3000/api/vehicles/vin/TMAH351AA12345678/damages \
  -H "Content-Type: application/json" \
  -d '{"category":"MUZ","note":"test"}'
```

`400` dönmeli. `500` dönüyorsa `isDamageCategoryId` kontrolünü atlamışsın.

### Public API'de görünüyor mu

```bash
curl http://localhost:3000/api/public/vehicles/HYU-EXP-2026-000001
```

Cevapta `damageRecords` dizisi ve içinde `categoryLabel: "Sağ Ön Kapı"` olmalı. Bu 3D Explorer'ın okuyacağı veri — burada görünmüyorsa sonraki adımlar çalışmaz.

### Silme

```bash
curl -X DELETE http://localhost:3000/api/vehicles/vin/TMAH351AA12345678/damages/FRONT_RIGHT_DOOR
```

---

## Bitince

Şu üçünü bana söyle:

1. Upsert testinde `count` kaç geldi?
2. Geçersiz kategori `400` mü döndü?
3. Public API cevabında `damageRecords` göründü mü?

Takıldığın yerde hata mesajını yapıştır, birlikte bakalım. Sonra **Adım 3 — web admin paneli**ne geçeriz.
