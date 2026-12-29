import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { crearMundo, type Posicion } from './colisiones';
import { jugador, palanca } from './estado';
import { OJOS, type Etapa, type Lugar } from './lugares';

const PASO = 2.6; // m/s
const CARRERA = 5;
const GIRO = 1.9; // rad/s con las flechas
const ALCANCE = 30; // Hasta dónde se puede mandar con un clic

// Por posición física de la tecla, para que sirva en cualquier distribución de teclado
const TECLAS: Record<string, 'adelante' | 'atras' | 'izquierda' | 'derecha' | 'girarIzq' | 'girarDer' | 'correr'> = {
  KeyW: 'adelante', ArrowUp: 'adelante', KeyS: 'atras', ArrowDown: 'atras', KeyA: 'izquierda', KeyD: 'derecha',
  KeyQ: 'girarIzq', ArrowLeft: 'girarIzq', KeyE: 'girarDer', ArrowRight: 'girarDer', ShiftLeft: 'correr', ShiftRight: 'correr',
};

const marcaMaterial = new THREE.MeshBasicMaterial({ color: 0xee7624, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });

const esOpaco = (o: THREE.Object3D) => {
  const material = (o as THREE.Mesh).material;
  return !!material && !(Array.isArray(material) ? material[0] : material).transparent;
};

