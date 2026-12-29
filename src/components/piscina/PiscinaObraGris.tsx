import * as THREE from 'three';
import { crearPBR } from '../render3d/materials';
import { ANCHO, CENTRO, LARGO, PROFUNDIDAD, VASO } from './medidas';
import { Marco, Vaso } from './Vaso';

const aplanadoMaterial = crearPBR('white_plaster_02', 2.2, { color: 0xd4d6da });
const firmeMaterial = crearPBR('concrete_floor_worn_001', 3, {
  color: new THREE.Color(1.9, 1.8, 1.65), // Mayor que 1 para aclarar la textura, que es muy oscura
});
const bordeMaterial = crearPBR('concrete_wall_008', 2.7, { color: 0xb9bdd0 });
const pvcMaterial = new THREE.MeshStandardMaterial({ color: 0xe9e7df, roughness: 0.4 });
const huecoMaterial = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 1 });

/** Tubo de PVC que asoma del muro, a la espera de su boquilla */
const Tubo = ({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) => (
  <group position={position} rotation={rotation}>
    <mesh material={pvcMaterial} castShadow>
      <cylinderGeometry args={[0.045, 0.045, 0.16, 16, 1, true]} />
    </mesh>
    <mesh material={huecoMaterial}>
      <cylinderGeometry args={[0.038, 0.038, 0.15, 16]} />
    </mesh>
  </group>
);

/** Etapa 2: vaso de concreto aplanado, con tubería y firme perimetral, sin agua. */
export const PiscinaObraGris = () => (
  <group position={[CENTRO[0], 0, CENTRO[1]]}>
    <Vaso muro={aplanadoMaterial} fondo={firmeMaterial} />
    <Marco interior={VASO} borde={1} alto={0.12} y={0.03} material={firmeMaterial} />
    <Marco interior={[LARGO, ANCHO]} borde={0.3} alto={0.12} y={0.08} material={bordeMaterial} />

    {[-1.2, 0.6, 2.2].map((x) => (
      <Tubo key={x} position={[x, -0.55, -ANCHO / 2 + 0.03]} rotation={[Math.PI / 2, 0, 0]} />
    ))}
    {/* Hueco del desnatador y coladera de fondo */}
    <mesh position={[LARGO / 2 - 0.005, -0.2, 0.5]} material={huecoMaterial}>
      <boxGeometry args={[0.02, 0.18, 0.3]} />
    </mesh>
    <Tubo position={[1.4, -PROFUNDIDAD, 0]} />
  </group>
);

export default PiscinaObraGris;
