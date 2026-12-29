import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Arbol } from '../render3d/Arbol';
import { esTactil } from '../render3d/device';
import { cortezaMaterial, hojasMaterial, obtenerArbol } from '../render3d/vegetacion';

const azar = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

const VARIANTES = 3;
const LEJANOS = esTactil ? 24 : 66;

// Arbolada alrededor del terreno: le da escala a la casa y cubre la línea del horizonte.
// Empieza más allá del alejamiento máximo de la cámara y no proyecta sombras.
const Lejanos = ({ variante }: { variante: number }) => {
  const madera = useRef<THREE.InstancedMesh>(null);
  const hojas = useRef<THREE.InstancedMesh>(null);
  const arbol = obtenerArbol(variante);
  const matrices = useMemo(() => {
    const lista: THREE.Matrix4[] = [];
    for (let i = variante; i < LEJANOS; i += VARIANTES) {
      const a = ((i + azar(i, 1) * 0.9) / LEJANOS) * Math.PI * 2;
      const r = 58 + azar(i, 2) * 45;
      const s = (7 + azar(i, 3) * 5) / arbol.alto;
      lista.push(new THREE.Matrix4().makeRotationY(azar(i, 4) * 6.28).scale(new THREE.Vector3(s * 1.25, s, s * 1.25)).setPosition(Math.cos(a) * r, -0.1, Math.sin(a) * r));
    }
    return lista;
  }, [variante, arbol.alto]);

  useLayoutEffect(() => {
    for (const mesh of [madera.current, hojas.current]) {
      if (!mesh) continue;
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [matrices]);

  return (
    <>
      <instancedMesh ref={madera} args={[arbol.madera, cortezaMaterial, matrices.length]} dispose={null} />
      <instancedMesh ref={hojas} args={[arbol.hojas, hojasMaterial, matrices.length]} dispose={null} />
    </>
  );
};

/** Los mismos árboles en las tres etapas; `crecimiento` los hace más altos conforme avanza la obra. */
export const Arboles = ({ crecimiento = 1 }: { crecimiento?: number }) => (
  <>
    <Arbol position={[-10.5, 0, 3.6]} height={5.6 * crecimiento} variante={0} />
    <Arbol position={[-9.5, 0, -3.4]} height={6.4 * crecimiento} variante={1} />
    <Arbol position={[14, 0, -12.5]} height={6 * crecimiento} variante={2} />
    <Arbol position={[-4.5, 0, -9]} height={5.4 * crecimiento} variante={1} />
    {Array.from({ length: VARIANTES }, (_, i) => <Lejanos key={i} variante={i} />)}
  </>
);

export default Arboles;
