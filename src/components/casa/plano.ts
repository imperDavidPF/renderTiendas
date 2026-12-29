// Plano único de la casa, en metros. Las tres etapas construyen esta misma casa,
// cada una con sus materiales, para que se vea avanzar la misma obra.
//
// El frente ve hacia +z. De izquierda a derecha: recámara en voladizo, torre de acceso a
// doble altura con linternilla, muro de piedra, comedor con balcón y sala curva con terraza.

export type Punto = [number, number]; // x, z
export type Nivel = 0 | 1 | 2;

export interface Vano {
  /** Centro del vano a lo largo del muro */
  x: number;
  ancho: number;
  /** Altura desde el piso; 0 en puertas. Múltiplo de 0.2 para coincidir con las hiladas. */
  abajo: number;
  alto: number;
  tipo: 'ventana' | 'panoramica' | 'puerta' | 'claro';
}

/** Dónde está un muro y hacia dónde corre. */
export interface Eje {
  /** Centro del muro o, si es curvo, centro del arco */
  centro: Punto;
  /** Los muros girados corren en z; su x local apunta hacia -z */
  girado?: boolean;
  /** Radio al eje del muro. La x local se mide sobre el arco y x = 0 mira hacia +x. */
  radio?: number;
  /** Altura del desplante */
  base: number;
}

/** Punto y giro en la casa de algo que está en `x` a lo largo del eje y a `z` de su paño. */
export const ubicar = ({ centro: [cx, cz], girado, radio }: Eje, x: number, z = 0) => {
  if (!radio) return girado ? { x: cx + z, z: cz - x, giro: Math.PI / 2 } : { x: cx + x, z: cz + z, giro: 0 };
  const a = x / radio;
  return { x: cx + (radio + z) * Math.cos(a), z: cz - (radio + z) * Math.sin(a), giro: Math.PI / 2 + a };
};

/** Inverso de `ubicar`: de la casa a las coordenadas del eje. */
export const aEje = ({ centro: [cx, cz], girado, radio }: Eje, x: number, z: number): Punto => {
  const [dx, dz] = [x - cx, z - cz];
  if (radio) return [Math.atan2(-dz, dx) * radio, Math.hypot(dx, dz) - radio];
  return girado ? [-dz, dx] : [dx, dz];
};

/** Número de hojas de cancelería de un vano */
export const numeroHojas = (ancho: number) => (ancho < 1.2 ? 1 : ancho > 2.5 ? 3 : 2);

/** Hoja que se recorre en un ventanal de piso a techo; se guarda detrás de la siguiente */
export const hojaCorrediza = (v: Vano) => (v.tipo === 'panoramica' && v.abajo === 0 ? (numeroHojas(v.ancho) === 3 ? 1 : 0) : null);

export type Acabado = 'blanco' | 'oscuro' | 'madera' | 'piedra';

export interface Muro extends Eje {
  largo: number;
  alto: number;
  vanos: Vano[];
  /** Recubrimiento en la etapa de acabados */
  acabado: Acabado;
}

export const GROSOR = 0.2;
export const ALTO_MURO = 3.2;
export const ALTO_LOSA = 0.2;
/** Altura del piso de cada nivel; el último es la azotea, donde se levanta la linternilla */
export const NIVELES = [0.3, 3.7, 7.1] as const;
export const AZOTEA = 6.9; // Cara inferior de la losa
const ALTO_LINTERNILLA = 1.4;
export const TECHO_TORRE = NIVELES[2] + ALTO_LINTERNILLA; // Cara inferior de la losa
const ALTOS = [ALTO_MURO, ALTO_MURO, ALTO_LINTERNILLA] as const;

// Los vanos se escriben con la coordenada de la casa (x o z) en la que está su centro
const vano = (tipo: Vano['tipo'], x: number, ancho: number, abajo: number, alto: number): Vano => ({ tipo, x, ancho, abajo, alto });

interface Opciones {
  acabado?: Acabado;
  base?: number;
  alto?: number;
}

const enX = (z: number, x0: number, x1: number, nivel: Nivel, vanos: Vano[] = [], o: Opciones = {}): Muro => {
  const cx = (x0 + x1) / 2;
  return {
    centro: [cx, z], largo: x1 - x0, base: NIVELES[nivel], alto: ALTOS[nivel], acabado: 'blanco', ...o,
    vanos: vanos.map((v) => ({ ...v, x: v.x - cx })),
  };
};

