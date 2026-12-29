import { useLayoutEffect, useRef, type ComponentRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Caminar } from '../recorrido/Caminar';
import type { Etapa } from '../recorrido/lugares';
import type { Vista } from './vistas';

const Orbita = ({ vista }: { vista: Exclude<Vista, { lugar: unknown }> }) => {
  const camara = useRef<ComponentRef<typeof PerspectiveCamera>>(null);
  const controles = useRef<ComponentRef<typeof OrbitControls>>(null);
  const activa = useThree((s) => s.camera); // Los controles se recrean si cambia la cámara

  useLayoutEffect(() => {
    camara.current?.position.set(...vista.posicion);
    controles.current?.target.set(...vista.objetivo);
    controles.current?.update();
  }, [vista, activa]);

  return (
    <>
      <PerspectiveCamera ref={camara} makeDefault fov={50} />
      <OrbitControls ref={controles} minDistance={5} maxDistance={50} maxPolarAngle={Math.PI / 2 - 0.05} />
    </>
  );
};

export const Camara = ({ vista, etapa }: { vista: Vista; etapa: Etapa }) =>
  'lugar' in vista ? <Caminar etapa={etapa} lugar={vista.lugar} /> : <Orbita vista={vista} />;

export default Camara;
