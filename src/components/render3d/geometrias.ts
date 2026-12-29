import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Cambia las UV de una caja a metros, para que las texturas no se estiren. */
export const uvEnMetros = (caja: THREE.BoxGeometry, w: number, h: number, d: number) => {
  const uv = caja.attributes.uv;
  // Orden de caras en BoxGeometry: ±X, ±Y, ±Z, con 4 vértices cada una
  const caras = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) {
    const [ancho, alto] = caras[Math.floor(i / 4)];
    uv.setXY(i, i % 2 === 1 ? ancho : 0, i % 4 < 2 ? alto : 0);
  }
  uv.needsUpdate = true;
};

/** Caja con UV en metros, lista para unirse con otras. `tramos` la divide a lo largo, para poder curvarla. */
export const crearCaja = ([w, h, d]: [number, number, number], [x, y, z]: [number, number, number], tramos = 1): THREE.BufferGeometry => {
  const caja = new THREE.BoxGeometry(w, h, d, tramos);
  const { uv, normal } = caja.attributes;
  for (let i = 0; i < uv.count; i++) {
    const [nx, ny] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i))];
    uv.setXY(i, uv.getX(i) * (nx > 0.5 ? d : w), uv.getY(i) * (ny > 0.5 ? d : h));
  }
  return caja.toNonIndexed().translate(x, y, z);
};

type Contorno = [number, number][];

/** Placa horizontal a partir de su contorno en planta (x, z), con huecos opcionales. */
export const crearPlaca = (contorno: Contorno, y0: number, y1: number, huecos: Contorno[] = []): THREE.BufferGeometry => {
  // Al acostar la forma, su eje Y pasa a ser -Z
  const puntos = (p: Contorno) => p.map(([x, z]) => new THREE.Vector2(x, -z));
  const orilla = puntos(contorno);
  // ExtrudeGeometry solo orienta bien los cantos de los huecos si el contorno va en sentido antihorario
  if (THREE.ShapeUtils.isClockWise(orilla)) orilla.reverse();
  const forma = new THREE.Shape(orilla);
  forma.holes = huecos.map((h) => new THREE.Path(puntos(h)));
  return new THREE.ExtrudeGeometry(forma, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);
};

/** Reborde vertical que sigue una línea en planta, hacia el lado izquierdo de su avance. */
export const crearReborde = (linea: Contorno, grosor: number, y0: number, y1: number) => {
  const interior = linea.map(([x, z], i): [number, number] => {
    const [ax, az] = linea[Math.max(0, i - 1)];
    const [bx, bz] = linea[Math.min(linea.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, bz - az);
    return [x - ((bz - az) / l) * grosor, z + ((bx - ax) / l) * grosor];
  });
  return crearPlaca([...linea, ...interior.reverse()], y0, y1);
};

/** Une piezas del mismo material para dibujarlas en una sola llamada a la GPU. */
export const unir = (piezas: THREE.BufferGeometry[]) => {
  const unida = mergeGeometries(piezas);
  piezas.forEach((p) => p.dispose());
  return unida;
};

/** Barra de sección cuadrada entre dos puntos: tubos, puntales y diagonales. */
export const crearBarra = (a: [number, number, number], b: [number, number, number], grosor: number) => {
  const [desde, hasta] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const eje = hasta.clone().sub(desde);
  const barra = crearCaja([grosor, eje.length(), grosor], [0, 0, 0]);
  barra.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje.normalize()));
  return barra.translate(...desde.add(hasta).multiplyScalar(0.5).toArray());
};
