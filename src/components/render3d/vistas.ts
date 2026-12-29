import { useState } from 'react';
import { LUGARES, type Lugar, type NombreLugar } from '../recorrido/lugares';

type Vec3 = [number, number, number];

interface VistaExterior {
  posicion: Vec3;
  objetivo: Vec3;
}

/** Desde afuera, girando alrededor de la casa, o caminando a partir de un lugar */
export type Vista = VistaExterior | { lugar: Lugar };

const CASA: Vec3 = [2.5, 3, 0];

const EXTERIORES = {
  reset: { posicion: [20, 8.5, 17], objetivo: [2.8, 2.8, 0] }, // Se alcanza a ver la piscina detrás del ala
  front: { posicion: [2.5, 5, 20], objetivo: CASA },
  back: { posicion: [2.5, 7, -23], objetivo: CASA },
  left: { posicion: [-19, 5, 0], objetivo: CASA },
  right: { posicion: [24, 5, 0], objetivo: CASA },
  top: { posicion: [2.5, 30, -1.9], objetivo: [2.5, 0, -2] },
} satisfies Record<string, VistaExterior>;

export type NombreExterior = keyof typeof EXTERIORES;

/** Vista actual de la cámara. Las tres etapas comparten las mismas. */
export const useVista = () => {
  const [vista, setVista] = useState<Vista>(EXTERIORES.reset);
  // Se copia para que repetir la misma vista también regrese la cámara a su lugar
  const ver = (nombre: NombreExterior) => setVista({ ...EXTERIORES[nombre] });
  const caminar = (nombre: NombreLugar) => setVista({ lugar: { ...LUGARES[nombre] } });
  const irA = (destino: Vista) => setVista({ ...destino });
  return { vista, ver, caminar, irA };
};
