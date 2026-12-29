import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { CURVA, contornoCurva } from '../casa/plano';
import { crearCaja, crearPlaca, unir } from '../render3d/geometrias';
import { crearPBR } from '../render3d/materials';
import { pastoGeometria, pastoMaterial } from '../render3d/plantas';
import { arbustoGeometria, hojasMaterial } from '../render3d/vegetacion';

const tierraMaterial = crearPBR('brown_mud_dry', 1.6, { color: 0x8a7565 });
const losetaMaterial = crearPBR('concrete_pavement', 1.8, { color: new THREE.Color(1.25, 1.22, 1.2) });

type Punto = [number, number];

// Jardineras: frente al estudio, frente al comedor y alrededor de la sala curva
const macizos = unir([
  crearPlaca([[-6.5, 5.9], [-1.7, 5.9], [-1.7, 6.9], [-6.5, 6.9]], 0, 0.06),
  crearPlaca([[2.7, 4.5], [8.5, 4.5], [8.5, 5.4], [2.7, 5.4]], 0, 0.06),
  crearPlaca([...contornoCurva(0.5), ...contornoCurva(1.4).reverse()], 0, 0.06),
]);

// Andador de la salida trasera a la piscina
const andador = crearPlaca([[1.4, -5.1], [6.5, -5.1], [6.5, -4.5], [1.4, -4.5]], -0.02, 0.1);

// Camino de losetas que llega al acceso con una curva suave
const camino = unir([
  andador,
  crearCaja([3.2, 0.1, 0.45], [0.35, 0.05, 6.12]),
  ...Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return crearCaja([1.9, 0.06, 0.62], [0, 0, 0]).rotateY(-t * 0.35).translate(0.35 + t * t * 2.6, 0.02, 6.85 + i * 0.8);
  }),
]);

const azar = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

const enLinea = (x0: number, x1: number, z: number, n: number): Punto[] => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z]);
const enArco = (radio: number, n: number): Punto[] =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * (i + 0.5)) / n;
    return [CURVA.centro[0] + radio * Math.cos(a), CURVA.centro[1] + radio * Math.sin(a)];
  });

const ARBUSTOS: Punto[] = [...enLinea(-6.1, -2.1, 6.2, 7), ...enLinea(3.1, 8.2, 4.8, 9), ...enArco(3.3, 15)];
const PASTOS: Punto[] = [...enLinea(-6.2, -2, 6.65, 10), ...enLinea(2.95, 8.5, 5.2, 13), ...enArco(3.72, 24)];

interface MatasProps {
  puntos: Punto[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  y: number;
  escala: number;
}

/** Muchas plantas iguales, con tamaño, giro y tono distintos, en una sola llamada a la GPU. */
const Matas = ({ puntos, geometry, material, y, escala }: MatasProps) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matriz = new THREE.Matrix4();
    const color = new THREE.Color();
    puntos.forEach(([x, z], i) => {
      const s = escala * (0.8 + azar(i, 1) * 0.4);
      matriz.makeRotationY(azar(i, 2) * 6.28).scale(new THREE.Vector3(s, s, s)).setPosition(x + (azar(i, 3) - 0.5) * 0.15, y * s, z + (azar(i, 4) - 0.5) * 0.12);
      mesh.setMatrixAt(i, matriz);
      mesh.setColorAt(i, color.setScalar(0.8 + azar(i, 5) * 0.35));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [puntos, y, escala]);
  return <instancedMesh ref={ref} args={[geometry, material, puntos.length]} castShadow receiveShadow dispose={null} />;
};

export const Jardin = () => (
  <>
    <mesh geometry={macizos} material={tierraMaterial} receiveShadow />
    <mesh geometry={camino} material={losetaMaterial} castShadow receiveShadow />
    <Matas puntos={ARBUSTOS} geometry={arbustoGeometria} material={hojasMaterial} y={0.32} escala={0.85} />
    <Matas puntos={PASTOS} geometry={pastoGeometria} material={pastoMaterial} y={0.05} escala={0.75} />
  </>
);

export default Jardin;
