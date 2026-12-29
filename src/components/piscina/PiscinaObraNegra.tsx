import { useMemo } from 'react';
import * as THREE from 'three';
import { BoxUV } from '../render3d/BoxUV';
import { crearPBR } from '../render3d/materials';
import type { Pieza } from '../obraNegra/hiladas';
import { Piezas, Wall } from '../obraNegra/Muro';
import { blockMaterial, floorMaterial } from '../obraNegra/materiales';
import { ANCHO, ANCHO_EXT, CENTRO, EXCAVACION, LARGO_EXT, MURO } from './medidas';

const FONDO = -1.55; // Cara superior de la plantilla de concreto

const tierraMaterial = crearPBR('brown_mud_dry', 2, { color: 0xd8c4b2, side: THREE.DoubleSide });
const varillaMaterial = new THREE.MeshStandardMaterial({ color: 0x7d4a2e, roughness: 0.75, metalness: 0.45 });

const irregular = (x: number, y: number) =>
  Math.sin(x * 3.1 + y * 5.3) * 0.5 + Math.sin(x * 7.7 - y * 3.9) * 0.3 + Math.sin(x * 13.3 + y * 11.1) * 0.2;

// Paredes de tierra de la excavación, inclinadas e irregulares
const crearTalud = () => {
  const [largo, ancho] = EXCAVACION;
  const alto = -FONDO + 0.2;
  const porLado = 24;
  const filas = 6;
  const esquinas = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const columnas = porLado * 4;

  for (let i = 0; i <= columnas; i++) {
    const lado = Math.min(3, Math.floor(i / porLado));
    const t = i / porLado - lado;
    const ex = THREE.MathUtils.lerp(esquinas[lado][0], esquinas[lado + 1][0], t);
    const ez = THREE.MathUtils.lerp(esquinas[lado][1], esquinas[lado + 1][1], t);
    const recorrido = (i / columnas) * 2 * (largo + ancho);
    for (let j = 0; j <= filas; j++) {
      const v = j / filas;
      // La orilla superior coincide con el hueco del terreno
      const adentro = v * 0.3 + (j > 0 ? irregular((i % columnas) * 0.35, j) * 0.06 : 0);
      pos.push(ex * (largo / 2 - adentro), -0.02 - v * alto, ez * (ancho / 2 - adentro));
      uv.push(recorrido, v * alto);
      if (i < columnas && j < filas) {
        const a = i * (filas + 1) + j;
        idx.push(a, a + 1, a + filas + 1, a + 1, a + filas + 2, a + filas + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// Montón de la tierra excavada
const crearMonton = () => {
  const g = new THREE.CircleGeometry(1, 48);
  const anillos = new THREE.RingGeometry(0.001, 1, 48, 14);
  g.dispose();
  const p = anillos.attributes.position;
  const uv = anillos.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const r = Math.min(1, Math.hypot(x, y));
    const alto = Math.pow(1 - r, 1.15) * 1.15 + irregular(x * 2.4, y * 2.4) * 0.12 * (1 - r);
    p.setXYZ(i, x * 1.5, alto, -y * 1.9);
    uv.setXY(i, x * 1.5, y * 1.9);
  }
  anillos.computeVertexNormals();
  return anillos;
};

const crearVarillas = () => {
  const piezas: Pieza[] = [];
  const g = 0.018;
  // Verticales que sobresalen de los muros
  for (let x = -LARGO_EXT / 2 + 0.1; x <= LARGO_EXT / 2; x += 0.62) {
    for (const lado of [-1, 1]) piezas.push({ position: [x, FONDO + 0.9, (lado * (ANCHO + MURO)) / 2], size: [g, 1.8, g] });
  }
  for (let z = -ANCHO / 2 + 0.4; z < ANCHO / 2; z += 0.6) {
    for (const lado of [-1, 1]) piezas.push({ position: [lado * (LARGO_EXT / 2 - MURO / 2), FONDO + 0.9, z], size: [g, 1.8, g] });
  }
  // Parrilla del fondo
  for (let x = -2.9; x <= 2.9; x += 0.29) piezas.push({ position: [x, FONDO + 0.05, 0], size: [g, g, ANCHO - 0.1] });
  for (let z = -1.5; z <= 1.5; z += 0.3) piezas.push({ position: [0, FONDO + 0.07, z], size: [5.9, g, g] });
  return piezas;
};

// Blocks apilados, listos para seguir pegando
const crearEstiba = () => {
  const piezas: Pieza[] = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 3; x++) {
      for (let z = 0; z < 4; z++) {
        if (y === 3 && (x === 2 || z > 1)) continue;
        piezas.push({ position: [x * 0.42 + irregular(x + z, y) * 0.015, 0.1 + y * 0.2, z * 0.215], size: [0.4, 0.195, 0.2] });
      }
    }
  }
  return piezas;
};

/** Etapa 1: excavación, plantilla armada y muros de block a medio levantar. */
export const PiscinaObraNegra = () => {
  const { talud, monton, varillas, estiba } = useMemo(
    () => ({ talud: crearTalud(), monton: crearMonton(), varillas: crearVarillas(), estiba: crearEstiba() }),
    [],
  );
  const eje = (ANCHO + MURO) / 2;

  return (
    <group position={[CENTRO[0], 0, CENTRO[1]]}>
      <mesh geometry={talud} material={tierraMaterial} receiveShadow />
      <mesh position={[0, FONDO - 0.2, 0]} material={tierraMaterial} receiveShadow>
        <BoxUV args={[EXCAVACION[0], 0.1, EXCAVACION[1]]} />
      </mesh>
      <mesh position={[0, FONDO - 0.08, 0]} material={floorMaterial} receiveShadow>
        <BoxUV args={[LARGO_EXT + 0.2, 0.16, ANCHO_EXT + 0.2]} />
      </mesh>

      <Wall position={[0, FONDO + 0.7, -eje]} size={[LARGO_EXT, 1.4, MURO]} />
      <Wall position={[0, FONDO + 0.4, eje]} size={[LARGO_EXT, 0.8, MURO]} />
      <Wall position={[-LARGO_EXT / 2 + MURO / 2, FONDO + 0.6, 0]} size={[ANCHO, 1.2, MURO]} rotation={[0, Math.PI / 2, 0]} />
      <Wall position={[LARGO_EXT / 2 - MURO / 2, FONDO + 0.5, 0]} size={[ANCHO, 1, MURO]} rotation={[0, Math.PI / 2, 0]} />
      <Piezas piezas={varillas} material={varillaMaterial} />

      <mesh geometry={monton} material={tierraMaterial} position={[EXCAVACION[0] / 2 + 1.9, -0.05, -0.4]} castShadow receiveShadow />
      <group position={[-EXCAVACION[0] / 2 - 1.6, -0.02, -0.2]} rotation={[0, 0.12, 0]}>
        <Piezas piezas={estiba} material={blockMaterial} variarTono />
      </group>
    </group>
  );
};

export default PiscinaObraNegra;
