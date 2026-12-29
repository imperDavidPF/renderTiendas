import * as THREE from 'three';
import { Arboles } from '../casa/Arboles';
import { cajaEnMuro, colocarEnMuro, crearFirme, crearLosas, crearMuros } from '../casa/geometrias';
import {
  ALERO_AZOTEA, ALTO_LOSA, AZOTEA, BARANDALES, BARANDALES_INTERIORES, BASE, ESCALERA, GROSOR, HUECO_ESCALERA, HUECO_VESTIBULO, LOSA_ENTREPISO, MURO_PIEDRA,
  MUROS, NIVELES, ORILLA_AZOTEA, PRETILES, TECHO_TORRE, hojaCorrediza, numeroHojas, rectangulo, type Acabado,
} from '../casa/plano';
import { crearBarra, crearCaja, crearPlaca, crearReborde, unir } from '../render3d/geometrias';
import { crearPBR } from '../render3d/materials';
import { Jardin } from './Jardin';
import { Muebles } from './Muebles';
import { Puertas } from './Puertas';
import { FONDO_MARCO, MARCO, haciaAfuera, herreriaMaterial, vidrioMaterial } from './canceleria';

// Relieve de gotas aplastadas, como el que deja el rodillo en un acabado cáscara de naranja
const crearCascaraNaranja = () => {
  const n = 256;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = n;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#404040';
  c.fillRect(0, 0, n, n);
  const azar = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  for (let i = 0; i < 420; i++) {
    const [x, y, r] = [azar(i, 1) * n, azar(i, 2) * n, 5 + azar(i, 3) * 7];
    // Se repite en las orillas para que la textura empalme
    for (const dx of [-n, 0, n]) {
      for (const dy of [-n, 0, n]) {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, 'rgba(255,255,255,0.55)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  }
  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.setScalar(1 / 0.25);
  textura.anisotropy = 8;
  return textura;
};

// === MATERIALES ===
const blancoMaterial = crearPBR('white_plaster_02', 2.5, { color: 0xf4f1ea }, true);
const oscuroMaterial = new THREE.MeshStandardMaterial({ color: 0x5e5f60, roughness: 0.75, bumpMap: crearCascaraNaranja(), bumpScale: 1.3 });
const piedraMaterial = crearPBR('rustic_stone_wall_02', 1.5, { normalScale: new THREE.Vector2(1.4, 1.4) });
const maderaMaterial = crearPBR('oak_veneer_01', 1.8, {
  color: new THREE.Color(1.45, 1.5, 1.25),
});
const pisoMaterial = crearPBR('marble_01', 3, { color: 0xe6ebff });
const pavimentoMaterial = crearPBR('concrete_pavement', 1.8);
const azoteaMaterial = crearPBR('white_plaster_02', 1.4, { color: 0xc9ccca, roughness: 0.9 }, true);
const terracotaMaterial = crearPBR('white_plaster_02', 1.4, { color: 0xa8492f, roughness: 0.85 }, true);
const cortinaMaterial = new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: 0.95, side: THREE.DoubleSide });
const luzMaterial = new THREE.MeshStandardMaterial({ color: 0xfff4e0, emissive: 0xffdca8, emissiveIntensity: 2 });

const RECUBRIMIENTOS: Record<Acabado, THREE.Material> = {
  blanco: blancoMaterial, oscuro: oscuroMaterial, piedra: piedraMaterial, madera: maderaMaterial,
};

// === GEOMETRÍA ===
// Se arma una vez, a partir del plano, y se une por material
/** Tela plegada que cuelga a un lado de la ventana */
const crearCortina = (ancho: number, alto: number, x: number, y: number, z: number) => {
  const g = new THREE.PlaneGeometry(ancho, alto, 48, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 52) * 0.035);
  g.computeVertexNormals();
  return g.toNonIndexed().translate(x, y, z);
};

