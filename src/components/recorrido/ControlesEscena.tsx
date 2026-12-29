import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Footprints, HelpCircle, Map as Plano, Maximize, Rotate3d, X } from 'lucide-react';
import type { NombreExterior, Vista } from '../render3d/vistas';
import { LUGARES, type NombreLugar } from './lugares';
import { Palanca } from './Palanca';

interface ControlesProps {
  vista: Vista;
  ver: (nombre: NombreExterior) => void;
  caminar: (nombre: NombreLugar) => void;
  /** Esconde la ayuda mientras hay otra tarjeta abierta */
  sinAyuda?: boolean;
}

const EXTERIORES: { nombre: NombreExterior; texto: string; icono: ReactNode }[] = [
  { nombre: 'front', texto: 'Frente', icono: <ArrowUp className="h-4 w-4" /> },
  { nombre: 'back', texto: 'Atrás', icono: <ArrowDown className="h-4 w-4" /> },
  { nombre: 'left', texto: 'Izquierda', icono: <ArrowLeft className="h-4 w-4" /> },
  { nombre: 'right', texto: 'Derecha', icono: <ArrowRight className="h-4 w-4" /> },
  { nombre: 'top', texto: 'Planta', icono: <Plano className="h-4 w-4" /> },
];

const hayPantallaTactil = window.matchMedia('(any-pointer: coarse)').matches;

const AYUDA = {
  caminar: hayPantallaTactil
    ? ['Usa la palanca para avanzar', 'Desliza el dedo para voltear', 'Toca el piso para ir a ese punto']
    : ['Haz clic en el piso para ir a ese punto', 'Arrastra para voltear', 'W A S D o flechas para caminar; Shift, más rápido', 'Esc para salir'],
  orbita: hayPantallaTactil
    ? ['Desliza un dedo para girar', 'Pellizca para acercarte']
    : ['Arrastra para girar', 'Rueda del ratón para acercarte', 'Clic derecho para desplazar'],
};

const boton = 'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-white';
const suave = `${boton} text-white/85 hover:bg-white/15 hover:text-white`;
const redondo = 'flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black/85';

/** Controles de las tres etapas: girar alrededor de la casa o recorrerla a pie. */
export const ControlesEscena = ({ vista, ver, caminar, sinAyuda = false }: ControlesProps) => {
  const raiz = useRef<HTMLDivElement>(null);
  const [ayuda, setAyuda] = useState(true);
  const aPie = 'lugar' in vista;
  const actual = aPie ? vista.lugar.nombre : null;

  const entrar = (nombre: NombreLugar) => {
    // La escena ocupa toda la pantalla: se acomoda para que se vean los controles de abajo
    if (!aPie) {
      raiz.current?.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setAyuda(true);
    }
    caminar(nombre);
  };

  const verRef = useRef(ver);
  useEffect(() => {
    verRef.current = ver;
  });
  useEffect(() => {
    if (!aPie) return;
    const salir = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) verRef.current('reset');
    };
    window.addEventListener('keydown', salir);
    return () => window.removeEventListener('keydown', salir);
  }, [aPie]);

  const pantallaCompleta = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void raiz.current?.parentElement?.requestFullscreen?.();
  };

  return (
    <div ref={raiz} className="contents">
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex justify-center">
        <div className="pointer-events-auto flex max-w-full flex-col gap-2 rounded-2xl bg-black/70 p-2 shadow-2xl backdrop-blur-md">
          <div className="flex justify-center gap-1">
            <button type="button" aria-pressed={!aPie} onClick={() => ver('reset')} className={!aPie ? `${boton} bg-[#008000] text-white` : suave}>
              <Rotate3d className="h-4 w-4" /> Vista 360°
            </button>
            <button type="button" aria-pressed={aPie} onClick={() => entrar('entrada')} className={aPie ? `${boton} bg-[#008000] text-white` : `${boton} bg-[#EE7624] text-white hover:bg-[#d96616]`}>
              <Footprints className="h-4 w-4" /> Caminar
            </button>
          </div>
          <div className="flex gap-1 overflow-x-auto border-t border-white/15 pt-2" role="group" aria-label={aPie ? 'Ir a un lugar de la casa' : 'Vistas predefinidas'}>
            {aPie
              ? (Object.keys(LUGARES) as NombreLugar[]).map((nombre) => (
                  <button key={nombre} type="button" onClick={() => entrar(nombre)} className={actual === LUGARES[nombre].nombre ? `${boton} bg-white/20 text-white` : suave}>
                    {LUGARES[nombre].nombre}
                  </button>
                ))
              : EXTERIORES.map(({ nombre, texto, icono }) => (
                  <button key={nombre} type="button" onClick={() => ver(nombre)} className={suave}>
                    {icono} {texto}
                  </button>
                ))}
          </div>
        </div>
      </div>

      {aPie && hayPantallaTactil && <Palanca />}

      <div className="absolute bottom-6 right-6 z-10 flex flex-col items-end gap-3">
        {ayuda && !sinAyuda && (
          <div className={`flex max-w-72 items-start gap-3 rounded-xl bg-black/70 p-4 text-sm text-white shadow-2xl backdrop-blur-md ${aPie && hayPantallaTactil ? 'mb-24' : ''}`}>
            <ul className="space-y-1.5">
              {AYUDA[aPie ? 'caminar' : 'orbita'].map((texto) => <li key={texto}>{texto}</li>)}
            </ul>
            <button type="button" aria-label="Cerrar ayuda" onClick={() => setAyuda(false)} className="text-white/70 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex gap-2">
          {!ayuda && (
            <button type="button" aria-label="Mostrar ayuda" title="Ayuda" onClick={() => setAyuda(true)} className={redondo}>
              <HelpCircle className="h-5 w-5" />
            </button>
          )}
          {document.fullscreenEnabled && (
            <button type="button" aria-label="Pantalla completa" title="Pantalla completa" onClick={pantallaCompleta} className={redondo}>
              <Maximize className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ControlesEscena;
