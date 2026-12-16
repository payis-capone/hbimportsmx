// ─────────────────────────────────────────────────────────────────────
// DATOS EDITABLES de la sección "Dónde comprar" (#donde-comprar).
// Llena aquí la zona de cobertura y el contacto de cada distribuidor;
// este es el ÚNICO archivo que hay que tocar.
//
// - `name` debe coincidir con el nombre del distribuidor tal como está
//   en translations.ts (es como se enlazan los datos).
// - `zoneEs` / `zoneEn`: zona de cobertura en cada idioma. Si se deja
//   vacía, simplemente no se muestra.
// - `contact`: a dónde lleva el botón "Contactar". Acepta
//   "mailto:correo@...", "tel:+52...", o una URL (https://... /
//   https://wa.me/521234567890). Vacío = el botón no aparece.
// ─────────────────────────────────────────────────────────────────────

export type WhereToBuyEntry = {
  name: string;
  zoneEs: string;
  zoneEn: string;
  contact: string;
};

export const whereToBuy: WhereToBuyEntry[] = [
  { name: "La Cubiella", zoneEs: "", zoneEn: "", contact: "" },
  { name: "La Castellana", zoneEs: "", zoneEn: "", contact: "" },
  { name: "La Naval", zoneEs: "", zoneEn: "", contact: "" },
  { name: "La Vinata", zoneEs: "", zoneEn: "", contact: "" },
  { name: "GB Almacenadora", zoneEs: "", zoneEn: "", contact: "" },
  { name: "Wine Club", zoneEs: "", zoneEn: "", contact: "" },
  { name: "Cava Bellizia", zoneEs: "", zoneEn: "", contact: "" },
  { name: "Ultramarinos Coliseo", zoneEs: "", zoneEn: "", contact: "" },
  { name: "La Misión", zoneEs: "", zoneEn: "", contact: "" },
  { name: "Cava Sautto", zoneEs: "", zoneEn: "", contact: "" },
];
