import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { crearLosas, crearMuros } from '../casa/geometrias';
import { MUROS, PRETILES } from '../casa/plano';
import { jugador } from '../recorrido/estado';
import { unir } from '../render3d/geometrias';
import { PRODUCTOS } from './catalogo';
import { MARCADORES } from './ubicaciones';

const CERCA = 9; // Al caminar solo se ven los de alrededor

// Copia simple de muros y losas, que no se dibuja: sirve para saber qué marcadores quedan tapados
// sin revisar los cientos de miles de triángulos de la escena. Los vanos sí dejan ver.
const pantalla = new THREE.Mesh(
  unir([crearMuros([...MUROS, ...PRETILES]), ...crearLosas()]),
  new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
);
pantalla.updateMatrixWorld();

const PUNTOS = MARCADORES.map(({ punto, normal }) => ({ punto: new THREE.Vector3(...punto), normal: new THREE.Vector3(...normal) }));
const rayo = new THREE.Raycaster();
const direccion = new THREE.Vector3();

const seVe = (i: number, ojo: THREE.Vector3) => {
  const { punto, normal } = PUNTOS[i];
  direccion.copy(punto).sub(ojo);
  const distancia = direccion.length();
  if (direccion.dot(normal) >= 0 || (jugador.activo && distancia > CERCA)) return false;
  rayo.set(ojo, direccion.divideScalar(distancia));
  rayo.far = distancia - 0.06;
  return rayo.intersectObject(pantalla).length === 0;
};

interface MarcadoresProps {
  elegido: number | null;
  onElegir: (i: number) => void;
}

/** Puntos sobre la casa que abren la tarjeta del producto que se usó ahí. */
export const Marcadores = ({ elegido, onElegir }: MarcadoresProps) => {
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const cuadro = useRef(0);

  useFrame(({ camera }) => {
    // Se revisan por turnos, una tercera parte en cada cuadro
    const turno = cuadro.current++ % 3;
    botones.current.forEach((boton, i) => {
      if (boton && i % 3 === turno) boton.style.visibility = seVe(i, camera.position) ? 'visible' : 'hidden';
    });
  });

  return MARCADORES.map(({ producto, zona, punto }, i) => {
    const { nombre } = PRODUCTOS[producto];
    const activo = i === elegido;
    return (
      <Html key={producto} position={punto} center zIndexRange={[5, 1]}>
        <button
          ref={(b) => { botones.current[i] = b; }}
          type="button"
          aria-label={`${nombre}: ${zona}`}
          aria-pressed={activo}
          style={{ visibility: 'hidden' }}
          onPointerDown={(e) => e.stopPropagation()} // Que no gire la cámara
          onClick={() => onElegir(i)}
          className="group relative flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
        >
          {!activo && <span className="absolute h-7 w-7 rounded-full bg-[#EE7624]/60 motion-safe:animate-ping" />}
          <span className={`relative rounded-full border-2 border-white shadow-lg transition-transform group-hover:scale-125 ${activo ? 'h-7 w-7 bg-[#008000]' : 'h-5 w-5 bg-[#EE7624]'}`} />
          <span className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded-md bg-black/80 px-2 py-1 text-xs font-medium text-white group-hover:block group-focus-visible:block">
            {nombre}
          </span>
        </button>
      </Html>
    );
  });
};

export default Marcadores;
