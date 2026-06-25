// Auto-generated catalog: variantId -> { name, image }
// Used by DashboardCodPage to auto-populate product photos/names from orders.
import azulLife1 from "@/assets/vomero-co-v2/azul-life-1.jpg.asset.json";
import negroLife1 from "@/assets/vomero-co-v2/negro-life-1.jpg.asset.json";
import naranjaLife1 from "@/assets/vomero-co-v2/naranja-life-1.jpg.asset.json";
import verdeLife1 from "@/assets/vomero-co-v2/verde-life-1.jpg.asset.json";

import cloudBlanco from "@/assets/cloud6-co/blanco.jpeg.asset.json";
import cloudNegro from "@/assets/cloud6-co/negro.jpeg.asset.json";
import cloudBeige from "@/assets/cloud6-co/beige.jpeg.asset.json";
import cloudGrisVerde from "@/assets/cloud6-co/gris-verde.jpeg.asset.json";
import cloudGris from "@/assets/cloud6-co/gris.jpeg.asset.json";

import proyectorImg from "@/assets/proyector-co/product.png.asset.json";

type Entry = { name: string; image: string };

const catalog: Record<string, Entry> = {};

// --- Vomero ZoomX (Colombia) ---
const vomeroSizes = ["35","36","37","38","39","40","41","42","43"];
const vomeroColors: Array<{ name: string; img: string; baseId: number }> = [
  { name: "Azul",    img: azulLife1.url,    baseId: 300208 },
  { name: "Negro",   img: negroLife1.url,   baseId: 300217 },
  { name: "Naranja", img: naranjaLife1.url, baseId: 300226 },
  { name: "Verde",   img: verdeLife1.url,   baseId: 300235 },
];
vomeroColors.forEach(({ name, img, baseId }) => {
  vomeroSizes.forEach((size, i) => {
    catalog[String(baseId + i)] = { name: `Vomero ${name} · ${size}`, image: img };
  });
});

// --- Cloud 6 (Colombia) ---
const cloudSizes = ["35","36","37","38","39","40","41","42","43"];
const cloudColors: Array<{ name: string; img: string; baseId: number }> = [
  { name: "Blanco",     img: cloudBlanco.url,    baseId: 455276 },
  { name: "Negro",      img: cloudNegro.url,     baseId: 455285 },
  { name: "Beige",      img: cloudBeige.url,     baseId: 455294 },
  { name: "Gris Verde", img: cloudGrisVerde.url, baseId: 455303 },
  { name: "Gris",       img: cloudGris.url,      baseId: 455312 },
];
cloudColors.forEach(({ name, img, baseId }) => {
  cloudSizes.forEach((size, i) => {
    catalog[String(baseId + i)] = { name: `Cloud 6 ${name} · ${size}`, image: img };
  });
});

// --- Proyector Ultra HD ---
catalog["proyector-ultra-hd-co"] = { name: "Proyector Ultra HD", image: proyectorImg.url };

export function lookupProduct(variantId: string): Entry | null {
  return catalog[variantId] ?? null;
}

export default catalog;
