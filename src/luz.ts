// Luz de la escena que se está dibujando, para que los personajes proyecten su sombra hacia donde toca.
// La fija el escenario (capa de fondo) antes de dibujar a los personajes; los interiores la dejan en null.
export type SolEscena = {
  /** "lateral": sol de lado (sombras hacia la izquierda de la pantalla). "contraluz": sol al fondo (sombras hacia la cámara) */
  tipo: "lateral" | "contraluz";
  /** largo de la sombra respecto a la altura (1 = igual de larga que alta) */
  largo: number;
  opacidad: number;
};

export const LUZ_ESCENA: { sol: SolEscena | null } = { sol: null };
export const fijarSol = (sol: SolEscena | null) => {
  LUZ_ESCENA.sol = sol;
};
export const COLOR_SOMBRA_SOL = "#3B2A6B";
