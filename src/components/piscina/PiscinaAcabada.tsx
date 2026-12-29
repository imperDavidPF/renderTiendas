import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { crearPBR } from '../render3d/materials';
import { aguaMaterial, mosaicoMaterial, tiempo } from './materialesAgua';
import { ANCHO, CENTRO, LARGO, NIVEL_AGUA, PROFUNDIDAD, VASO } from './medidas';
import { Marco, Vaso } from './Vaso';

const andadorMaterial = crearPBR('concrete_pavement', 1.8);
const bordeMaterial = crearPBR('marble_01', 1.6, { color: 0xf2f4ff });
const aceroMaterial = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.15, metalness: 1 });
const boquillaMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
const luzMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcdf6ff, emissiveIntensity: 0.9 });

const Escalera = ({ position }: { position: [number, number, number] }) => {
  // Pasamanos: sale del andador, hace la curva y baja pegado al muro
  const pasamanos = useMemo(() => {
    const curva = new THREE.CatmullRomCurve3(
      [[0, 0.05, 0.55], [0, 0.6, 0.5], [0, 0.82, 0.28], [0, 0.66, 0.02], [0, 0.2, -0.1], [0, -1.05, -0.1]].map(
        ([x, y, z]) => new THREE.Vector3(x, y, z),
      ),
    );
    return new THREE.TubeGeometry(curva, 48, 0.022, 10);
  }, []);
  return (
    <group position={position}>
      {[-0.25, 0.25].map((x) => (
        <mesh key={x} geometry={pasamanos} position={[x, 0, 0]} material={aceroMaterial} castShadow />
      ))}
      {[-0.3, -0.6, -0.9].map((y) => (
        <mesh key={y} position={[0, y, -0.1]} material={aceroMaterial} castShadow>
          <boxGeometry args={[0.5, 0.03, 0.09]} />
        </mesh>
      ))}
    </group>
  );
};

/** Etapa 3: mosaico, borde de piedra, accesorios y agua en movimiento. */
export const PiscinaAcabada = () => {
  useFrame((_, delta) => {
    tiempo.value += Math.min(delta, 0.1);
  });

  return (
    <group position={[CENTRO[0], 0, CENTRO[1]]}>
      <Vaso muro={mosaicoMaterial} fondo={mosaicoMaterial} />
      <Marco interior={VASO} borde={1.1} alto={0.12} y={0.04} material={andadorMaterial} />
      <Marco interior={[LARGO - 0.06, ANCHO - 0.06]} borde={0.36} alto={0.08} y={0.09} material={bordeMaterial} />

      <mesh position={[0, NIVEL_AGUA, 0]} rotation={[-Math.PI / 2, 0, 0]} material={aguaMaterial} receiveShadow>
        <planeGeometry args={[LARGO, ANCHO]} />
      </mesh>

      <Escalera position={[2.2, 0, ANCHO / 2]} />
      {[-1.2, 0.6, 2.2].map((x) => (
        <mesh key={x} position={[x, -0.55, -ANCHO / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]} material={boquillaMaterial}>
          <cylinderGeometry args={[0.05, 0.06, 0.03, 20]} />
        </mesh>
      ))}
      {[-0.3, 1.4].map((x) => (
        <mesh key={x} position={[x, -0.8, -ANCHO / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]} material={luzMaterial}>
          <cylinderGeometry args={[0.12, 0.13, 0.03, 28]} />
        </mesh>
      ))}
      <mesh position={[1.4, -PROFUNDIDAD + 0.01, 0]} material={boquillaMaterial}>
        <cylinderGeometry args={[0.12, 0.13, 0.02, 24]} />
      </mesh>
    </group>
  );
};

export default PiscinaAcabada;
