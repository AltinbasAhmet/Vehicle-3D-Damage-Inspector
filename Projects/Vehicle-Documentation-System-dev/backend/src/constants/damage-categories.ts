/*
 * ========================================
 * HASAR KATEGORİLERİ - TEK KAYNAK
 * ========================================
 *
 * Bir hasar kaydının hangi araç bölgesine ait
 * olduğunu belirten kategorilerin TEK tanımı
 * bu dosyadadır.
 *
 * Buraya yeni bir kategori eklemek için:
 *
 *   1. DAMAGE_CATEGORIES dizisine yeni satırı ekle.
 *   2. 3D Explorer tarafında bu id için bir kamera
 *      preseti tanımla (damageCategory.config.ts).
 *
 * Veritabanında migration GEREKMEZ, çünkü
 * DamageRecord.category alanı String olarak
 * tutuluyor. Geçerlilik kontrolü API katmanında
 * bu dosyadaki listeye göre yapılır.
 */

/**
 * Sistemde tanımlı hasar kategorileri.
 *
 * id     : Veritabanına ve API'ye yazılan teknik değer.
 *          Asla değiştirilmemeli (eski kayıtlar bozulur).
 * label  : Kullanıcıya (dropdown, mobil ekran, 3D menü)
 *          gösterilen Türkçe metin.
 * group  : Formdaki dropdown'ı gruplamak için kullanılır.
 */
export const DAMAGE_CATEGORIES = [
  {
    id: "HOOD",
    label: "Kaput",
    group: "Gövde"
  },
  {
    id: "ENGINE",
    label: "Motor Bölmesi",
    group: "Gövde"
  },
  {
    id: "TRUNK",
    label: "Bagaj",
    group: "Gövde"
  },
  {
    id: "ROOF",
    label: "Üst Tavan",
    group: "Gövde"
  },
  {
    id: "FRONT_LEFT_DOOR",
    label: "Sol Ön Kapı",
    group: "Kapılar"
  },
  {
    id: "FRONT_RIGHT_DOOR",
    label: "Sağ Ön Kapı",
    group: "Kapılar"
  },
  {
    id: "REAR_LEFT_DOOR",
    label: "Sol Arka Kapı",
    group: "Kapılar"
  },
  {
    id: "REAR_RIGHT_DOOR",
    label: "Sağ Arka Kapı",
    group: "Kapılar"
  },
  {
    id: "FRONT_LEFT_WHEEL",
    label: "Sol Ön Tekerlek",
    group: "Tekerlekler"
  },
  {
    id: "FRONT_RIGHT_WHEEL",
    label: "Sağ Ön Tekerlek",
    group: "Tekerlekler"
  },
  {
    id: "REAR_LEFT_WHEEL",
    label: "Sol Arka Tekerlek",
    group: "Tekerlekler"
  },
  {
    id: "REAR_RIGHT_WHEEL",
    label: "Sağ Arka Tekerlek",
    group: "Tekerlekler"
  },
  {
    id: "FRONT_RIGHT_BUMPER",
    label: "Sağ Ön Tampon",
    group: "Tampon"
  },
  {
    id: "FRONT_LEFT_BUMPER",
    label: "Sol Ön Tampon",
    group: "Tampon"
  },
  {
    id: "REAR_RIGHT_BUMPER",
    label: "Sağ Arka Tampon",
    group: "Tampon"
  },
  {
    id: "REAR_LEFT_BUMPER",
    label: "Sol Arka Tampon",
    group: "Tampon"
  },

] as const;

/** Tek bir kategori tanımının tipi. */
export type DamageCategory =
  (typeof DAMAGE_CATEGORIES)[number];

/**
 * Geçerli kategori id'lerinin birleşim tipi.
 *
 * Örnek: "HOOD" | "TRUNK" | "ROOF" | ...
 */
export type DamageCategoryId =
  DamageCategory["id"];

/** Hızlı arama için id listesi. */
export const DAMAGE_CATEGORY_IDS: readonly string[] =
  DAMAGE_CATEGORIES.map(
    (category) => category.id
  );

/** id -> Türkçe etiket eşlemesi. */
export const DAMAGE_CATEGORY_LABELS: Record<
  string,
  string
> = Object.fromEntries(
  DAMAGE_CATEGORIES.map((category) => [
    category.id,
    category.label
  ])
);

/**
 * Gelen değerin tanımlı bir hasar kategorisi
 * olup olmadığını kontrol eder.
 *
 * API katmanında (controller) kullanıcı girdisini
 * doğrulamak için kullanılır.
 */
export function isDamageCategoryId(
  value: unknown
): value is DamageCategoryId {
  return (
    typeof value === "string" &&
    DAMAGE_CATEGORY_IDS.includes(value)
  );
}

/**
 * Kategori id'sini kullanıcıya gösterilecek
 * Türkçe etikete çevirir. Tanımsız bir id gelirse
 * id'nin kendisini döner (veri kaybolmasın).
 */
export function getDamageCategoryLabel(
  categoryId: string
): string {
  return (
    DAMAGE_CATEGORY_LABELS[categoryId] ??
    categoryId
  );
}
