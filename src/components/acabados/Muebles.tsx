import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { NIVELES, TECHO_TORRE } from '../casa/plano';
import { crearBarra, unir } from '../render3d/geometrias';
import { crearPBR } from '../render3d/materials';

// Mobiliario sencillo: da escala y evita que por los ventanales se vea una casa vacía

const telaMaterial = crearPBR('white_plaster_02', 0.6, { color: 0xb9b2a6 }, true);
const telaClaraMaterial = crearPBR('white_plaster_02', 0.6, { color: 0xf1ede4 }, true);
const maderaMaterial = crearPBR('oak_veneer_01', 1.2, { color: new THREE.Color(1.3, 1.32, 1.1) });
const negroMaterial = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.4, metalness: 0.6 });
const luzMaterial = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 1.6 });

const bloque = (w: number, h: number, d: number, x: number, y: number, z: number, radio = 0.04): THREE.BufferGeometry =>
  new RoundedBoxGeometry(w, h, d, 3, Math.min(radio, h / 2.1, w / 2.1, d / 2.1)).translate(x, y, z);
const disco = (radio: number, alto: number, x: number, y: number, z: number) =>
  new THREE.CylinderGeometry(radio, radio, alto, 40).toNonIndexed().translate(x, y, z);

const [PB, PA] = NIVELES;
const tela: THREE.BufferGeometry[] = [];
const telaClara: THREE.BufferGeometry[] = [];
const madera: THREE.BufferGeometry[] = [];
const negro: THREE.BufferGeometry[] = [];
const luz: THREE.BufferGeometry[] = [];

/** Sofá con el respaldo hacia -x */
const sofa = (x: number, y: number, z: number, largo: number) => {
  tela.push(
    bloque(0.95, 0.28, largo, x, y + 0.26, z),
    bloque(0.24, 0.55, largo, x - 0.4, y + 0.52, z, 0.08),
    ...[-1, 1].map((l) => bloque(0.95, 0.42, 0.2, x, y + 0.36, z + l * (largo / 2 - 0.1), 0.08)),
  );
  telaClara.push(...[-1, 1].map((l) => bloque(0.62, 0.16, largo / 2 - 0.24, x + 0.1, y + 0.46, z + l * (largo / 4 - 0.1), 0.06)));
};

const mesaRedonda = (x: number, y: number, z: number, radio: number, alto: number) => {
  madera.push(disco(radio, 0.05, x, y + alto, z));
  negro.push(disco(0.04, alto, x, y + alto / 2, z), disco(radio * 0.5, 0.03, x, y + 0.025, z));
};

// Sala curva
sofa(7.2, PB, 1.5, 2.4);
telaClara.push(disco(1.7, 0.02, 8.6, PB + 0.01, 1.5));
mesaRedonda(8.7, PB, 1.5, 0.5, 0.38);
tela.push(bloque(0.75, 0.4, 0.75, 9.7, PB + 0.22, 0.4, 0.1), bloque(0.75, 0.4, 0.75, 9.7, PB + 0.22, 2.6, 0.1));

// Comedor
madera.push(bloque(0.95, 0.06, 2.1, 2.95, PB + 0.74, 1, 0.02));
for (const dz of [-0.85, 0.85]) negro.push(bloque(0.7, 0.72, 0.06, 2.95, PB + 0.36, 1 + dz, 0.01));
for (const lado of [-1, 1]) {
  for (const dz of [-0.62, 0, 0.62]) {
    const x = 2.95 + lado * 0.68;
    telaClara.push(bloque(0.44, 0.07, 0.44, x, PB + 0.46, 1 + dz), bloque(0.05, 0.42, 0.42, x + lado * 0.2, PB + 0.72, 1 + dz, 0.02));
    for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      negro.push(crearBarra([x + px * 0.18, PB, 1 + dz + pz * 0.18], [x + px * 0.18, PB + 0.44, 1 + dz + pz * 0.18], 0.025));
    }
  }
}

// Estudio
madera.push(bloque(1.9, 0.05, 0.8, -3.7, PB + 0.74, 1.6, 0.02), bloque(0.36, 2.2, 2.6, -5.6, PB + 1.1, -2.4, 0.02));
for (const dx of [-0.85, 0.85]) negro.push(bloque(0.05, 0.72, 0.7, -3.7 + dx, PB + 0.36, 1.6, 0.01));
tela.push(bloque(0.52, 0.1, 0.5, -3.7, PB + 0.47, 0.85), bloque(0.5, 0.6, 0.08, -3.7, PB + 0.85, 0.6));
negro.push(disco(0.04, 0.42, -3.7, PB + 0.21, 0.85), disco(0.27, 0.03, -3.7, PB + 0.02, 0.85));

// Recámara en voladizo
const CAMA = -3.95;
madera.push(bloque(2.1, 0.24, 2.1, CAMA, PA + 0.16, 0.9), bloque(2.9, 1.1, 0.08, CAMA, PA + 0.55, -0.2, 0.02));
telaClara.push(bloque(1.95, 0.26, 2, CAMA, PA + 0.4, 0.95, 0.1), ...[-0.5, 0.5].map((dx) => bloque(0.75, 0.16, 0.45, CAMA + dx, PA + 0.6, 0.2, 0.07)));
tela.push(bloque(2, 0.06, 0.8, CAMA, PA + 0.53, 1.5, 0.03));
for (const dx of [-1.25, 1.25]) {
  madera.push(bloque(0.38, 0.42, 0.42, CAMA + dx, PA + 0.22, 0.06, 0.02));
  luz.push(disco(0.11, 0.2, CAMA + dx, PA + 0.62, 0.06));
}

// Lámpara del vestíbulo, colgada de la linternilla
for (const [x, z, y] of [[-0.35, 1.1, 5.1], [0.1, 1.7, 4.4], [0.55, 1, 5.7], [0.2, 0.7, 6.3], [-0.1, 1.9, 6]]) {
  negro.push(crearBarra([x, y, z], [x, TECHO_TORRE, z], 0.012));
  luz.push(new THREE.SphereGeometry(0.15, 24, 16).toNonIndexed().translate(x, y, z));
}

// Terraza curva
sofa(7.4, PA, 1.9, 1.9);
mesaRedonda(8.45, PA, 1.9, 0.42, 0.36);
for (const z of [0.1, 3.4]) telaClara.push(bloque(0.7, 0.38, 0.7, 9.4, PA + 0.2, z, 0.1));

const conjuntos = [
  { geometria: unir(tela), material: telaMaterial },
  { geometria: unir(telaClara), material: telaClaraMaterial },
  { geometria: unir(madera), material: maderaMaterial },
  { geometria: unir(negro), material: negroMaterial },
  { geometria: unir(luz), material: luzMaterial },
];

export const Muebles = () => (
  <>
    {conjuntos.map(({ geometria, material }, i) => (
      <mesh key={i} geometry={geometria} material={material} castShadow receiveShadow />
    ))}
  </>
);

export default Muebles;
