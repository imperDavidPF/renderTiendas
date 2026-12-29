import * as THREE from 'three';
import { crearPBR } from './materials';

type Azar = () => number;

// Generador pseudoaleatorio con semilla: el mismo árbol sale igual en cada render
const crearAzar = (semilla: number): Azar => {
  let a = semilla * 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Ramita con hojas sobre fondo transparente; cada "tarjeta" del follaje usa esta imagen
const crearTexturaHojas = () => {
  const n = 512;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = n;
  const c = lienzo.getContext('2d')!;
  const azar = crearAzar(7);

  c.strokeStyle = '#5b4a2c';
  c.lineCap = 'round';
  const tallo = (x0: number, y0: number, x1: number, y1: number, grosor: number) => {
    c.lineWidth = grosor;
    c.beginPath();
    c.moveTo(x0 * n, y0 * n);
    c.lineTo(x1 * n, y1 * n);
    c.stroke();
  };

  const hoja = (x: number, y: number, angulo: number, largo: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(angulo);
    const luz = 27 + azar() * 14;
    const relleno = c.createLinearGradient(0, 0, 0, -largo);
    relleno.addColorStop(0, `hsl(${84 + azar() * 16} 34% ${luz - 6}%)`);
    relleno.addColorStop(1, `hsl(${76 + azar() * 16} 38% ${luz + 5}%)`);
    c.fillStyle = relleno;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(largo * 0.42, -largo * 0.25, largo * 0.3, -largo * 0.75, 0, -largo);
    c.bezierCurveTo(-largo * 0.3, -largo * 0.75, -largo * 0.42, -largo * 0.25, 0, 0);
    c.fill();
    c.strokeStyle = 'rgba(200,212,150,0.35)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -largo * 0.9);
    c.stroke();
    c.restore();
  };
  // Tallo central y ramitas laterales, cada una con sus hojas alternadas
  const ramitas: [number, number, number, number][] = [
    [0.5, 1, 0.5, 0.14],
    [0.5, 0.85, 0.16, 0.62],
    [0.5, 0.78, 0.86, 0.5],
    [0.5, 0.58, 0.2, 0.28],
    [0.5, 0.5, 0.8, 0.2],
  ];
  for (const [x0, y0, x1, y1] of ramitas) {
    tallo(x0, y0, x1, y1, 4);
    const rumbo = Math.atan2(x1 - x0, y0 - y1);
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      const x = (x0 + (x1 - x0) * t) * n;
      const y = (y0 + (y1 - y0) * t) * n;
      hoja(x, y, rumbo + (i % 2 ? 1 : -1) * (0.7 + azar() * 0.5), n * (0.11 + azar() * 0.04));
    }
    hoja(x1 * n, y1 * n, rumbo, n * 0.13);
  }

  // Se rellena de verde lo transparente para que no aparezcan orillas negras a distancia
  const { data } = c.getImageData(0, 0, n, n);
  const pixeles = new Uint8Array(data);
  for (let i = 0; i < pixeles.length; i += 4) {
    if (pixeles[i + 3] < 128) pixeles.set([74, 90, 48], i);
  }
  const textura = new THREE.DataTexture(pixeles, n, n);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.generateMipmaps = true;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.magFilter = THREE.LinearFilter;
  textura.anisotropy = 4;
  textura.needsUpdate = true;
  return textura;
};

export const cortezaMaterial = crearPBR('bark_brown_02', 0.9);

export const hojasMaterial = new THREE.MeshStandardMaterial({
  map: crearTexturaHojas(),
  color: new THREE.Color(1.45, 1.45, 1.3), // Mayor que 1 para dar luz a la copa
  alphaTest: 0.4,
  side: THREE.DoubleSide,
  vertexColors: true,
  roughness: 0.75,
  envMapIntensity: 0.8,
});
// Las normales apuntan hacia afuera de la copa. Sin esto, Three las invierte en el
// reverso de cada hoja y el follaje se ve manchado.
hojasMaterial.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal = normalize( vNormal );\nnonPerturbedNormal = normal;',
  );
};

class Follaje {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private idx: number[] = [];

