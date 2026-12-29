import { useState } from 'react';
import { ChevronDown, Eye, EyeOff, PaintBucket } from 'lucide-react';
import { PRODUCTOS } from './catalogo';
import { MARCADORES } from './ubicaciones';

interface ListaProps {
  visibles: boolean;
  onVisibles: (si: boolean) => void;
  elegido: number | null;
  onIr: (i: number) => void;
}

/** Botón con la lista de productos: lleva a cada uno y muestra u oculta los marcadores. */
export const ListaProductos = ({ visibles, onVisibles, elegido, onIr }: ListaProps) => {
  const [abierta, setAbierta] = useState(false);

  return (
    <div className="absolute left-3 top-32 z-10 w-64 text-white lg:top-3">
      <button
        type="button"
        aria-expanded={abierta}
        onClick={() => setAbierta(!abierta)}
        className="flex items-center gap-2 rounded-xl bg-black/70 px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-colors hover:bg-black/85"
      >
        <PaintBucket className="h-4 w-4" /> Productos
        <ChevronDown className={`h-4 w-4 transition-transform ${abierta ? 'rotate-180' : ''}`} />
      </button>
      {abierta && (
        <div className="mt-2 rounded-xl bg-black/75 p-2 shadow-2xl backdrop-blur-md">
          <button type="button" onClick={() => onVisibles(!visibles)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/15">
            {visibles ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {visibles ? 'Ocultar marcadores' : 'Mostrar marcadores'}
          </button>
          <ul className="mt-1 max-h-[45vh] overflow-y-auto border-t border-white/15 pt-1">
            {MARCADORES.map(({ producto, zona }, i) => (
              <li key={producto}>
                <button
                  type="button"
                  onClick={() => {
                    setAbierta(false);
                    onIr(i);
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left hover:bg-white/15 ${i === elegido ? 'bg-white/20' : ''}`}
                >
                  <span className="block text-sm font-medium">{PRODUCTOS[producto].nombre}</span>
                  <span className="block text-xs text-white/70">{zona}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ListaProductos;
