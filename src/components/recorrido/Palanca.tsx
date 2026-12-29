import { useEffect, useRef, type PointerEvent } from 'react';
import { palanca } from './estado';

const ALCANCE = 44; // px

/** Palanca para caminar con el pulgar. */
export const Palanca = () => {
  const perilla = useRef<HTMLDivElement>(null);
  const dedo = useRef<number | null>(null);

  const poner = (x: number, y: number) => {
    Object.assign(palanca, { x, y: -y });
    if (perilla.current) perilla.current.style.transform = `translate(${x * ALCANCE}px, ${y * ALCANCE}px)`;
  };
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== dedo.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const [dx, dy] = [(e.clientX - r.left - r.width / 2) / ALCANCE, (e.clientY - r.top - r.height / 2) / ALCANCE];
    const largo = Math.max(1, Math.hypot(dx, dy));
    poner(dx / largo, dy / largo);
  };
  const soltar = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== dedo.current) return;
    dedo.current = null;
    poner(0, 0);
  };
  useEffect(() => () => void Object.assign(palanca, { x: 0, y: 0 }), []);

  return (
    <div
      role="application"
      aria-label="Palanca para caminar"
      className="absolute bottom-6 left-6 z-10 flex h-32 w-32 touch-none select-none items-center justify-center rounded-full border-2 border-white/60 bg-black/30 backdrop-blur-sm"
      onPointerDown={(e) => {
        if (dedo.current !== null) return;
        dedo.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        mover(e);
      }}
      onPointerMove={mover}
      onPointerUp={soltar}
      onPointerCancel={soltar}
    >
      <div ref={perilla} className="pointer-events-none h-14 w-14 rounded-full bg-white/90 shadow-lg" />
    </div>
  );
};

export default Palanca;
