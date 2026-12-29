import { useMemo } from 'react';
import * as THREE from 'three';
import { crearBarra, crearCaja, unir } from '../render3d/geometrias';
import { crearPBR } from '../render3d/materials';
import { ALTO_LOSA, NIVELES } from './plano';

// Lo que hay en una casa mientras se construye: andamios, puntales, cimbra y materiales

const cimbraMaterial = crearPBR('oak_veneer_01', 1.8, { color: new THREE.Color(1.7, 1.75, 1.5) });
const tuboMaterial = new THREE.MeshStandardMaterial({ color: 0xb8642c, roughness: 0.55, metalness: 0.5 });
const arenaMaterial = crearPBR('brown_mud_dry', 2.4, { color: new THREE.Color(1.5, 1.4, 1.25) });
const gravaMaterial = crearPBR('brown_mud_dry', 1.1, { color: 0xb4bac6 });
const sacoMaterial = crearPBR('white_plaster_02', 1.2, { color: 0xc8b796 }, true);

const LARGO = 2;
const FONDO = 0.9;
const ALTO_CUERPO = 1.9;

const crearAndamio = (tramos: number, cuerpos: number) => {
  const tubos: THREE.BufferGeometry[] = [];
  const tablones: THREE.BufferGeometry[] = [];
  const alto = cuerpos * ALTO_CUERPO;
  for (let i = 0; i <= tramos; i++) {
    const x = i * LARGO;
    for (const z of [0, FONDO]) tubos.push(crearBarra([x, 0, z], [x, alto + 0.9, z], 0.045));
    for (let c = 0; c <= cuerpos; c++) {
      const y = c * ALTO_CUERPO + 0.15;
      tubos.push(crearBarra([x, y, 0], [x, y, FONDO], 0.035));
      if (c < cuerpos) tubos.push(crearBarra([x, y + 0.9, 0], [x, y + 0.9, FONDO], 0.035));
    }
  }
  for (let i = 0; i < tramos; i++) {
    const [x0, x1] = [i * LARGO, (i + 1) * LARGO];
    for (let c = 0; c < cuerpos; c++) {
      const [y0, y1] = [c * ALTO_CUERPO + 0.2, (c + 1) * ALTO_CUERPO - 0.1];
      tubos.push(crearBarra([x0, y0, 0], [x1, y1, 0], 0.025), crearBarra([x1, y0, 0], [x0, y1, 0], 0.025));
      // Dos tablones por plataforma, un poco chuecos
      for (const lado of [0, 1]) {
        tablones.push(crearCaja([LARGO + 0.3, 0.045, 0.3], [0, 0, 0]).rotateY((lado - 0.5) * 0.02)
          .translate((x0 + x1) / 2, (c + 1) * ALTO_CUERPO + 0.2 + i * 0.05, 0.25 + lado * 0.36));
      }
    }
    tubos.push(crearBarra([x0, alto + 0.85, FONDO], [x1, alto + 0.85, FONDO], 0.035));
  }
  return { tubos: unir(tubos), tablones: unir(tablones) };
};

interface AndamioProps {
  position: [number, number, number];
  giro?: number;
  tramos?: number;
  cuerpos?: number;
}

/** Andamio tubular con tablones. Nace en `position` y avanza hacia +x. */
export const Andamio = ({ position, giro = 0, tramos = 2, cuerpos = 2 }: AndamioProps) => {
  const { tubos, tablones } = useMemo(() => crearAndamio(tramos, cuerpos), [tramos, cuerpos]);
  return (
    <group position={position} rotation={[0, giro, 0]}>
      <mesh geometry={tubos} material={tuboMaterial} castShadow />
      <mesh geometry={tablones} material={cimbraMaterial} castShadow receiveShadow />
    </group>
  );
};

