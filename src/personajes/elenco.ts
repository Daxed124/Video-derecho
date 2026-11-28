import { FichaPersonaje } from "./tipos";
import { PALETA as C } from "./paleta";

// ELENCO OFICIAL. Para un personaje nuevo: copiar una ficha y cambiar valores.
export const ELENCO: Record<string, FichaPersonaje> = {
  lex: {
    id: "lex", nombre: "Lex", rol: "Abogado (defensor / protagonista)",
    piel: C.piel1, pelo: { estilo: "formal", color: "#4A2E18" },
    ropa: { tipo: "traje", color: "#1E2A44", pantalon: "#1B2236", detalle: "#B23A3A" },
    lentes: "ninguno", accesorios: ["maletin"], poseBase: "parado", caraBase: "feliz",
  },
  acusado: {
    id: "acusado", nombre: "Acusado", rol: "Imputado / acusado",
    piel: C.piel3, pelo: { estilo: "rapado", color: "#1C1C1C" },
    ropa: { tipo: "sudadera", color: "#8A8F96", pantalon: "#3E5C86" },
    lentes: "ninguno", accesorios: [], poseBase: "manosJuntas", caraBase: "nervioso",
  },
  juez: {
    id: "juez", nombre: "Juez", rol: "Juez (control / enjuiciamiento / civil)",
    piel: C.piel2, pelo: { estilo: "canoso", color: "#C9CDD2" },
    ropa: { tipo: "toga", color: "#141414", pantalon: "#1B2236" },
    lentes: "cuadrados", accesorios: ["mazo"], poseBase: "mazo", caraBase: "enfocado",
  },
  estudiante: {
    id: "estudiante", nombre: "Estudiante", rol: "Estudiante de derecho (narrador / dudas)",
    piel: C.piel5, pelo: { estilo: "formalCorto", color: "#1C1C1C" },
    ropa: { tipo: "sueter", color: "#E0B43A", pantalon: "#3E5C86" },
    lentes: "redondos", accesorios: ["mochila", "libros"], poseBase: "sosteniendo", caraBase: "feliz",
  },
  perita: {
    id: "perita", nombre: "Perita", rol: "Perito (dictamen técnico)",
    piel: C.piel1, pelo: { estilo: "chongo", color: "#3B2413" },
    ropa: { tipo: "bata", color: "#F4F4F4", pantalon: "#2F3B4C", detalle: "#3E8ED0" },
    lentes: "ninguno", accesorios: ["lupa"], poseBase: "mostrar", caraBase: "enfocado",
  },
  testigoMujer: {
    id: "testigoMujer", nombre: "Testigo (mujer)", rol: "Testigo",
    piel: C.piel3, pelo: { estilo: "largo", color: "#2A1A10" },
    ropa: { tipo: "blusa", color: "#E57A5A", pantalon: "#2B2B2B" },
    lentes: "ninguno", accesorios: [], poseBase: "juramento", caraBase: "feliz",
  },
  testigoHombre: {
    id: "testigoHombre", nombre: "Testigo (hombre)", rol: "Testigo",
    piel: C.piel2, pelo: { estilo: "corto", color: "#3B2413" },
    ropa: { tipo: "polo", color: "#3F8F4A", pantalon: "#5B4632" },
    lentes: "ninguno", accesorios: ["barba"], poseBase: "juramento", caraBase: "neutral",
  },
  mp: {
    id: "mp", nombre: "Ministerio Público", rol: "Fiscal / agente del MP (acusa)",
    piel: C.piel2, pelo: { estilo: "coleta", color: "#1C1C1C" },
    ropa: { tipo: "trajeSastre", color: "#5B6573", pantalon: "#3A414B", detalle: "#FFFFFF" },
    lentes: "ninguno", accesorios: ["carpeta"], poseBase: "senalando", caraBase: "enfocado",
  },
  victima: {
    id: "victima", nombre: "Víctima", rol: "Víctima u ofendido",
    piel: C.piel4, pelo: { estilo: "rizado", color: "#1C1C1C" },
    ropa: { tipo: "playera", color: "#7E57C2", pantalon: "#3E5C86" },
    lentes: "ninguno", accesorios: [], poseBase: "manosJuntas", caraBase: "triste",
  },
  policia: {
    id: "policia", nombre: "Policía", rol: "Policía de investigación / procesal",
    piel: C.piel4, pelo: { estilo: "corto", color: "#1C1C1C" },
    ropa: { tipo: "uniforme", color: "#1F2D4D", pantalon: "#1B2236" },
    lentes: "ninguno", accesorios: ["gorra"], poseBase: "parado", caraBase: "enfocado",
  },
  actuario: {
    id: "actuario", nombre: "Actuario", rol: "Actuario / notificador / secretario",
    piel: C.piel1, pelo: { estilo: "calvo", color: "#6B4A30" },
    ropa: { tipo: "camisa", color: "#9CC7E8", pantalon: "#4A4F57", detalle: "#1E2A44" },
    lentes: "cuadrados", accesorios: ["sobres"], poseBase: "sosteniendo", caraBase: "neutral",
  },
};

export const IDS = Object.keys(ELENCO);
