import * as THREE from 'three';
import { crearHiladas, type Pieza } from '../obraNegra/hiladas';
import { crearCaja, crearPlaca, unir } from '../render3d/geometrias';
import {
  ALTO_LOSA, AZOTEA, ESCALERA, GROSOR, HUECO_ESCALERA, HUECO_VESTIBULO, LOSA_AZOTEA, LOSA_ENTREPISO, LOSA_TORRE, NIVELES,
  PISO_PB, TECHO_TORRE, VOLADO_TORRE, ubicar, type Castillo, type Eje, type Muro,
} from './plano';

type Vec3 = [number, number, number];

/** Lleva una pieza de las coordenadas del muro (x a lo largo, y desde el desplante) a las de la casa, curvándola si hace falta. */
export const colocarEnMuro = (pieza: THREE.BufferGeometry, eje: Eje) => {
  const { position, normal } = pieza.attributes;
  const n = new THREE.Vector3();
  const arriba = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < position.count; i++) {
    const p = ubicar(eje, position.getX(i), position.getZ(i));
    position.setXYZ(i, p.x, position.getY(i) + eje.base, p.z);
    n.fromBufferAttribute(normal, i).applyAxisAngle(arriba, p.giro);
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  return pieza;
};

/** Caja en coordenadas del muro, con los tramos necesarios para seguir su curva. */
export const cajaEnMuro = (size: Vec3, pos: Vec3, eje: Eje) =>
  colocarEnMuro(crearCaja(size, pos, eje.radio ? Math.max(1, Math.ceil(size[0] / 0.12)) : 1), eje);

// Los muros curvos se arman por paños: antepechos, cerramientos y machones
const crearMuroCurvo = (muro: Muro) => {
  const { largo, alto, vanos } = muro;
  const panos: THREE.BufferGeometry[] = [];
  const pano = (x0: number, x1: number, y0: number, y1: number) => {
    if (x1 - x0 < 0.001 || y1 - y0 < 0.001) return;
    const caja = crearCaja([x1 - x0, y1 - y0, GROSOR], [(x0 + x1) / 2, (y0 + y1) / 2, 0], Math.ceil((x1 - x0) / 0.12));
    // Textura continua de un paño a otro
    const { uv, position } = caja.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) + position.getZ(i), position.getY(i));
    panos.push(colocarEnMuro(caja, muro));
  };
  let x = -largo / 2;
  for (const v of [...vanos].sort((a, b) => a.x - b.x)) {
    const [x0, x1] = [v.x - v.ancho / 2, v.x + v.ancho / 2];
    pano(x, x0, 0, alto);
    pano(x0, x1, 0, v.abajo);
    pano(x0, x1, v.abajo + v.alto, alto);
    x = x1;
  }
  pano(x, largo / 2, 0, alto);
  return unir(panos);
};

const crearMuro = (muro: Muro, i: number): THREE.BufferGeometry => {
  if (muro.radio) return crearMuroCurvo(muro);
  const medio = muro.largo / 2;
  const forma = new THREE.Shape();
  forma.moveTo(-medio, 0);
  // Las puertas son muescas en la orilla de abajo; las ventanas, agujeros
  for (const v of muro.vanos.filter((v) => v.abajo === 0).sort((a, b) => a.x - b.x)) {
    forma.lineTo(v.x - v.ancho / 2, 0);
    forma.lineTo(v.x - v.ancho / 2, v.alto);
    forma.lineTo(v.x + v.ancho / 2, v.alto);
    forma.lineTo(v.x + v.ancho / 2, 0);
  }
  forma.lineTo(medio, 0);
  forma.lineTo(medio, muro.alto);
  forma.lineTo(-medio, muro.alto);
  for (const v of muro.vanos.filter((v) => v.abajo > 0)) {
    const [x0, x1, y0, y1] = [v.x - v.ancho / 2, v.x + v.ancho / 2, v.abajo, v.abajo + v.alto];
    forma.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))));
  }
  const g = new THREE.ExtrudeGeometry(forma, { depth: GROSOR, bevelEnabled: false }).translate(0, 0, -GROSOR / 2);
  // Cada muro usa otra zona de la textura, para que no se repitan las mismas manchas
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) + i * 3.71, uv.getY(k) + i * 1.93);
  return colocarEnMuro(g, muro);
};

/** Muros lisos (aplanados o pintados) en una sola geometría. */
export const crearMuros = (muros: Muro[]) => unir(muros.map(crearMuro));

