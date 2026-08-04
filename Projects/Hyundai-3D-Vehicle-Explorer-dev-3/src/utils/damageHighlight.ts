import {
  Material,
  Mesh,
  MeshStandardMaterial,
  Object3D
} from "three";

/** Hasarlı parçanın alacağı renk. */
const HIGHLIGHT_COLOR = "#ff6b35";

/** Hafif bir parlaklık — karanlık açılarda da fark edilsin. */
const HIGHLIGHT_EMISSIVE = "#3d1200";

/**
 * Boyamadan önce sakladığımız orijinal malzeme.
 * Geri alırken buradan restore ediyoruz.
 */
export type SavedMaterial = {
  mesh: Mesh;
  material: Material | Material[];
};

function tint(material: Material): void {
  const standard = material as MeshStandardMaterial;

  if (standard.color) {
    standard.color.set(HIGHLIGHT_COLOR);
  }

  if (standard.emissive) {
    standard.emissive.set(HIGHLIGHT_EMISSIVE);
  }
}

/** Cam parçalarını boyamıyoruz — turuncu cam saçma görünür. */
function isGlass(material: Material): boolean {
  return (material.name ?? "")
    .toLowerCase()
    .includes("glass");
}

/**
 * Verilen parçaları hasar rengine boyar.
 * Geri almak için gereken bilgiyi döndürür.
 */
export function applyDamageHighlight(
  model: Object3D,
  meshNames: string[]
): SavedMaterial[] {
  const saved: SavedMaterial[] = [];

  meshNames.forEach((name) => {
    const target = model.getObjectByName(name);

    if (!target) {
      console.warn(
        "Boyanacak parça modelde bulunamadı:",
        name
      );
      return;
    }

    target.traverse((object) => {
      if (!(object instanceof Mesh)) {
        return;
      }

      const current = object.material;

      /*
       * KRİTİK: malzemeyi klonluyoruz.
       *
       * Bu modelde kaput, kapılar, tamponlar ve çamurluklar
       * AYNI "CarPaint" malzemesini paylaşıyor. Doğrudan
       * boyasaydık kaputu boyayınca bütün gövde turuncu olurdu.
       * Klon sadece bu mesh'e ait olur.
       */
      const cloned = Array.isArray(current)
        ? current.map((item) => item.clone())
        : current.clone();

      if (Array.isArray(cloned)) {
        cloned.forEach((item) => {
          if (!isGlass(item)) {
            tint(item);
          }
        });
      } else if (!isGlass(cloned)) {
        tint(cloned);
      }

      saved.push({ mesh: object, material: current });
      object.material = cloned;
    });
  });

  return saved;
}

/** Boyamayı geri alır, orijinal malzemeleri geri takar. */
export function clearDamageHighlight(
  saved: SavedMaterial[]
): void {
  saved.forEach((entry) => {
    const cloned = entry.mesh.material;

    /*
     * Klonladığımız malzemeler GPU'da yer kaplıyor.
     * dispose() ile serbest bırakmazsak butona her
     * basışta bellek birikir.
     */
    if (Array.isArray(cloned)) {
      cloned.forEach((item) => item.dispose());
    } else {
      cloned.dispose();
    }

    entry.mesh.material = entry.material;
  });
}