  agregar(p: THREE.Vector3, afuera: THREE.Vector3, tamano: number, luz: number, azar: Azar) {
    const giro = new THREE.Quaternion().setFromEuler(
      new THREE.Euler((azar() - 0.5) * 2.4, azar() * Math.PI * 2, (azar() - 0.5) * 2.4),
    );
    const base = this.pos.length / 3;
    const tono = luz * (0.85 + azar() * 0.3);
    const calido = 0.9 + azar() * 0.25;
    for (const [x, y] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) {
      const v = new THREE.Vector3(x * tamano, y * tamano, 0).applyQuaternion(giro);
      const n = v.clone().normalize().multiplyScalar(0.45).add(afuera).normalize();
      v.add(p);
      this.pos.push(v.x, v.y, v.z);
      this.nor.push(n.x, n.y, n.z);
      this.uv.push(x + 0.5, 1 - y);
      this.col.push(tono * calido, tono, tono * 0.8);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
}

export interface GeometriaArbol {
  madera: THREE.BufferGeometry;
  hojas: THREE.BufferGeometry;
  alto: number;
}

const generarArbol = (semilla: number): GeometriaArbol => {
  const azar = crearAzar(semilla);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const puntas: THREE.Vector3[] = [];

  const rama = (inicio: THREE.Vector3, direccion: THREE.Vector3, largo: number, radio: number, nivel: number) => {
    const lados = nivel === 0 ? 12 : nivel === 1 ? 7 : 4;
    const tramos = nivel === 0 ? 7 : 4;
    const base = pos.length / 3;
    const p = inicio.clone();
    const dir = direccion.clone().normalize();
    const eje: THREE.Vector3[] = [];

    for (let i = 0; i <= tramos; i++) {
      const t = i / tramos;
      const giro = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      // El tronco se ensancha en la base, como si tuviera raíces
      const r = radio * (1 - t * 0.55) * (nivel === 0 ? 1 + 0.7 * Math.exp(-t * 14) : 1);
      for (let j = 0; j <= lados; j++) {
        const a = (j / lados) * Math.PI * 2;
        const rugoso = nivel === 0 ? 1 + 0.09 * Math.sin(a * 3 + semilla + t * 4) : 1;
        const v = new THREE.Vector3(Math.cos(a) * r * rugoso, 0, Math.sin(a) * r * rugoso).applyQuaternion(giro).add(p);
        pos.push(v.x, v.y, v.z);
        uv.push((j / lados) * Math.max(0.3, Math.round(radio * 7) * 0.9), t * largo);
      }
      eje.push(p.clone());
      if (i < tramos) {
        const vaiven = nivel === 0 ? 0.1 : 0.3;
        dir.x += (azar() - 0.5) * vaiven;
        dir.z += (azar() - 0.5) * vaiven;
        dir.y += nivel === 0 ? 0 : 0.07; // Las ramas buscan la luz
        dir.normalize();
        p.addScaledVector(dir, largo / tramos);
      }
    }
    const f = lados + 1;
    for (let i = 0; i < tramos; i++) {
      for (let j = 0; j < lados; j++) {
        const a = base + i * f + j;
        idx.push(a, a + f, a + 1, a + 1, a + f, a + f + 1);
      }
    }

    if (nivel === 3) {
      puntas.push(...eje.slice(1));
      return;
    }
    if (nivel === 2) puntas.push(...eje.slice(2));

    const hijas = [7, 5, 4][nivel];
    const fase = azar() * Math.PI * 2;
    for (let i = 0; i < hijas; i++) {
      const t = nivel === 0 ? 0.5 + (i / (hijas - 1)) * 0.5 : 0.3 + ((i + azar() * 0.6) / hijas) * 0.7;
      const k = Math.min(tramos - 0.001, t * tramos);
      const punto = eje[Math.floor(k)].clone().lerp(eje[Math.floor(k) + 1], k % 1);
      const a = fase + i * 2.4 + azar() * 0.4; // Ángulo áureo: reparte las ramas
      const lado = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const apertura = nivel === 0 ? 1.25 - (t - 0.5) * 1.5 : 0.95;
      const hija = dir.clone().addScaledVector(lado, apertura + azar() * 0.25);
      rama(punto, hija, largo * [0.62, 0.55, 0.55][nivel] * (0.8 + azar() * 0.4), radio * [0.42, 0.5, 0.5][nivel], nivel + 1);
    }
  };
  rama(new THREE.Vector3(0, -0.05, 0), new THREE.Vector3((azar() - 0.5) * 0.12, 1, (azar() - 0.5) * 0.12), 2.7, 0.17, 0);

  const madera = new THREE.BufferGeometry();
  madera.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  madera.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  madera.setIndex(idx);
  madera.computeVertexNormals();

  const caja = new THREE.Box3().setFromPoints(puntas);
  const centro = caja.getCenter(new THREE.Vector3());
  const radios = caja.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const follaje = new Follaje();
  for (const punta of puntas) {
    for (let i = 0; i < 4; i++) {
      const p = punta.clone().add(new THREE.Vector3(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(0.36));
      const relativo = p.clone().sub(centro).divide(radios);
      // Más oscuro hacia dentro y hacia abajo de la copa
      const luz = THREE.MathUtils.clamp(0.4 + relativo.length() * 0.5 + relativo.y * 0.18, 0.35, 1.15);
      follaje.agregar(p, relativo.clone().setY(relativo.y + 0.35).normalize(), 0.3 + azar() * 0.16, luz, azar);
    }
  }
  return { madera, hojas: follaje.geometria(), alto: caja.max.y + 0.2 };
};

const arboles = new Map<number, GeometriaArbol>();

/** Geometría de un árbol; se genera una vez por variante y se comparte. */
export const obtenerArbol = (variante: number) => {
  let arbol = arboles.get(variante);
  if (!arbol) {
    arbol = generarArbol(variante + 1);
    arboles.set(variante, arbol);
  }
  return arbol;
};

const generarArbusto = () => {
  const azar = crearAzar(42);
  const follaje = new Follaje();
  for (let i = 0; i < 520; i++) {
    const y = 1 - azar() * 1.6;
    const a = azar() * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const afuera = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const hondo = 0.6 + azar() * 0.4;
    follaje.agregar(afuera.clone().multiplyScalar(0.34 * hondo), afuera, 0.12 + azar() * 0.05, 0.35 + hondo * 0.7, azar);
  }
  return follaje.geometria();
};

/** Arbusto redondo de ~0.4 m de radio, para jardineras. */
export const arbustoGeometria = generarArbusto();
