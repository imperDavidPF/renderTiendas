import { useEffect, useRef } from 'react';
import { ExternalLink, ImageIcon, MapPin, X } from 'lucide-react';
import { PRODUCTOS, type Producto } from './catalogo';
import type { Marcador } from './ubicaciones';

/** Tarjeta con la información del producto; de lado en computadora y abajo en celular. */
export const FichaProducto = ({ marcador, onCerrar }: { marcador: Marcador; onCerrar: () => void }) => {
  const tarjeta = useRef<HTMLDivElement>(null);
  const contenido = useRef<HTMLDivElement>(null);
  const producto: Producto = PRODUCTOS[marcador.producto];

  useEffect(() => {
    tarjeta.current?.focus({ preventScroll: true });
    contenido.current?.scrollTo(0, 0);
    tarjeta.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [marcador]);

  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation(); // El primer Esc cierra la tarjeta; el siguiente sale del recorrido
      onCerrar();
    };
    window.addEventListener('keydown', alPresionar, true);
    return () => window.removeEventListener('keydown', alPresionar, true);
  }, [onCerrar]);

  const secciones = [
    ['¿Qué es?', producto.queEs],
    ['¿Para qué se usa?', producto.uso],
    ['¿Cómo funciona?', producto.funciona],
    ['Ventajas', producto.ventajas],
    ['Presentaciones', producto.presentaciones],
  ] as const;

  return (
    <div
      ref={tarjeta}
      role="dialog"
      aria-labelledby="titulo-producto"
      tabIndex={-1}
      className="absolute inset-x-3 bottom-3 z-20 flex max-h-[44%] flex-col overflow-hidden rounded-2xl bg-white text-gray-800 shadow-2xl outline-none md:inset-x-auto md:bottom-auto md:right-6 md:top-28 md:max-h-[calc(100%-9rem)] md:w-80"
    >
      <button type="button" aria-label="Cerrar" onClick={onCerrar} className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80">
        <X className="h-5 w-5" />
      </button>
      <div ref={contenido} className="min-h-0 overflow-y-auto">
        {producto.foto ? (
          <img src={producto.foto} alt={`Envase de ${producto.nombre}`} className="h-28 w-full border-b border-gray-100 object-contain p-3 md:h-44" />
        ) : (
          <div className="flex h-20 w-full items-center justify-center gap-2 bg-gray-100 text-sm text-gray-500 md:h-40">
            <ImageIcon className="h-5 w-5" /> Foto del producto
          </div>
        )}
        <div className="space-y-3 p-5">
          <div>
            <p className="text-sm font-medium text-[#008000]">{producto.tipo}</p>
            <h3 id="titulo-producto" className="text-xl font-bold leading-tight">{producto.nombre}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
              <MapPin className="h-4 w-4 shrink-0 text-[#EE7624]" /> {marcador.zona}
            </p>
          </div>
          {secciones.map(([titulo, texto]) => texto && (
            <div key={titulo}>
              <h4 className="text-sm font-semibold">{titulo}</h4>
              {typeof texto === 'string' ? (
                <p className="text-sm leading-relaxed text-gray-600">{texto}</p>
              ) : (
                <ul className="list-disc space-y-0.5 pl-5 text-sm leading-relaxed text-gray-600 marker:text-[#EE7624]">
                  {texto.map((ventaja) => <li key={ventaja}>{ventaja}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-gray-100 p-3">
        <a href={producto.enlace} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-[#008000] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#006600]">
          Ver en imperquimia.mx <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};

export default FichaProducto;
