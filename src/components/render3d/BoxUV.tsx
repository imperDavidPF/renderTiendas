import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { uvEnMetros } from './geometrias';

/** Caja con UV en metros, para que las texturas no se estiren. */
export const BoxUV = ({ args: [w, h, d] }: { args: [number, number, number] }) => {
  const ref = useRef<THREE.BoxGeometry>(null);

  useLayoutEffect(() => {
    if (ref.current) uvEnMetros(ref.current, w, h, d);
  }, [w, h, d]);

  return <boxGeometry ref={ref} args={[w, h, d]} />;
};

export default BoxUV;