// Cimbra y puntales bajo las losas en voladizo recién coladas
const crearCimbra = () => {
  const piezas: THREE.BufferGeometry[] = [];
  const techo = NIVELES[1] - ALTO_LOSA;
  const zona = (x0: number, x1: number, z0: number, z1: number, puntales: number) => {
    const ancho = x1 - x0;
    const tablas = Math.floor((z1 - z0) / 0.25);
    for (let i = 0; i < tablas; i++) piezas.push(crearCaja([ancho, 0.03, 0.235], [(x0 + x1) / 2, techo - 0.02, z0 + (i + 0.5) * 0.25]));
    for (const z of [z0 + 0.3, z1 - 0.3]) {
      piezas.push(crearCaja([ancho + 0.2, 0.12, 0.08], [(x0 + x1) / 2, techo - 0.095, z]));
      for (let i = 0; i < puntales; i++) {
        const x = x0 + 0.2 + (i * (ancho - 0.4)) / (puntales - 1);
        const chueco = Math.sin(i * 7.3 + z) * 0.05;
        piezas.push(crearBarra([x + chueco, 0.2, z - chueco], [x, techo - 0.15, z], 0.085));
        piezas.push(crearCaja([0.3, 0.04, 0.2], [x + chueco, 0.22, z - chueco]));
      }
    }
  };
  zona(-5.9, -1.5, 4.05, 5.7, 5);
  zona(-1.25, 1.5, 3.1, 4.8, 3);
  return unir(piezas);
};
const cimbra = crearCimbra();

export const Cimbra = () => <mesh geometry={cimbra} material={cimbraMaterial} castShadow receiveShadow />;

const crearMonton = (radio: number, alto: number) => {
  const g = new THREE.RingGeometry(0.001, 1, 40, 12);
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y] = [position.getX(i), position.getY(i)];
    const r = Math.min(1, Math.hypot(x, y));
    const bulto = Math.sin(x * 6 + y * 4) * 0.5 + Math.sin(x * 11 - y * 9) * 0.3;
    position.setXYZ(i, x * radio, (Math.pow(1 - r, 1.2) + bulto * 0.07 * (1 - r)) * alto, -y * radio * 0.85);
    uv.setXY(i, x * radio, y * radio);
  }
  g.computeVertexNormals();
  return g;
};
const arena = crearMonton(1.5, 0.95);
const grava = crearMonton(1.2, 0.7);

// Costales de cemento apilados sobre una tarima
const crearSacos = () => {
  const piezas: THREE.BufferGeometry[] = [];
  for (let y = 0; y < 4; y++) {
    for (let i = 0; i < 6; i++) {
      if (y === 3 && i > 3) continue;
      const saco = new THREE.SphereGeometry(1, 14, 8);
      const p = saco.attributes.position;
      // Esfera aplastada hacia una caja: se ve como costal lleno
      const aplastar = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.45);
      for (let k = 0; k < p.count; k++) p.setXYZ(k, aplastar(p.getX(k)) * 0.33, aplastar(p.getY(k)) * 0.075, aplastar(p.getZ(k)) * 0.21);
      saco.computeVertexNormals();
      piezas.push(saco.rotateY(Math.sin(y * 3 + i) * 0.06).translate(((i % 2) - 0.5) * 0.68, 0.2 + y * 0.145, (Math.floor(i / 2) - 1) * 0.43));
    }
  }
  return unir(piezas);
};
const sacos = crearSacos();
const tarima = unir([
  ...[-0.55, 0, 0.55].map((x) => crearCaja([0.1, 0.09, 1.3], [x, 0.05, 0])),
  ...[-0.55, -0.28, 0, 0.28, 0.55].map((z) => crearCaja([1.4, 0.025, 0.13], [0, 0.11, z])),
]);

/** Arena, grava y cemento junto a la obra. */
export const Materiales = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh geometry={arena} material={arenaMaterial} castShadow receiveShadow />
    <mesh geometry={grava} material={gravaMaterial} position={[2.7, 0, 0.5]} castShadow receiveShadow />
    <group position={[-2.3, 0, 0.4]} rotation={[0, 0.3, 0]}>
      <mesh geometry={sacos} material={sacoMaterial} castShadow receiveShadow />
      <mesh geometry={tarima} material={cimbraMaterial} castShadow receiveShadow />
    </group>
  </group>
);