/** Muros de block a la vista: las piezas de todos, juntas, para dibujarlas en una sola llamada a la GPU. */
export const crearMamposteria = (muros: Muro[]) => {
  const blocks: Pieza[] = [];
  const juntas: Pieza[] = [];
  const dalas: THREE.BufferGeometry[] = [];
  for (const muro of muros) {
    const hiladas = crearHiladas(muro.largo, muro.alto, GROSOR, muro.vanos);
    const colocar = ({ position: [x, y], size }: Pieza): Pieza => {
      const p = ubicar(muro, x);
      return { position: [p.x, muro.base + y, p.z], size, giro: p.giro };
    };
    blocks.push(...hiladas.blocks.map(colocar));
    juntas.push(...hiladas.juntas.map(colocar));
    dalas.push(...hiladas.dalas.map(({ position, size }) => cajaEnMuro(size, position, muro)));
  }
  return { blocks, juntas, dalas };
};

// Sobresalen del muro lo justo para que las caras no coincidan y parpadeen
const LADO_CASTILLO = GROSOR + 0.03;
const GROSOR_CADENA = GROSOR + 0.02;

export const crearCastillos = (castillos: Castillo[]) =>
  castillos.map(({ punto: [x, z], giro = 0, y0, y1 }) =>
    crearCaja([LADO_CASTILLO, y1 - y0, LADO_CASTILLO], [0, 0, 0]).rotateY(giro).translate(x, (y0 + y1) / 2, z),
  );

/** Cadenas de cerramiento sobre cada muro */
export const crearCadenas = (muros: Muro[]) =>
  muros.map((muro) => cajaEnMuro([muro.largo, 0.2, GROSOR_CADENA], [0, muro.alto - 0.1, 0], muro));

/** Varillas que asoman de los castillos sin terminar, con sus estribos. */
export const crearVarillas = (castillos: Castillo[], alto: number): Pieza[] =>
  castillos.filter((c) => c.varillas).flatMap(({ punto: [x, z], y1 }, i) => {
    const y = y1 + ALTO_LOSA;
    const barras = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz], k): Pieza => {
      const largo = alto * (0.88 + 0.12 * Math.sin(i * 5.1 + k * 2.3)); // Nunca quedan parejas
      return { position: [x + dx * 0.06, y + largo / 2, z + dz * 0.06], size: [0.016, largo, 0.016] };
    });
    const estribos = [0.12, 0.32].flatMap((h): Pieza[] => [
      { position: [x, y + h, z - 0.068], size: [0.15, 0.008, 0.008] },
      { position: [x, y + h, z + 0.068], size: [0.15, 0.008, 0.008] },
      { position: [x - 0.068, y + h, z], size: [0.008, 0.008, 0.15] },
      { position: [x + 0.068, y + h, z], size: [0.008, 0.008, 0.15] },
    ]);
    return [...barras, ...estribos];
  });

/** Losas de la casa. `piso` es lo que se le quita arriba al entrepiso para dejar lugar al recubrimiento. */
export const crearLosas = (piso = 0) => [
  crearPlaca(LOSA_ENTREPISO, NIVELES[1] - ALTO_LOSA, NIVELES[1] - piso, [HUECO_ESCALERA, HUECO_VESTIBULO]),
  crearPlaca(LOSA_AZOTEA, AZOTEA, AZOTEA + ALTO_LOSA, [HUECO_VESTIBULO]),
  crearPlaca(LOSA_TORRE, TECHO_TORRE, TECHO_TORRE + ALTO_LOSA),
  crearPlaca(VOLADO_TORRE, TECHO_TORRE, TECHO_TORRE + ALTO_LOSA),
];

/** Firme de la planta baja */
export const crearFirme = () => crearPlaca(PISO_PB, 0.2, NIVELES[0]);

/** Escalera colada: escalones y rampa en una sola pieza. */
export const crearEscalera = (): THREE.BufferGeometry => {
  const { x, z, ancho, escalones, huella, peralte } = ESCALERA;
  const perfil = new THREE.Shape();
  perfil.moveTo(0, 0);
  for (let i = 0; i < escalones; i++) {
    perfil.lineTo(i * huella, (i + 1) * peralte);
    perfil.lineTo((i + 1) * huella, (i + 1) * peralte);
  }
  perfil.lineTo(escalones * huella, (escalones - 1) * peralte - 0.1);
  perfil.lineTo(huella * 1.5, 0);
  return new THREE.ExtrudeGeometry(perfil, { depth: ancho, bevelEnabled: false })
    .translate(0, 0, -ancho / 2)
    .rotateY(Math.PI / 2)
    .translate(x, NIVELES[0], z);
};
