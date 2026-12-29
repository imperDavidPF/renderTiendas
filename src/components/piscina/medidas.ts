// Medidas en metros, compartidas por las tres etapas para que la piscina sea la misma
export const CENTRO: [number, number] = [7.8, -8]; // x, z
export const LARGO = 6; // interior, en x
export const ANCHO = 3.2; // interior, en z
export const PROFUNDIDAD = 1.5;
export const MURO = 0.2;
export const NIVEL_AGUA = -0.1;

export const LARGO_EXT = LARGO + MURO * 2;
export const ANCHO_EXT = ANCHO + MURO * 2;

// La excavación deja espacio para trabajar alrededor de los muros
export const EXCAVACION: [number, number] = [LARGO_EXT + 1.6, ANCHO_EXT + 1.6];
export const VASO: [number, number] = [LARGO_EXT, ANCHO_EXT];
