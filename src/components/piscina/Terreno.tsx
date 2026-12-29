import { useMemo } from 'react';
import * as THREE from 'three';
import { CENTRO } from './medidas';

const MITAD = 300;

/** Terreno plano con el hueco de la piscina recortado. */
export const Terreno = ({ material, y, hueco: [largo, ancho] }: { material: THREE.Material; y: number; hueco: [number, number] }) => {
  const geometria = useMemo(() => {
    const [cx, cz] = CENTRO;
    const forma = new THREE.Shape([
      new THREE.Vector2(-MITAD, -MITAD),
      new THREE.Vector2(MITAD, -MITAD),
      new THREE.Vector2(MITAD, MITAD),
      new THREE.Vector2(-MITAD, MITAD),
    ]);
    // Al acostar la forma, su eje Y pasa a ser -Z
    const [x0, x1, y0, y1] = [cx - largo / 2, cx + largo / 2, -cz - ancho / 2, -cz + ancho / 2];
    forma.holes.push(
      new THREE.Path([
        new THREE.Vector2(x0, y0),
        new THREE.Vector2(x0, y1),
        new THREE.Vector2(x1, y1),
        new THREE.Vector2(x1, y0),
      ]),
    );
    return new THREE.ShapeGeometry(forma);
  }, [largo, ancho]);

  return <mesh geometry={geometria} material={material} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow />;
};

export default Terreno;
