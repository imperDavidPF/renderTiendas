import * as THREE from 'three';

/** Pasto ornamental: hojas largas que nacen juntas y se doblan hacia afuera. */
const generarPasto = () => {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const TRAMOS = 4;
  const azar = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  for (let i = 0; i < 110; i++) {
    const a = azar(i, 1) * Math.PI * 2;
    const largo = 0.55 + azar(i, 2) * 0.4;
    const caida = 0.15 + azar(i, 3) * 0.4;
    const ancho = 0.007 + azar(i, 4) * 0.006;
    const base = pos.length / 3;
    for (let t = 0; t <= TRAMOS; t++) {
      const f = t / TRAMOS;
      const r = 0.05 * azar(i, 5) + caida * f * f;
      const y = largo * f * (1 - 0.35 * f * caida);
      const w = ancho * (1 - f * 0.9);
      for (const lado of [-1, 1]) {
        pos.push(Math.cos(a) * r - Math.sin(a) * w * lado, y, Math.sin(a) * r + Math.cos(a) * w * lado);
        const luz = 0.35 + f * 0.75;
        col.push(0.27 * luz, 0.36 * luz, 0.11 * luz);
      }
      if (t < TRAMOS) {
        const k = base + t * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Todas miran arriba: así la mata recibe la luz pareja
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx);
  return g;
};

export const pastoGeometria = generarPasto();
export const pastoMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 });
pastoMaterial.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal = normalize( vNormal );\nnonPerturbedNormal = normal;',
  );
};
pastoMaterial.customProgramCacheKey = () => 'pasto';
