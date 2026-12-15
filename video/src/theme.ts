import { loadFont as loadCrimson } from "@remotion/google-fonts/CrimsonPro";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const crimson = loadCrimson("normal", { weights: ["500", "600"], subsets: ["latin"] });
loadCrimson("italic", { weights: ["500"], subsets: ["latin"] });
const inter = loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const SERIF = crimson.fontFamily;
export const SANS = inter.fontFamily;

export const C = {
  verde: "#5B7052",
  verdeHover: "#4D6046",
  terracota: "#B67352",
  arena: "#E2D1C3",
  crema: "#F1E6DC",
  blanco: "#F9F9F4",
  carbon: "#2D2D2A",
  borde: "#D3C1B2",
  gris: "#6F6B64",
};

// Capturas: se trabajan en "unidades de pantalla" (ancho 2486) para ubicar elementos.
export const SHOT = { w: 2486, h: 1484 };
export const PIA = { w: 2276, h: 1400 };
