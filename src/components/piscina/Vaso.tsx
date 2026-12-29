import * as THREE from 'three';
import { BoxUV } from '../render3d/BoxUV';
import { ANCHO, ANCHO_EXT, LARGO, LARGO_EXT, MURO, PROFUNDIDAD } from './medidas';

interface MarcoProps {
  interior: [number, number];
  borde: number;
  alto: number;
  /** Altura de la cara superior */
  y: number;
  material: THREE.Material;
}

/** Marco rectangular horizontal: andadores y borde de la piscina. */
export const Marco = ({ interior: [largo, ancho], borde, alto, y, material }: MarcoProps) => (
  <group position={[0, y - alto / 2, 0]}>
    {[-1, 1].map((lado) => (
      <group key={lado}>
        <mesh position={[0, 0, lado * (ancho + borde) / 2]} material={material} castShadow receiveShadow>
          <BoxUV args={[largo + borde * 2, alto, borde]} />
        </mesh>
        <mesh position={[lado * (largo + borde) / 2, 0, 0]} material={material} castShadow receiveShadow>
          <BoxUV args={[borde, alto, ancho]} />
        </mesh>
      </group>
    ))}
  </group>
);

const ESCALONES = 3;
const HUELLA = 0.32;

/** Fondo, muros y escalones de la piscina. */
export const Vaso = ({ muro, fondo }: { muro: THREE.Material; fondo: THREE.Material }) => (
  <group>
    <mesh position={[0, -PROFUNDIDAD - 0.1, 0]} material={fondo} receiveShadow>
      <BoxUV args={[LARGO_EXT, 0.2, ANCHO_EXT]} />
    </mesh>
    {[-1, 1].map((lado) => (
      <group key={lado}>
        <mesh position={[0, -PROFUNDIDAD / 2, lado * (ANCHO + MURO) / 2]} material={muro} castShadow receiveShadow>
          <BoxUV args={[LARGO_EXT, PROFUNDIDAD, MURO]} />
        </mesh>
        <mesh position={[lado * (LARGO + MURO) / 2, -PROFUNDIDAD / 2, 0]} material={muro} castShadow receiveShadow>
          <BoxUV args={[MURO, PROFUNDIDAD, ANCHO]} />
        </mesh>
      </group>
    ))}
    {Array.from({ length: ESCALONES }, (_, i) => {
      const alto = PROFUNDIDAD - ((i + 1) * PROFUNDIDAD) / (ESCALONES + 1);
      return (
        <mesh key={i} position={[-LARGO / 2 + HUELLA * (i + 0.5), -PROFUNDIDAD + alto / 2, 0]} material={fondo} castShadow receiveShadow>
          <BoxUV args={[HUELLA, alto, ANCHO]} />
        </mesh>
      );
    })}
  </group>
);

export default Vaso;
