import {
  BARANDALES, BARANDALES_INTERIORES, BASE, CURVA, ESCALERA, GROSOR, HUECO_ESCALERA, HUECO_VESTIBULO, LOSA_ENTREPISO, MUROS, NIVELES,
  PISO_PB, aEje, hojaCorrediza, numeroHojas, rectangulo, ubicar, type Eje, type Muro, type Punto, type Vano,
} from '../casa/plano';
import { CENTRO, EXCAVACION, VASO } from '../piscina/medidas';
import type { Etapa } from './lugares';

// Física del recorrido, calculada con el plano y no con las mallas: es exacta y casi no cuesta.

export const RADIO = 0.25; // De quien camina
const ESTATURA = 1.75;
const PELDANO = 0.45; // Lo más alto que se sube de un paso
const LIMITE = 45; // Radio del terreno que se puede recorrer

export interface Posicion {
  x: number;
  y: number;
  z: number;
}

/** Tramo recto o curvo, en coordenadas de su eje, que no se puede atravesar. */
interface Obstaculo {
  eje: Eje;
  x0: number;
  x1: number;
  /** Medio grosor */
  medio: number;
  y0: number;
  y1: number;
  /** Radio extra, para obstáculos redondos */
  redondo?: number;
}

interface Piso {
  contorno: Punto[];
  y: number;
  huecos?: Punto[][];
}

const dentro = (contorno: Punto[], x: number, z: number) => {
  let si = false;
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
    const [xi, zi] = contorno[i];
    const [xj, zj] = contorno[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) si = !si;
  }
  return si;
};

/** Parte de un vano por la que cabe una persona, o null si no es un paso. */
const paso = (v: Vano, acabada: boolean): Punto | null => {
  const completo: Punto = [v.x - v.ancho / 2, v.x + v.ancho / 2];
  if (v.tipo === 'claro' || v.tipo === 'puerta') return completo;
  const hoja = hojaCorrediza(v);
  if (hoja === null) return null;
  if (!acabada) return completo; // Todavía no tiene cancelería
  const w = v.ancho / numeroHojas(v.ancho);
  return [completo[0] + hoja * w, completo[0] + (hoja + 1) * w];
};

const deMuro = (muro: Muro, acabada: boolean): Obstaculo[] => {
  const pasos = muro.vanos.map((v) => paso(v, acabada)).filter((p) => p !== null).sort((a, b) => a[0] - b[0]);
  const medio = acabada && muro.acabado === 'piedra' ? 0.19 : GROSOR / 2;
  const tramos: Obstaculo[] = [];
  let x = -muro.largo / 2;
  for (const [x0, x1] of [...pasos, [muro.largo / 2, 0]]) {
    if (x0 > x) tramos.push({ eje: muro, x0: x, x1: x0, medio, y0: muro.base, y1: muro.base + muro.alto });
    x = x1;
  }
  return tramos;
};

const caja = (x0: number, z0: number, x1: number, z1: number, base = 0, alto = 1): Obstaculo => ({
  eje: { centro: [(x0 + x1) / 2, (z0 + z1) / 2], base }, x0: (x0 - x1) / 2, x1: (x1 - x0) / 2, medio: (z1 - z0) / 2, y0: base, y1: base + alto,
});
const cilindro = (x: number, z: number, radio: number, base = 0, alto = 1): Obstaculo => ({ ...caja(x, z, x, z, base, alto), redondo: radio });

const [PB, PA] = NIVELES;
const ARBOLES = [cilindro(-10.5, 3.6, 0.3, 0, 3), cilindro(-9.5, -3.4, 0.3, 0, 3), cilindro(14, -12.5, 0.3, 0, 3), cilindro(-4.5, -9, 0.3, 0, 3)];
const materiales = (x: number, z: number) => [cilindro(x, z, 1.2), cilindro(x + 2.7, z + 0.5, 0.95), cilindro(x - 2.3, z + 0.4, 0.85)];

// Lo que ocupa lugar en cada etapa, además de los muros
const COSAS: Record<Etapa, Obstaculo[]> = {
  obraNegra: [
    ...materiales(5.6, 8.4),
    caja(-7.35, -0.85, -6.35, 3.25, 0, 6), // Andamio
    cilindro(13.7, -8.4, 1.5), // Tierra excavada
    caja(1.9, -8.5, 3.5, -7.2), // Estiba de block
  ],
  obraGris: [...materiales(-3.6, 9), caja(2.15, 5.25, 6.25, 6.25, 0, 4)],
  acabados: [
    // Jardineras
    caja(-6.5, 5.95, -1.7, 6.9), caja(2.7, 4.55, 8.5, 5.4),
    { eje: { centro: CURVA.centro, radio: 3.47, base: 0 }, x0: -Math.PI * 1.735, x1: Math.PI * 1.735, medio: 0.42, y0: 0, y1: 1 },
    // Sala, comedor y estudio
    caja(6.72, 0.3, 7.68, 2.7, PB), cilindro(8.7, 1.5, 0.5, PB), caja(9.32, 0.02, 10.08, 0.78, PB), caja(9.32, 2.22, 10.08, 2.98, PB),
    caja(2.05, -0.05, 3.85, 2.05, PB), caja(-4.65, 0.55, -2.75, 2, PB), caja(-5.8, -3.7, -5.42, -1.1, PB, 2.2),
    // Recámara
    caja(-5.4, -0.24, -2.5, 0.3, PA), caja(-5, 0.3, -2.9, 1.95, PA),
    // Terraza
    caja(6.92, 0.95, 7.88, 2.85, PA), cilindro(8.45, 1.9, 0.42, PA), caja(9.05, -0.25, 9.75, 0.45, PA), caja(9.05, 3.05, 9.75, 3.75, PA),
    cilindro(8.7, -0.7, 0.06, PA, 2.7), cilindro(8.7, 3.5, 0.06, PA, 2.7),
  ],
};