const enZ = (x: number, z0: number, z1: number, nivel: Nivel, vanos: Vano[] = [], o: Opciones = {}): Muro => {
  const cz = (z0 + z1) / 2;
  return {
    centro: [x, cz], largo: z1 - z0, girado: true, base: NIVELES[nivel], alto: ALTOS[nivel], acabado: 'blanco', ...o,
    vanos: vanos.map((v) => ({ ...v, x: cz - v.x })),
  };
};

/** Remate semicircular de la sala: centro y radio exterior */
export const CURVA = { centro: [8.5, 1.5] as Punto, radio: 2.5 };
const RADIO_EJE = CURVA.radio - GROSOR / 2;

const LINTERNILLA = { abajo: 0.4, alto: 0.8 };

export const MUROS: Muro[] = [
  // --- Planta baja ---
  // Estudio, remetido bajo el voladizo
  enX(3.9, -6, -1.4, 0, [vano('panoramica', -3.7, 2.8, 0.4, 2.4)], { acabado: 'oscuro' }),
  enZ(-5.9, -3.8, 3.8, 0, [vano('ventana', 0, 2, 0.8, 2)], { acabado: 'oscuro' }),
  enZ(-1.5, -3.8, 3.8, 0, [vano('claro', 0.9, 3.2, 0, 2.6)]),
  // Acceso
  enX(2.9, -1.4, 1.6, 0, [vano('puerta', 0.1, 1.8, 0, 2.6)], { acabado: 'madera' }),
  // Comedor
  enX(3.9, 1.8, 6, 0, [vano('panoramica', 3.8, 3.2, 0.2, 2.6)]),
  enZ(5.9, -3.8, 3.8, 0, [vano('claro', 1.4, 4.4, 0, 2.8)]),
  enX(-3.9, -6, -1.5, 0, [vano('ventana', -3.7, 2, 1, 1.6)], { acabado: 'oscuro' }),
  enX(-3.9, -1.5, 1.7, 0, [vano('ventana', 0.1, 1, 1.6, 1)], { acabado: 'madera' }),
  enX(-3.9, 1.7, 6, 0, [vano('panoramica', 3.8, 3.2, 0, 2.6)]), // Salida a la piscina
  // Sala curva
  enX(3.9, 6, CURVA.centro[0], 0, [vano('ventana', 7.2, 1.4, 0.4, 2.4)]),
  enX(-0.9, 6, CURVA.centro[0], 0),
  {
    centro: CURVA.centro, radio: RADIO_EJE, largo: Math.PI * RADIO_EJE, base: NIVELES[0], alto: ALTO_MURO, acabado: 'blanco',
    vanos: [-2.4, 0, 2.4].map((x) => vano('panoramica', x, 1.8, 0.4, 2.4)),
  },

  // --- Planta alta ---
  // Recámara en voladizo: los costados se prolongan y enmarcan la fachada
  enX(5.1, -5.8, -1.6, 1, [vano('panoramica', -3.7, 3.2, 0, 2.6)], { acabado: 'madera' }),
  enZ(-5.9, -3.8, 5.7, 1, [vano('ventana', 0, 2.4, 1.2, 1.2), vano('ventana', 2.9, 0.6, 0.4, 2.4)]),
  enZ(-1.5, -3.8, 5.7, 1, [vano('claro', -2.2, 1, 0, 2.4)]),
  // Ventanal del vestíbulo
  enX(2.9, -1.4, 1.6, 1, [vano('panoramica', 0.1, 1.8, 0.2, 2.8)], { acabado: 'madera' }),
  // Estancia con balcón
  enX(2.7, 1.8, 6, 1, [vano('panoramica', 3.8, 3.2, 0, 2.6)]),
  enZ(5.9, -3.8, 2.6, 1, [vano('panoramica', 1.2, 2.4, 0, 2.6)]), // Salida a la terraza
  enX(-3.9, -6, -1.5, 1, [vano('ventana', -3.7, 2.4, 0.8, 2)]),
  enX(-3.9, -1.5, 1.7, 1, [vano('ventana', 0.1, 1, 1.6, 1)], { acabado: 'madera' }),
  enX(-3.9, 1.7, 6, 1, [vano('ventana', 3.8, 2.4, 0.8, 2)]),

  // --- Linternilla: sube sobre la azotea y baña de luz el vestíbulo ---
  enX(2.9, -1.6, 1.6, 2, [vano('ventana', 0.1, 1.8, LINTERNILLA.abajo, LINTERNILLA.alto)], { acabado: 'madera' }),
  enX(-0.2, -1.6, 1.8, 2, [vano('ventana', 0.1, 1.8, LINTERNILLA.abajo, LINTERNILLA.alto)]),
  enZ(-1.5, -0.1, 2.8, 2, [vano('ventana', 1.35, 1.6, LINTERNILLA.abajo, LINTERNILLA.alto)]),
  enZ(1.7, -0.1, 2.8, 2, [vano('ventana', 1.35, 1.6, LINTERNILLA.abajo, LINTERNILLA.alto)], { acabado: 'piedra' }),

  // Muro de piedra que corta la fachada de piso a cielo, más alto que la torre
  enZ(1.7, 2.8, 5.2, 0, [], { base: 0.1, alto: 9, acabado: 'piedra' }),
];