const crearCanceleria = () => {
  const marcos: THREE.BufferGeometry[] = [];
  const vidrios: THREE.BufferGeometry[] = [];
  const cortinas: THREE.BufferGeometry[] = [];
  const repisones: THREE.BufferGeometry[] = [];
  for (const muro of MUROS) {
    const afuera = haciaAfuera(muro);
    for (const vano of muro.vanos) {
      const { x, ancho, abajo, alto, tipo } = vano;
      if (tipo === 'claro') continue;
      const centroY = abajo + alto / 2;
      const marco = (size: [number, number, number], pos: [number, number, number]) => marcos.push(cajaEnMuro(size, pos, muro));

      for (const lado of [-1, 1]) marco([ancho, MARCO, FONDO_MARCO], [x, centroY + (lado * (alto - MARCO)) / 2, 0]);
      const hojas = numeroHojas(ancho);
      for (let i = 0; i <= hojas; i++) {
        if (tipo === 'puerta' && i > 0 && i < hojas) continue; // Ese poste se mueve con las hojas
        // Un poco menos de fondo, para que no coincidan con las piezas horizontales
        marco([MARCO, alto, FONDO_MARCO - 0.01], [x - (ancho - MARCO) / 2 + (i * (ancho - MARCO)) / hojas, centroY, 0]);
      }
      // Los vidrios de las hojas que abren están en <Puertas>
      const corrediza = hojaCorrediza(vano);
      if (corrediza !== null) {
        const w = (ancho - MARCO) / hojas;
        for (let i = 0; i < hojas; i++) {
          if (i !== corrediza) vidrios.push(cajaEnMuro([w, alto - MARCO, 0.02], [x - (ancho - MARCO) / 2 + (i + 0.5) * w, centroY, 0], muro));
        }
      } else if (tipo !== 'puerta') {
        vidrios.push(cajaEnMuro([ancho - MARCO, alto - MARCO, 0.02], [x, centroY, 0], muro));
      }
      if (abajo > 0) repisones.push(cajaEnMuro([ancho + 0.12, 0.05, 0.16], [x, abajo - 0.02, afuera * (GROSOR / 2 + 0.01)], muro));

      const vestibulo = muro.acabado === 'madera' && muro.centro[1] === 2.9;
      if (alto > 1.8 && ancho >= 1.8 && tipo !== 'puerta' && !vestibulo) {
        const tela = ancho * 0.16;
        for (const lado of [-1, 1]) {
          cortinas.push(colocarEnMuro(crearCortina(tela, muro.alto - 0.25, x + lado * (ancho / 2 - tela / 2), (muro.alto - 0.25) / 2 + 0.03, -afuera * 0.2), muro));
        }
      }
    }
  }
  return { marcos, vidrios, cortinas: unir(cortinas), repisones: unir(repisones) };
};

const crearBarandales = () => {
  const bordes = [...BARANDALES, ...BARANDALES_INTERIORES];
  return {
    vidrios: bordes.map((b) => cajaEnMuro([b.largo - 0.02, 0.9, 0.02], [0, 0.52, 0], b)),
    marcos: bordes.flatMap((b) => [
      cajaEnMuro([b.largo, 0.035, 0.05], [0, 0.98, 0], b),
      cajaEnMuro([b.largo, 0.08, 0.06], [0, 0.04, 0], b),
    ]),
  };
};

// Duela vertical sobre los muros de madera, por fuera y librando los vanos
const crearDuela = () => {
  // Tablas anchas y poco salientes: los cantos muy finos destellan vistos de lejos
  const PASO = 0.2;
  const tiras: THREE.BufferGeometry[] = [];
  for (const muro of MUROS.filter((m) => m.acabado === 'madera')) {
    const n = Math.floor(muro.largo / PASO);
    const z = haciaAfuera(muro) * (GROSOR / 2 + 0.008);
    for (let i = 0; i < n; i++) {
      const x = -muro.largo / 2 + (i + 0.5) * (muro.largo / n);
      const v = muro.vanos.find((v) => Math.abs(x - v.x) < v.ancho / 2 + 0.05);
      const partes = v ? [[0, v.abajo - 0.04], [v.abajo + v.alto, muro.alto]] : [[0, muro.alto]];
      for (const [y0, y1] of partes) {
        if (y1 - y0 < 0.05) continue;
        const tabla = cajaEnMuro([muro.largo / n - 0.018, y1 - y0, 0.016], [x, (y0 + y1) / 2, z], muro);
        // Cada tabla toma otra zona de la veta
        const { uv } = tabla.attributes;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) + i * 0.73, uv.getY(k) + i * 0.41);
        tiras.push(tabla);
      }
    }
  }
  return tiras;
};

