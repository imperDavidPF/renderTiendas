import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MUROS, hojaCorrediza, numeroHojas, ubicar, type Muro, type Vano } from '../casa/plano';
import { jugador } from '../recorrido/estado';
import { crearCaja, unir } from '../render3d/geometrias';
import { MARCO, haciaAfuera, herreriaMaterial, vidrioMaterial } from './canceleria';

const CERCA = 2.3; // A esta distancia se abren solas

/** Hoja con marco, de x = 0 a x = ancho */
const crearHoja = (ancho: number, alto: number, puerta: boolean) => {
  const [cx, cy, g] = [ancho / 2, alto / 2, 0.04];
  return unir([
    ...[g / 2, ancho - g / 2].map((x) => crearCaja([g, alto, g], [x, cy, 0])),
    ...[g / 2, alto - g / 2].map((y) => crearCaja([ancho - g * 2, g, g - 0.005], [cx, y, 0])),
    // Zoclo y jaladeras por los dos lados
    ...(puerta
      ? [crearCaja([ancho - g * 2, 0.3, 0.035], [cx, 0.17, 0]), ...[-1, 1].map((l) => crearCaja([0.03, 1.3, 0.03], [ancho - 0.1, 1.2, l * 0.06]))]
      : []),
  ]);
};

const Puerta = ({ muro, vano }: { muro: Muro; vano: Vano }) => {
  const hojas = useRef<(THREE.Group | null)[]>([]);
  const apertura = useRef(0);
  const { x, z, giro } = ubicar(muro, vano.x);
  const adentro = -haciaAfuera(muro);
  const corrediza = hojaCorrediza(vano);
  const n = numeroHojas(vano.ancho);
  const w = (vano.ancho - MARCO) / n;
  const alto = vano.alto - MARCO * 2;
  const geometria = useMemo(() => crearHoja(w, alto, corrediza === null), [w, alto, corrediza]);
  const inicio = corrediza === null ? 0 : -(vano.ancho - MARCO) / 2 + corrediza * w;

  useFrame((_, delta) => {
    const cerca = jugador.activo && Math.abs(jugador.y - muro.base) < 1 && Math.hypot(jugador.x - x, jugador.z - z) < CERCA;
    apertura.current = THREE.MathUtils.damp(apertura.current, cerca ? 1 : 0, 5, Math.min(delta, 0.1));
    hojas.current.forEach((hoja, i) => {
      if (!hoja) return;
      if (corrediza === null) hoja.rotation.y = (i ? Math.PI : 0) + (i ? 1 : -1) * adentro * apertura.current * 1.5;
      else hoja.position.x = inicio + apertura.current * w * 0.97;
    });
  });

  // La puerta tiene dos hojas con bisagras en las orillas; el ventanal, una que se recorre por dentro
  const posiciones = corrediza === null ? [-(vano.ancho - MARCO) / 2, (vano.ancho - MARCO) / 2] : [inicio];
  return (
    <group position={[x, muro.base + MARCO, z]} rotation={[0, giro, 0]}>
      {posiciones.map((px, i) => (
        <group key={i} ref={(g) => { hojas.current[i] = g; }} position={[px, 0, corrediza === null ? 0 : adentro * 0.075]} rotation={[0, i ? Math.PI : 0, 0]}>
          <mesh geometry={geometria} material={herreriaMaterial} castShadow />
          <mesh position={[w / 2, alto / 2, 0]} material={vidrioMaterial}>
            <boxGeometry args={[w - 0.08, alto - 0.08, 0.015]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const PUERTAS = MUROS.flatMap((muro) =>
  muro.vanos.filter((v) => v.tipo === 'puerta' || hojaCorrediza(v) !== null).map((vano) => ({ muro, vano })),
);

/** Puertas y ventanales que se abren al acercarse caminando. */
export const Puertas = () => PUERTAS.map(({ muro, vano }, i) => <Puerta key={i} muro={muro} vano={vano} />);

export default Puertas;