const MARGEN = 0.2; // Para no asomarse de más a la alberca

/** Altura del escalón en ese punto, o null fuera de la escalera. */
const escalon = (x: number, z: number) => {
  const e = ESCALERA;
  const avance = (e.z - z) / e.huella;
  if (Math.abs(x - e.x) > e.ancho / 2 || avance < 0 || avance >= e.escalones) return null;
  return NIVELES[0] + (Math.floor(avance) + 1) * e.peralte;
};

export const crearMundo = (etapa: Etapa) => {
  const acabada = etapa === 'acabados';
  const [largo, ancho] = etapa === 'obraNegra' ? EXCAVACION : VASO;
  const [ax, az] = [largo / 2 + MARGEN, ancho / 2 + MARGEN];
  const alberca = rectangulo(CENTRO[0] - ax, CENTRO[1] - az, CENTRO[0] + ax, CENTRO[1] + az);

  const pisos: Piso[] = [
    { contorno: LOSA_ENTREPISO, y: PA, huecos: [HUECO_ESCALERA, HUECO_VESTIBULO] },
    { contorno: PISO_PB, y: PB },
    { contorno: BASE, y: 0.2 },
  ];
  // Los barandales detienen también en la obra, donde aún no se ven: nadie se cae de la losa
  const obstaculos: Obstaculo[] = [
    ...MUROS.flatMap((m) => deMuro(m, acabada)),
    ...[...BARANDALES, ...BARANDALES_INTERIORES].map((b) => ({ eje: b, x0: -b.largo / 2, x1: b.largo / 2, medio: 0.03, y0: b.base, y1: b.base + 1 })),
    ...ARBOLES,
    ...COSAS[etapa],
  ];

  /** Altura del piso bajo alguien con los pies en `y`, o null donde no se puede pisar. */
  const pisoEn = (x: number, z: number, y: number) => {
    const tope = y + PELDANO;
    const e = escalon(x, z);
    // Al subir se pisa el escalón; por abajo, la escalera estorba mientras no libre la cabeza
    if (e !== null && e > tope && e - 0.4 < y + ESTATURA) return null;
    if (e !== null && e <= tope && e >= y - 0.5) return e;
    for (const { contorno, y: altura, huecos = [] } of pisos) {
      if (altura <= tope && dentro(contorno, x, z) && !huecos.some((h) => dentro(h, x, z))) return altura;
    }
    return dentro(alberca, x, z) ? null : 0;
  };

  /** Saca el punto de los obstáculos que toca. */
  const separar = (p: Posicion) => {
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      let toco = false;
      for (const { eje, x0, x1, medio, y0, y1, redondo = 0 } of obstaculos) {
        if (y1 <= p.y + PELDANO || y0 >= p.y + ESTATURA) continue;
        const r = RADIO + redondo;
        const [s, n] = aEje(eje, p.x, p.z);
        const cs = Math.min(x1, Math.max(x0, s));
        const cn = Math.min(medio, Math.max(-medio, n));
        const d = Math.hypot(s - cs, n - cn);
        if (d >= r - 1e-6) continue;
        toco = true;
        const fuera = d > 1e-6
          ? ubicar(eje, cs + ((s - cs) / d) * r, cn + ((n - cn) / d) * r)
          : ubicar(eje, s, (n < 0 ? -1 : 1) * (medio + r));
        p.x = fuera.x;
        p.z = fuera.z;
      }
      if (!toco) return true;
    }
    return false; // Atorado entre dos obstáculos
  };

  const intentar = (p: Posicion, dx: number, dz: number): Posicion | null => {
    const q = { x: p.x + dx, y: p.y, z: p.z + dz };
    if (!separar(q) || Math.hypot(q.x, q.z) > LIMITE) return null;
    const piso = pisoEn(q.x, q.z, p.y);
    // No se baja de golpe: así no se cae uno por las orillas
    if (piso === null || p.y - piso > 0.5) return null;
    return { ...q, y: piso };
  };

  return {
    /** Da un paso corto; si algo estorba, se resbala a lo largo. */
    mover: (p: Posicion, dx: number, dz: number): Posicion => intentar(p, dx, dz) ?? intentar(p, dx, 0) ?? intentar(p, 0, dz) ?? p,
  };
};

export type Mundo = ReturnType<typeof crearMundo>;
