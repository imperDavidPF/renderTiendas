import type { Vano } from '../casa/plano';

export interface Pieza {
  position: [number, number, number];
  size: [number, number, number];
  /** Giro sobre el eje vertical */
  giro?: number;
}

const BLOCK_WIDTH = 0.4;
const BLOCK_HEIGHT = 0.2;
const JOINT = 0.01; // Junta de 1cm
const JOINT_DEPTH = 0.012; // Cuánto se hunde la junta respecto al block
const APOYO_DALA = 0.2; // Cuánto se apoya la dala a cada lado del vano

/** Blocks, mortero y dalas de un muro, en coordenadas del muro (origen al centro de la base). */
export const crearHiladas = (largo: number, alto: number, grosor: number, vanos: Vano[] = []) => {
  const blocks: Pieza[] = [];
  const juntas: Pieza[] = [];
  const dalas: Pieza[] = [];
  const fin = largo / 2;
  const hilada = (y: number) => Math.round(y / BLOCK_HEIGHT);

  for (let fila = 0; fila < hilada(alto); fila++) {
    const y = (fila + 0.5) * BLOCK_HEIGHT;
    // Partes de la hilada sin block: el vano y, justo encima, su dala
    const huecos: [number, number][] = [];
    for (const v of vanos) {
      const arriba = hilada(v.abajo + v.alto);
      if (fila >= hilada(v.abajo) && fila < arriba) huecos.push([v.x - v.ancho / 2, v.x + v.ancho / 2]);
      if (fila === arriba) {
        const x0 = Math.max(-fin, v.x - v.ancho / 2 - APOYO_DALA);
        const x1 = Math.min(fin, v.x + v.ancho / 2 + APOYO_DALA);
        huecos.push([x0, x1]);
        dalas.push({ position: [(x0 + x1) / 2, y, 0], size: [x1 - x0, BLOCK_HEIGHT, grosor + 0.01] });
      }
    }
    huecos.sort((a, b) => a[0] - b[0]);

    const inicio = -fin - (fila % 2 === 1 ? BLOCK_WIDTH / 2 : 0); // Cuatrapeado
    let desde = -fin;
    for (const [h0, h1] of [...huecos, [fin, fin]]) {
      for (let x = inicio; x < h0; x += BLOCK_WIDTH) {
        const x0 = Math.max(x, desde);
        const x1 = Math.min(x + BLOCK_WIDTH, h0);
        if (x1 - x0 < 0.03) continue;
        // En las orillas del vano el block llega hasta el borde y tapa el mortero
        const orillaIzq = x0 === desde && desde > -fin;
        const orillaDer = x1 === h0 && h0 < fin;
        const [b0, b1] = [orillaIzq ? x0 : x0 + JOINT / 2, orillaDer ? x1 : x1 - JOINT / 2];
        const [j0, j1] = [orillaIzq ? x0 + JOINT : x0, orillaDer ? x1 - JOINT : x1];
        blocks.push({ position: [(b0 + b1) / 2, y, 0], size: [b1 - b0, BLOCK_HEIGHT - JOINT, grosor] });
        juntas.push({ position: [(j0 + j1) / 2, y, 0], size: [j1 - j0, BLOCK_HEIGHT, grosor - JOINT_DEPTH * 2] });
      }
      desde = h1;
    }
  }
  return { blocks, juntas, dalas };
};
