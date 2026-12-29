import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import House from './House';
import { Terreno } from '../piscina/Terreno';
import { PiscinaObraGris } from '../piscina/PiscinaObraGris';
import { VASO } from '../piscina/medidas';
import { ControlesEscena } from '../recorrido/ControlesEscena';
import { Camara } from '../render3d/Camara';
import { useVista } from '../render3d/vistas';
import { Effects } from '../render3d/Effects';
import { SceneLighting } from '../render3d/SceneLighting';
import { crearPBR, sinRepeticion } from '../render3d/materials';

const dirtMaterial = sinRepeticion(crearPBR('brown_mud_dry', 3), 0.8);

const LoadingScreen = () => (
  <Html center>
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-white text-lg font-medium">Cargando modelo 3D...</p>
    </div>
  </Html>
);

export const Scene = () => {
  const { vista, ver, caminar } = useVista();

  return (
    <div className="relative w-full h-screen bg-gray-900">
      <Canvas shadows="percentage" dpr={[1, 1.5]} className="w-full h-full">
        <Suspense fallback={<LoadingScreen />}>
          <Camara vista={vista} etapa="obraGris" />
          <SceneLighting />
          <Terreno material={dirtMaterial} y={-0.01} hueco={VASO} />
          <House />
          <PiscinaObraGris />
          <Effects />
        </Suspense>
      </Canvas>

      <ControlesEscena vista={vista} ver={ver} caminar={caminar} />
    </div>
  );
};

export default Scene;