export const MURO_PIEDRA = MUROS[MUROS.length - 1];

const PRETIL = 0.6;
/** Pretiles de la azotea sobre la recámara */
export const PRETILES: Muro[] = [
  enX(5.6, -6, -1.4, 2, [], { alto: PRETIL }),
  enZ(-5.9, -3.8, 5.5, 2, [], { alto: PRETIL }),
  enX(-3.9, -6, -1.4, 2, [], { alto: PRETIL }),
  enZ(-1.5, 3, 5.5, 2, [], { alto: PRETIL }),
  enZ(-1.5, -3.8, -0.3, 2, [], { alto: PRETIL }),
];

export interface Castillo {
  punto: Punto;
  /** Giro sobre su eje, en los que siguen la curva */
  giro?: number;
  /** Alturas donde empieza y termina */
  y0: number;
  y1: number;
  /** Si le asoman varillas en la punta mientras se construye */
  varillas: boolean;
}

/** Punto de un eje curvo a la distancia `s` sobre el arco, y su ángulo. */
const enCurva = (s: number): { punto: Punto; giro: number } => {
  const a = s / RADIO_EJE;
  return { punto: [CURVA.centro[0] + RADIO_EJE * Math.cos(a), CURVA.centro[1] - RADIO_EJE * Math.sin(a)], giro: a };
};

const castillos = (puntos: Punto[], nivel: Nivel, varillas: boolean): Castillo[] =>
  puntos.map((punto) => ({ punto, y0: NIVELES[nivel], y1: NIVELES[nivel] + ALTOS[nivel], varillas }));

// En esquinas y cruces de muros, siempre fuera de los vanos
export const CASTILLOS: Castillo[] = [
  ...castillos([
    [-5.9, 3.9], [-5.9, 1.8], [-5.9, -1.8], [-5.9, -3.9], [-1.5, 3.9], [-1.5, 2.9], [-1.5, -3.9],
    [1.7, -3.9], [5.9, 3.9], [5.9, -0.9], [5.9, -3.9],
  ], 0, false),
  ...castillos([[8.5, 3.9], [8.5, -0.9]], 0, true),
  ...[-1.2, 1.2].map((s) => ({ ...enCurva(s), y0: NIVELES[0], y1: NIVELES[0] + ALTO_MURO, varillas: true })),
  ...castillos([
    [-5.9, 5.1], [-5.9, 1.8], [-5.9, -1.8], [-5.9, -3.9], [-1.5, 5.1], [-1.5, -3.9],
    [1.7, -3.9], [5.9, 2.7], [5.9, -0.9], [5.9, -3.9],
  ], 1, true),
  ...castillos([[-1.5, 2.9]], 1, false),
  ...castillos([[-1.5, 2.9], [-1.5, -0.2], [1.7, -0.2]], 2, true),
  // Los del muro de piedra suben completos
  ...([[1.7, 2.75], [1.7, 5.1]] as Punto[]).map((punto) => ({ punto, y0: 0.1, y1: 9.1, varillas: true })),
];

const PASOS_ARCO = 32;

/** Puntos de un arco en planta; los ángulos van de +x hacia +z. */
const arco = ([cx, cz]: Punto, radio: number, desde: number, hasta: number, pasos = PASOS_ARCO): Punto[] =>
  Array.from({ length: pasos + 1 }, (_, i) => {
    const a = desde + ((hasta - desde) * i) / pasos;
    return [cx + radio * Math.cos(a), cz + radio * Math.sin(a)];
  });

const CUARTO = Math.PI / 2;

/** Contorno exterior de la sala, de atrás hacia el frente; `vuelo` lo agranda. */
export const contornoCurva = (vuelo = 0) => arco(CURVA.centro, CURVA.radio + vuelo, -CUARTO, CUARTO);

