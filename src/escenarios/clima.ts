// FICHA DE CLIMA: toda la luz de un exterior en un solo lugar.
// Cielo, niebla de lejanía, color de las sombras y tintes salen de aquí; los lugares no deciden colores de clima.
// Valores guiados por un estudio de shorts animados: cielo fuerte arriba y pálido en el horizonte,
// lo lejano se aclara hacia el color del horizonte, sombras azul-violeta (nunca grises ni cafés).
import type { Clima } from "./exteriores";
import type { FichaSol } from "./sol";

export interface FichaClima {
  /** colores del cielo de ARRIBA hacia el HORIZONTE, repartidos parejo */
  cielo: string[];
  /** niebla de lejanía: color (≈ horizonte) y fuerza máxima en el punto de fuga (0..1) */
  niebla: { color: string; fuerza: number };
  /** color hacia el que se oscurecen las caras en sombra (antes: negro) */
  sombra: string;
  /** velo sobre todo el escenario (antes de los personajes) */
  tinteEscena?: { color: string; opacidad: number };
  /** velo sobre los personajes (capa de frente) para que reciban la luz del lugar */
  tintePersonajes?: { color: string; opacidad: number };
  /** sol y sombra (solo día y atardecer): de dónde viene, qué tan largas son las sombras, luz cálida, rayos, nubes */
  sol?: FichaSol;
}

export const FICHAS_CLIMA: Record<Clima, FichaClima> = {
  dia: {
    cielo: ["#4F8CDB", "#6A9FE0", "#9CBFEA", "#C4DAF0"],
    niebla: { color: "#D3E2F0", fuerza: 0.5 },
    sombra: "#2E3566",
    sol: { tipo: "lateral", x: 900, y: 130, largo: 0.72, sombra: 0.3, calido: "#FFB36B", calidoOpacidad: 0.16, rayos: 0.18, nubes: true },
  },
  atardecer: {
    cielo: ["#8A6F8A", "#C4848E", "#E8967C", "#F7AE78", "#FFD08A"],
    niebla: { color: "#F6C39A", fuerza: 0.5 },
    sombra: "#4A2E6B",
    tinteEscena: { color: "#F28C28", opacidad: 0.1 },
    tintePersonajes: { color: "#F28C28", opacidad: 0.08 },
    sol: { tipo: "contraluz", x: 540, y: 900, largo: 1.6, sombra: 0.32, calido: "#FF9A4D", calidoOpacidad: 0.3, rayos: 0.2, nubes: false },
  },
  noche: {
    cielo: ["#0F1830", "#1A2747", "#26375C", "#34486F"],
    niebla: { color: "#3A4C74", fuerza: 0.4 },
    sombra: "#0E1530",
    tinteEscena: { color: "#0B1530", opacidad: 0.45 },
    tintePersonajes: { color: "#0B1530", opacidad: 0.2 },
  },
  lluvia: {
    cielo: ["#66737F", "#7D8A97", "#96A2AE", "#B3BDC7"],
    niebla: { color: "#BAC4CD", fuerza: 0.75 },
    sombra: "#262F42",
    tinteEscena: { color: "#3A4654", opacidad: 0.25 },
    tintePersonajes: { color: "#3A4654", opacidad: 0.1 },
  },
};

/** Atmósfera nueva (cielo degradado, niebla de lejanía, sombras de color, sol y sombra). false = como antes. Cambiar aquí cambia todos los videos. */
export const ATMOSFERA = { activa: true };
export const usarAtmosfera = (activa: boolean) => {
  ATMOSFERA.activa = activa;
};

/** Cuánta niebla lleva cada lugar (el juzgado es el sujeto al fondo: no se puede lavar). */
export const NIEBLA_LUGAR: Record<string, number> = { colonia: 1, coloniaB: 1, comercial: 1, parque: 0.8, juzgado: 0.45, cruce: 1 };