const crearEscaleraFlotante = () => {
  const { x, z, ancho, escalones, huella, peralte } = ESCALERA;
  const huellas = Array.from({ length: escalones }, (_, i) =>
    crearCaja([ancho, 0.05, huella + 0.03], [x, NIVELES[0] + (i + 1) * peralte - 0.025, z - (i + 0.5) * huella]),
  );
  const pendiente = Math.atan2(peralte, huella);
  const largo = Math.hypot(peralte, huella) * escalones;
  const centroY = NIVELES[0] + ((escalones + 1) * peralte) / 2;
  const centroZ = z - (escalones * huella) / 2;
  const lado = x - ancho / 2 + 0.03;
  // Viga central bajo los escalones y pasamanos con sus postes
  const viga = crearCaja([0.12, 0.16, largo - 0.3], [0, 0, 0]).rotateX(pendiente).translate(x, centroY - 0.2, centroZ);
  const pasamanos = crearCaja([0.04, 0.04, largo], [0, 0, 0]).rotateX(pendiente).translate(lado, centroY + 0.9, centroZ);
  const postes = [0, 3, 6, 9, 12, 15].map((i) =>
    crearCaja([0.03, 0.9, 0.03], [lado, NIVELES[0] + (i + 1) * peralte + 0.45, z - (i + 0.5) * huella]),
  );
  return { huellas: unir(huellas), estructura: [viga, pasamanos, ...postes] };
};

// Pérgola de la terraza: vigas de madera sobre postes de acero
const crearPergola = () => {
  const y = NIVELES[1] + 2.75;
  const [z0, z1] = [-0.7, 3.5];
  const X = 8.7;
  return {
    postes: [z0, z1].map((z) => crearBarra([X, NIVELES[1], z], [X, y, z], 0.09)),
    vigas: [
      crearCaja([0.1, 0.18, z1 - z0 + 0.5], [X, y + 0.09, (z0 + z1) / 2]),
      ...Array.from({ length: 13 }, (_, i) => crearCaja([3.1, 0.14, 0.055], [7.6, y + 0.25, z0 - 0.1 + (i * (z1 - z0 + 0.2)) / 12])),
    ],
  };
};

const cancel = crearCanceleria();
const barandales = crearBarandales();
const escalera = crearEscaleraFlotante();
const pergola = crearPergola();

const TECHO = AZOTEA + ALTO_LOSA;
const TECHO_ALTO = TECHO_TORRE + ALTO_LOSA;
const ACABADO = 0.01; // Grueso del mármol sobre cada losa

const GRUESO_PIEDRA = 0.38;
const muros = (Object.keys(RECUBRIMIENTOS) as Acabado[]).map((acabado) => ({
  material: RECUBRIMIENTOS[acabado],
  geometria: unir([
    crearMuros([...MUROS.filter((m) => m.acabado === acabado), ...(acabado === 'blanco' ? PRETILES : [])]),
    // La laja engruesa el muro que corta la fachada
    ...(acabado === 'piedra' ? [cajaEnMuro([MURO_PIEDRA.largo + 0.1, MURO_PIEDRA.alto, GRUESO_PIEDRA], [0, MURO_PIEDRA.alto / 2, 0], MURO_PIEDRA)] : []),
  ]),
}));
const base = crearPlaca(BASE, -0.1, 0.2);
const losas = unir(crearLosas(ACABADO));
// ExtrudeGeometry separa tapas y cantos: el mármol va arriba y el canto queda del color de la losa
const pisoAlto = crearPlaca(LOSA_ENTREPISO, NIVELES[1] - ACABADO, NIVELES[1], [HUECO_ESCALERA, HUECO_VESTIBULO]);
const pisoAltoMateriales = [pisoMaterial, blancoMaterial];
const pisoBajo = crearFirme();

const plafones = [
  crearPlaca(rectangulo(-5.8, 4, -1.6, 5.7), NIVELES[1] - ALTO_LOSA - 0.02, NIVELES[1] - ALTO_LOSA),
  crearPlaca(rectangulo(-1.4, 3, 1.6, 4.85), NIVELES[1] - ALTO_LOSA - 0.02, NIVELES[1] - ALTO_LOSA),
  crearPlaca(ALERO_AZOTEA, AZOTEA - 0.02, AZOTEA),
];
const madera = unir([...crearDuela(), ...pergola.vigas, ...plafones]);

