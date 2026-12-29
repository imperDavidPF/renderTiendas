import { NIVELES, type Punto } from '../casa/plano';

export type Etapa = 'obraNegra' | 'obraGris' | 'acabados';

export interface Lugar {
  nombre: string;
  x: number;
  y: number;
  z: number;
  /** Hacia dónde se ve al llegar; 0 mira hacia -z */
  rumbo: number;
  /** Inclinación de la mirada al llegar; positiva hacia arriba */
  cabeceo?: number;
}

/** Altura de los ojos de quien camina */
export const OJOS = 1.62;

const lugar = (nombre: string, y: number, [x, z]: Punto, [mx, mz]: Punto): Lugar => ({ nombre, x, y, z, rumbo: Math.atan2(x - mx, z - mz) });

const [PB, PA] = NIVELES;

/** Puntos a los que se puede llegar con un botón */
export const LUGARES = {
  entrada: lugar('Entrada', 0, [0.6, 8.4], [0.4, 0]),
  comedor: lugar('Comedor', PB, [0.4, -2.2], [4, 1.8]),
  sala: lugar('Sala', PB, [6.4, 3.3], [9, 0.6]),
  alta: lugar('Planta alta', PA, [2.9, -2.6], [-0.4, 1.6]),
  recamara: lugar('Recámara', PA, [-2.1, -2.4], [-4, 3]),
  terraza: lugar('Terraza', PA, [6.5, 3.6], [9.2, 0.4]),
  patio: lugar('Patio y alberca', 0, [2.4, -5.7], [8, -8.6]),
} satisfies Record<string, Lugar>;

export type NombreLugar = keyof typeof LUGARES;
