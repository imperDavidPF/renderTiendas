import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { crearHiladas, type Pieza } from './hiladas';
import { blockMaterial, jointMaterial } from './materiales';

// Dibuja muchas cajas del mismo material en una sola llamada a la GPU
export const Piezas = ({ piezas, material, variarTono = false }: { piezas: Pieza[]; material: THREE.Material; variarTono?: boolean }) => {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matriz = new THREE.Matrix4();
    const color = new THREE.Color();
    const escala = new THREE.Vector3();
    piezas.forEach(({ position, size, giro = 0 }, i) => {
      matriz.makeRotationY(giro).scale(escala.set(...size)).setPosition(...position);
      mesh.setMatrixAt(i, matriz);
      if (variarTono) {
        // Variación pseudoaleatoria pero estable entre renders
        const azar = Math.abs(Math.sin(i * 12.9898 + position[0] * 78.233) * 43758.5453) % 1;
        mesh.setColorAt(i, color.setScalar(0.72 + azar * 0.28));
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [piezas, variarTono]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, piezas.length]} material={material} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
};

interface WallProps {
  position: [number, number, number];
  size: [number, number, number]; // [largo, alto, grosor], antes de rotar
  rotation?: [number, number, number];
}

/** Muro de block sin vanos */
export const Wall = ({ position, size: [largo, alto, grosor], rotation = [0, 0, 0] }: WallProps) => {
  const { blocks, juntas } = useMemo(() => crearHiladas(largo, alto, grosor), [largo, alto, grosor]);

  return (
    <group position={position} rotation={rotation}>
      <group position={[0, -alto / 2, 0]}>
        <Piezas piezas={blocks} material={blockMaterial} variarTono />
        <Piezas piezas={juntas} material={jointMaterial} />
      </group>
    </group>
  );
};