// Botes de luz en los plafones de madera
const luces = unir(
  ([
    ...[-5, -3.7, -2.4].map((x) => [x, NIVELES[1] - ALTO_LOSA, 4.7]),
    ...[-0.6, 0.8].map((x) => [x, NIVELES[1] - ALTO_LOSA, 3.9]),
    ...[2.6, 3.9, 5.2].map((x) => [x, AZOTEA, 3.4]),
  ] as [number, number, number][]).map(([x, y, z]) => new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20).toNonIndexed().translate(x, y - 0.025, z)),
);

const azoteaRecamara = crearPlaca(rectangulo(-5.8, -3.8, -1.6, 5.5), TECHO, TECHO + 0.02);
const impermeabilizante = unir([
  crearPlaca(ALERO_AZOTEA, TECHO, TECHO + 0.02),
  crearPlaca(rectangulo(-1.4, -4, 1.8, -0.3), TECHO, TECHO + 0.02),
  crearPlaca(rectangulo(-1.8, -0.5, 1.6, 2.8), TECHO_ALTO, TECHO_ALTO + 0.02),
]);

// Domos sobre la escalera: brocal y cubierta
const DOMOS = [-1.6, 0.2];
const herreria = unir([
  ...cancel.marcos, ...barandales.marcos, ...escalera.estructura, ...pergola.postes,
  ...PRETILES.map((p) => cajaEnMuro([p.largo + 0.04, 0.04, GROSOR + 0.08], [0, p.alto + 0.02, 0], p)),
  crearReborde(ORILLA_AZOTEA, 0.12, TECHO, TECHO + 0.16),
  crearReborde([[-1.9, 3.4], [-1.9, -0.6], [2.1, -0.6], [2.1, 2.8]], 0.1, TECHO_ALTO, TECHO_ALTO + 0.1),
  cajaEnMuro([MURO_PIEDRA.largo + 0.16, 0.05, GRUESO_PIEDRA + 0.06], [0, MURO_PIEDRA.alto + 0.025, 0], MURO_PIEDRA),
  ...DOMOS.map((z) => crearCaja([1.3, 0.05, 1.3], [4.65, TECHO + 0.27, z])),
]);
const brocales = unir([
  ...DOMOS.map((z) => crearCaja([1.2, 0.25, 1.2], [4.65, TECHO + 0.125, z])),
  // Equipo de aire acondicionado
  crearCaja([0.9, 0.75, 0.4], [2.7, TECHO + 0.42, -3.2]),
]);
const vidrios = unir([
  ...cancel.vidrios, ...barandales.vidrios,
  ...DOMOS.map((z) => new THREE.SphereGeometry(0.82, 24, 8, 0, Math.PI * 2, 0, Math.PI / 4).toNonIndexed().scale(1, 0.8, 1).translate(4.65, TECHO - 0.16, z)),
]);

/** Etapa 3: la casa del plano con recubrimientos, cancelería, muebles y jardín. */
export const FinishedHouse = () => (
  <group>
    <mesh geometry={base} material={pavimentoMaterial} castShadow receiveShadow />
    {muros.map(({ geometria, material }, i) => (
      <mesh key={i} geometry={geometria} material={material} castShadow receiveShadow />
    ))}
    <mesh geometry={losas} material={blancoMaterial} castShadow receiveShadow />
    <mesh geometry={cancel.repisones} material={blancoMaterial} castShadow receiveShadow />
    <mesh geometry={brocales} material={blancoMaterial} castShadow receiveShadow />
    <mesh geometry={pisoBajo} material={pisoMaterial} receiveShadow />
    <mesh geometry={pisoAlto} material={pisoAltoMateriales} receiveShadow />
    <mesh geometry={impermeabilizante} material={azoteaMaterial} receiveShadow />
    <mesh geometry={azoteaRecamara} material={terracotaMaterial} receiveShadow />
    <mesh geometry={madera} material={maderaMaterial} castShadow receiveShadow />
    <mesh geometry={escalera.huellas} material={maderaMaterial} castShadow receiveShadow />
    <mesh geometry={herreria} material={herreriaMaterial} castShadow receiveShadow />
    <mesh geometry={cancel.cortinas} material={cortinaMaterial} castShadow receiveShadow />
    <mesh geometry={luces} material={luzMaterial} />
    <mesh geometry={vidrios} material={vidrioMaterial} />

    <Puertas />
    <Muebles />
    <Jardin />
    <Arboles />
  </group>
);

export default FinishedHouse;