export const rectangulo = (x0: number, z0: number, x1: number, z1: number): Punto[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Plataforma sobre la que se desplanta la casa, con el pórtico de acceso */
export const BASE: Punto[] = [
  [-6.5, -4.5], [6.5, -4.5], [6.5, -1.5], ...contornoCurva(0.5), [2.4, 4.5], [2.4, 5.9], [-6.5, 5.9],
];

/** Firme de la planta baja */
export const PISO_PB: Punto[] = [
  [-6, -4], [6, -4], [6, -1], ...contornoCurva(), [1.8, 4], [1.8, 3], [-1.4, 3], [-1.4, 4], [-6, 4],
];

/** Sobresale de los muros para que la losa se lea como una franja */
const FRANJA = 0.05;
/** Alero que corre por el balcón y rodea la terraza curva */
export const ALERO = 0.45;

// La ranura en x = 1.6 a 1.8 deja pasar el muro de piedra
const RANURA: Punto[] = [[1.8, 3], [1.6, 3]];

/** Losa de entrepiso: voladizo de la recámara, marquesina del acceso, balcón y alero */
export const LOSA_ENTREPISO: Punto[] = [
  [-6 - FRANJA, -4 - FRANJA], [1.8, -4 - FRANJA], [1.8, -5], [6 + FRANJA, -5], [6 + FRANJA, -1 - ALERO],
  ...contornoCurva(ALERO), [1.8, 4 + ALERO], ...RANURA, [1.6, 4.9], [-1.4 + FRANJA, 4.9], [-1.4 + FRANJA, 5.75], [-6 - FRANJA, 5.75],
];

const RADIO_ALERO = 1.3;
/** Alero de la azotea del lado derecho, de esquinas redondas */
export const ALERO_AZOTEA: Punto[] = [
  [1.8, -4.7],
  ...arco([6.7 - RADIO_ALERO, -4.7 + RADIO_ALERO], RADIO_ALERO, -CUARTO, 0, 12),
  ...arco([6.7 - RADIO_ALERO, 4.1 - RADIO_ALERO], RADIO_ALERO, 0, CUARTO, 12),
  [1.8, 4.1],
];

/** Orilla de la azotea sin pretil, que se remata con un reborde */
export const ORILLA_AZOTEA: Punto[] = [[-1.4, -4 - FRANJA], [1.8, -4 - FRANJA], ...ALERO_AZOTEA];

export const LOSA_AZOTEA: Punto[] = [
  [-6 - FRANJA, -4 - FRANJA], ...ORILLA_AZOTEA, ...RANURA, [-1.4 + FRANJA, 3], [-1.4 + FRANJA, 5.75], [-6 - FRANJA, 5.75],
];

/** Losa de la linternilla; topa con el muro de piedra */
export const LOSA_TORRE = rectangulo(-1.9, -0.6, 2.1, 2.8);
export const VOLADO_TORRE = rectangulo(-1.9, 2.8, 1.6, 3.4);

/** Sube hacia -z desde `z`; el último peralte llega a la losa. */
export const ESCALERA = { x: 4.65, z: 2.32, ancho: 1.2, escalones: 16, huella: 0.26, peralte: 0.2 };

/** Hueco de la losa por donde pasa la escalera */
export const HUECO_ESCALERA = rectangulo(4, -1.84, 5.3, 1.2);
/** Doble altura del vestíbulo, hasta la linternilla */
export const HUECO_VESTIBULO = rectangulo(-1.4, -0.1, 1.6, 2.8);

/** Bordes con barandal o pretil bajo: terraza curva, balcón y ventanal de la recámara */
export const BARANDALES: (Eje & { largo: number })[] = [
  { centro: [7.25, 4.3], largo: 2.5, base: NIVELES[1] },
  { centro: [7.25, -1.3], largo: 2.5, base: NIVELES[1] },
  { centro: CURVA.centro, radio: 2.8, largo: Math.PI * 2.8, base: NIVELES[1] },
  { centro: [3.9, 4.3], largo: 4.2, base: NIVELES[1] },
];

/** Barandales de adentro: hueco de la escalera, vestíbulo y ventanal de la recámara */
export const BARANDALES_INTERIORES: (Eje & { largo: number })[] = [
  { centro: [3.95, -0.32], largo: 3.04, girado: true, base: NIVELES[1] },
  { centro: [4.65, 1.25], largo: 1.35, base: NIVELES[1] },
  { centro: [1.65, 1.35], largo: 2.9, girado: true, base: NIVELES[1] },
  { centro: [0.1, -0.15], largo: 3.1, base: NIVELES[1] },
  { centro: [-3.7, 5.55], largo: 4.2, base: NIVELES[1] },
];
