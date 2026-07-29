# Adım 1 — Veritabanı Şeması (DamageRecord)

## Yapılan değişiklikler

| Dosya | Değişiklik |
|---|---|
| `backend/prisma/schema.prisma` | `DamageRecord` modeli eklendi, `Vehicle` modeline `damageRecords DamageRecord[]` ilişkisi eklendi |
| `backend/src/constants/damage-categories.ts` | **Yeni dosya.** Hasar kategorilerinin tek kaynağı (11 kategori) |

## Neden `enum` değil `String`?

`DamageRecord.category` alanı `String @db.VarChar(50)` olarak tanımlandı. Sebepleri:

1. **Mevcut desenle tutarlı** — `VehicleFile.category` de aynı şekilde String.
2. **Yeni kategori eklemek için migration gerekmez** — Prisma enum kullansaydın her yeni kategori için `prisma migrate dev` çalıştırıp veritabanını değiştirmen gerekirdi.
3. **Zaten kod değişikliği kaçınılmaz** — Yeni bir kategori eklediğinde 3D Explorer tarafında o kategori için bir kamera preseti tanımlamak zorundasın. Yani veritabanı tarafında ekstra esneklik kazanmanın bir faydası yok.

Geçerlilik kontrolü API katmanında `isDamageCategoryId()` ile yapılır — tanımsız bir kategori veritabanına yazılamaz.

## Kategori listesi (11 adet)

| id | Etiket | Grup |
|---|---|---|
| `HOOD` | Kaput | Gövde |
| `TRUNK` | Bagaj | Gövde |
| `ROOF` | Üst Tavan | Gövde |
| `FRONT_LEFT_DOOR` | Sol Ön Kapı | Kapılar |
| `FRONT_RIGHT_DOOR` | Sağ Ön Kapı | Kapılar |
| `REAR_LEFT_DOOR` | Sol Arka Kapı | Kapılar |
| `REAR_RIGHT_DOOR` | Sağ Arka Kapı | Kapılar |
| `FRONT_LEFT_WHEEL` | Sol Ön Tekerlek | Tekerlekler |
| `FRONT_RIGHT_WHEEL` | Sağ Ön Tekerlek | Tekerlekler |
| `REAR_LEFT_WHEEL` | Sol Arka Tekerlek | Tekerlekler |
| `REAR_RIGHT_WHEEL` | Sağ Arka Tekerlek | Tekerlekler |

### Sonradan kategori eklemek

Evet, eklenebilir. İki dosyaya dokunman yeterli, **veritabanı migration'ı gerekmez**:

1. `backend/src/constants/damage-categories.ts` → `DAMAGE_CATEGORIES` dizisine yeni satır
2. 3D Explorer → o kategori için kamera preseti (Adım 5'te oluşturulacak `damageCategory.config.ts`)

Örnek — sağ ön çamurluk eklemek:

```ts
{
  id: "FRONT_RIGHT_FENDER",
  label: "Sağ Ön Çamurluk",
  group: "Gövde"
},
```

> **Dikkat:** Var olan bir `id` değerini **asla değiştirme**. Veritabanındaki eski hasar kayıtları o id ile duruyor; değiştirirsen o kayıtlar tanınmaz hale gelir. Sadece `label` güvenle değiştirilebilir.

## "Aynı kategoride iki hata girilemesin" kuralı

Şemadaki şu satır bu kuralı **veritabanı seviyesinde** garanti eder:

```prisma
@@unique([vehicleId, category])
```

Yani aynı araç için "Sol Ön Kapı" ikinci kez eklenemez — API `upsert` kullanacağı için kullanıcı ikinci kez aynı kategoriyi seçtiğinde mevcut notu düzenleme moduna geçecek (Adım 3'te web formunda uygulanacak).

`onDelete: Cascade` → araç silinirse hasar kayıtları da otomatik silinir (`VehicleFile` ile aynı davranış).

## Çalıştırılacak komutlar

Kendi makinende, `backend/` klasöründe:

```bash
# 1. Migration oluştur ve veritabanına uygula
npx prisma migrate dev --name create_damage_records

# 2. Prisma client'ı yeniden üret (yeni model TypeScript'te görünsün)
npx prisma generate
```

`.env` dosyasındaki `DATABASE_URL` doğru olmalı ve MariaDB ayakta olmalı.

### Beklenen migration SQL

Komut `prisma/migrations/<tarih>_create_damage_records/migration.sql` dosyasını şuna benzer üretmeli:

```sql
-- CreateTable
CREATE TABLE `damage_records` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `note` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `damage_records_vehicleId_idx`(`vehicleId`),
    UNIQUE INDEX `damage_records_vehicleId_category_key`(`vehicleId`, `category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `damage_records` ADD CONSTRAINT `damage_records_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `vehicles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
```

Çıktı buna benziyorsa şema doğru kurulmuş demektir.

## Doğrulama

```bash
npx prisma validate    # şema sözdizimi doğru mu
npx prisma studio      # damage_records tablosunu görsel olarak kontrol et
```

Ayrıca hızlı bir test: Prisma Studio'da aynı `vehicleId` + aynı `category` ile ikinci bir satır eklemeyi dene — veritabanı unique constraint hatası vermeli. Verirse kural çalışıyor.

---

## Sıradaki adım

**Adım 2 — Backend damage endpoint'leri:**

- `GET /api/damage-categories` → web formundaki dropdown bu listeyi API'den çekecek (kategori listesi tek yerde kalsın)
- `POST /api/vehicles/:vin/damages` → upsert (kategori varsa günceller, yoksa oluşturur)
- `DELETE /api/vehicles/:vin/damages/:category` → hasar kaydını sil
- `public-vehicle.service.ts` içine `damageRecords` alanını ekle → mobil ve 3D Explorer bu veriyi okuyacak
