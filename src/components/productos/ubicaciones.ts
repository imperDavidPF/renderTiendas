import { AZOTEA, ALTO_LOSA, NIVELES, type Punto } from '../casa/plano';
import { OJOS } from '../recorrido/lugares';
import type { Vista } from '../render3d/vistas';
import type { ClaveProducto } from './catalogo';

type Vec3 = [number, number, number];

export interface Marcador {
  producto: ClaveProducto;
  /** Dónde se aplicó, como se lee en la tarjeta */
  zona: string;
  punto: Vec3;
  /** Hacia dónde mira la superficie; por el reverso no se ve el marcador */
  normal: Vec3;
  /** Desde dónde se ve al elegirlo en la lista */
  vista: Vista;
}

const [PB, PA] = NIVELES;
const TECHO = AZOTEA + ALTO_LOSA + 0.05;

/** De pie en `x, z`, con los pies en `y`, viendo hacia el marcador */
const aPie = (y: number, [x, z]: Punto, [mx, my, mz]: Vec3): Vista => ({
  lugar: { nombre: '', x, y, z, rumbo: Math.atan2(x - mx, z - mz), cabeceo: Math.atan2(my - y - OJOS, Math.hypot(x - mx, z - mz)) },
});

const enMuro = (producto: ClaveProducto, zona: string, punto: Vec3, normal: Vec3, piso: number, desde: Punto): Marcador => ({
  producto, zona, punto, normal, vista: aPie(piso, desde, punto),
});

export const MARCADORES: Marcador[] = [
  enMuro('bio', 'Sala, muro interior', [7.3, PB + 1.45, -0.78], [0, 0, 1], PB, [8.4, 0.6]),
  enMuro('antibacterial', 'Comedor, muro interior', [5.78, PB + 1.45, -2.7], [-1, 0, 0], PB, [3.6, -2.9]),
  enMuro('antiviral', 'Recámara, muro interior', [-1.62, PA + 1.55, 1.2], [-1, 0, 0], PA, [-3.6, 3.3]),
  enMuro('luminox', 'Estudio, muro interior', [-1.62, PB + 1.55, -2.2], [-1, 0, 0], PB, [-4, -1.8]),
  enMuro('alebrije', 'Planta alta, pasillo', [-1.38, PA + 1.55, -0.9], [1, 0, 0], PA, [0.8, -1.6]),
  enMuro('imperpinta', 'Fachada de la sala', [10.7, 2, 2.7], [0.878, 0, 0.479], 0, [13.1, 4]),
  enMuro('textura', 'Fachada del estudio', [-1.85, 1.9, 4.02], [0, 0, 1], 0.2, [-2.2, 5.5]),
  enMuro('antisalitre', 'Muro trasero, parte baja', [1.95, 0.8, -4.02], [0, 0, -1], 0, [1.6, -6.6]),
  enMuro('sellavin', 'Junto a la escalera, preparación del muro', [5.78, PA + 1.45, -1.6], [-1, 0, 0], PA, [3.4, -2.9]),
  enMuro('resanador', 'Vestíbulo, detalle del muro', [-1.38, PB + 1.35, -1.6], [1, 0, 0], PB, [1, -1.2]),
  { producto: 'elaston', zona: 'Azotea principal', punto: [3.2, TECHO, 1.5], normal: [0, 1, 0], vista: { posicion: [12, 14, 11], objetivo: [3.2, TECHO, 1.5] } },
  { producto: 'impersatin', zona: 'Azotea de la recámara', punto: [-3.7, TECHO, 2.4], normal: [0, 1, 0], vista: { posicion: [-10, 14, 12], objetivo: [-3.7, TECHO, 2.4] } },
];