/** Cámara a la altura de los ojos: teclado, palanca o clic en el piso para avanzar; arrastrar para voltear. */
export const Caminar = ({ etapa, lugar }: { etapa: Etapa; lugar: Lugar }) => {
  const camara = useRef<ComponentRef<typeof PerspectiveCamera>>(null);
  const marca = useRef<THREE.Mesh>(null);
  const mundo = useMemo(() => crearMundo(etapa), [etapa]);
  const lienzo = useThree((s) => s.gl.domElement);
  const escena = useThree((s) => s.scene);

  const estado = useRef({
    pies: { x: 0, y: 0, z: 0 } as Posicion,
    ojos: 0,
    rumbo: 0,
    cabeceo: 0,
    vel: new THREE.Vector2(),
    destino: null as { x: number; z: number; atorado: number } | null,
    teclas: new Set<string>(),
  });

  useLayoutEffect(() => {
    const e = estado.current;
    e.pies = mundo.mover({ x: lugar.x, y: lugar.y, z: lugar.z }, 0, 0);
    e.ojos = e.pies.y + OJOS;
    e.rumbo = lugar.rumbo;
    e.cabeceo = lugar.cabeceo ?? 0;
    e.destino = null;
    e.vel.set(0, 0);
    Object.assign(jugador, e.pies, { activo: true });
    return () => {
      jugador.activo = false;
    };
  }, [mundo, lugar]);

  useEffect(() => {
    const e = estado.current;
    const enPantalla = () => {
      const r = lienzo.getBoundingClientRect();
      return r.top < innerHeight / 2 && r.bottom > innerHeight / 2;
    };
    const alPresionar = (ev: KeyboardEvent) => {
      if (!TECLAS[ev.code] || ev.ctrlKey || ev.metaKey || ev.altKey || !enPantalla()) return;
      if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, select, [contenteditable]')) return;
      ev.preventDefault(); // Que las flechas no desplacen la página
      e.teclas.add(ev.code);
      e.destino = null;
    };
    const alSoltar = (ev: KeyboardEvent) => e.teclas.delete(ev.code);
    const soltarTodo = () => e.teclas.clear();

    let dedo: { id: number; x: number; y: number; recorrido: number; inicio: number } | null = null;
    const alTocar = (ev: PointerEvent) => {
      if (dedo || ev.button !== 0) return;
      dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, recorrido: 0, inicio: performance.now() };
      lienzo.setPointerCapture(ev.pointerId);
      lienzo.style.setProperty('cursor', 'grabbing');
    };
    const alArrastrar = (ev: PointerEvent) => {
      if (ev.pointerId !== dedo?.id) return;
      const [dx, dy] = [ev.clientX - dedo.x, ev.clientY - dedo.y];
      Object.assign(dedo, { x: ev.clientX, y: ev.clientY, recorrido: dedo.recorrido + Math.abs(dx) + Math.abs(dy) });
      // Se jala la vista, como en los mapas de calle
      const porPixel = 2.2 / lienzo.clientHeight;
      e.rumbo += dx * porPixel;
      e.cabeceo = THREE.MathUtils.clamp(e.cabeceo + dy * porPixel, -1.25, 1.25);
    };
    const rayo = new THREE.Raycaster();
    rayo.far = ALCANCE;
    const alLevantar = (ev: PointerEvent) => {
      if (ev.pointerId !== dedo?.id) return;
      const fueClic = ev.type === 'pointerup' && dedo.recorrido < 8 && performance.now() - dedo.inicio < 500;
      dedo = null;
      lienzo.style.setProperty('cursor', 'grab');
      if (!fueClic || !camara.current) return;
      const r = lienzo.getBoundingClientRect();
      rayo.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), camara.current);
      const toque = rayo.intersectObjects(escena.children, true).find((h) => esOpaco(h.object));
      if (!toque || toque.point.y > e.ojos + 0.8) return;
      e.destino = { x: toque.point.x, z: toque.point.z, atorado: 0 };
      marca.current?.position.set(toque.point.x, toque.point.y + 0.03, toque.point.z);
    };
    const alRodar = (ev: WheelEvent) => {
      if (ev.ctrlKey) return;
      ev.preventDefault();
      e.destino = null;
      e.vel.y = THREE.MathUtils.clamp(e.vel.y - Math.sign(ev.deltaY) * 1.6, -CARRERA, CARRERA);
    };

    const { cursor, touchAction } = lienzo.style;
    lienzo.style.setProperty('cursor', 'grab');
    lienzo.style.setProperty('touch-action', 'none');
    window.addEventListener('keydown', alPresionar);
    window.addEventListener('keyup', alSoltar);
    window.addEventListener('blur', soltarTodo);
    lienzo.addEventListener('pointerdown', alTocar);
    lienzo.addEventListener('pointermove', alArrastrar);
    lienzo.addEventListener('pointerup', alLevantar);
    lienzo.addEventListener('pointercancel', alLevantar);
    lienzo.addEventListener('wheel', alRodar, { passive: false });
    return () => {
      soltarTodo();
      Object.assign(lienzo.style, { cursor, touchAction });
      window.removeEventListener('keydown', alPresionar);
      window.removeEventListener('keyup', alSoltar);
      window.removeEventListener('blur', soltarTodo);
      lienzo.removeEventListener('pointerdown', alTocar);
      lienzo.removeEventListener('pointermove', alArrastrar);
      lienzo.removeEventListener('pointerup', alLevantar);
      lienzo.removeEventListener('pointercancel', alLevantar);
      lienzo.removeEventListener('wheel', alRodar);
    };
  }, [lienzo, escena]);

  useFrame((_, delta) => {
    const e = estado.current;
    const dt = Math.min(delta, 0.1);
    const activas = new Set([...e.teclas].map((t) => TECLAS[t]));
    const eje = (mas: string, menos: string) => Number(activas.has(mas as never)) - Number(activas.has(menos as never));

    e.rumbo += eje('girarIzq', 'girarDer') * GIRO * dt;
    if (palanca.x || palanca.y) e.destino = null;

    // Velocidad deseada respecto a la vista: x a la derecha, y hacia adelante
    const deseada = new THREE.Vector2(eje('derecha', 'izquierda') + palanca.x, eje('adelante', 'atras') + palanca.y);
    if (deseada.length() > 1) deseada.normalize();
    deseada.multiplyScalar(activas.has('correr') ? CARRERA : PASO);
    const [sen, cos] = [Math.sin(e.rumbo), Math.cos(e.rumbo)];

    if (e.destino) {
      const [dx, dz] = [e.destino.x - e.pies.x, e.destino.z - e.pies.z];
      const falta = Math.hypot(dx, dz);
      if (falta < 0.12) e.destino = null;
      else {
        const v = Math.min(PASO * 1.25, falta * 4) / falta;
        deseada.set((dx * cos - dz * sen) * v, (-dx * sen - dz * cos) * v);
      }
    }
    // Arranca y frena suave
    e.vel.lerp(deseada, 1 - Math.exp(-9 * dt));
    if (e.vel.length() < 0.01) e.vel.set(0, 0);

    const antes = { ...e.pies };
    const largo = e.vel.length() * dt;
    if (largo > 0) {
      // En pasos cortos, para no atravesar muros si el equipo va lento
      const partes = Math.ceil(largo / 0.08);
      const mx = ((e.vel.x * cos - e.vel.y * sen) * dt) / partes;
      const mz = ((-e.vel.x * sen - e.vel.y * cos) * dt) / partes;
      for (let i = 0; i < partes; i++) e.pies = mundo.mover(e.pies, mx, mz);
      if (e.destino) {
        const avance = Math.hypot(e.pies.x - antes.x, e.pies.z - antes.z);
        e.destino.atorado = avance < largo * 0.25 ? e.destino.atorado + dt : 0;
        if (e.destino.atorado > 0.5) e.destino = null;
      }
    }
    Object.assign(jugador, e.pies);

    e.ojos = THREE.MathUtils.damp(e.ojos, e.pies.y + OJOS, 10, dt); // Los escalones no brincan
    camara.current?.position.set(e.pies.x, e.ojos, e.pies.z);
    camara.current?.rotation.set(e.cabeceo, e.rumbo, 0, 'YXZ');
    if (marca.current) marca.current.visible = e.destino !== null;
  });

  return (
    <>
      <PerspectiveCamera ref={camara} makeDefault fov={68} near={0.08} />
      <mesh ref={marca} rotation={[-Math.PI / 2, 0, 0]} material={marcaMaterial} visible={false} raycast={() => null}>
        <ringGeometry args={[0.16, 0.24, 40]} />
      </mesh>
    </>
  );
};

export default Caminar;
