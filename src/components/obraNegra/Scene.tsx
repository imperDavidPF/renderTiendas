import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import House from './House';
import { Terreno } from '../piscina/Terreno';
import { PiscinaObraNegra } from '../piscina/PiscinaObraNegra';
import { EXCAVACION } from '../piscina/medidas';
import { ControlesEscena } from '../recorrido/ControlesEscena';
import { Camara } from '../render3d/Camara';
import { useVista, type Vista } from '../render3d/vistas';
import { Effects } from '../render3d/Effects';
import { SceneLighting } from '../render3d/SceneLighting';
import { crearPBR, sinRepeticion } from '../render3d/materials';

const dirtMaterial = sinRepeticion(crearPBR('brown_mud_dry', 3), 0.8);



// Suelo simple
const Ground = () => (
  <Terreno material={dirtMaterial} y={-0.02} hueco={EXCAVACION} />
);

const SceneContent = ({ vista }: { vista: Vista }) => (
  <>
    <Camara vista={vista} etapa="obraNegra" />
    <SceneLighting />
    <Ground />
    <House />
    <PiscinaObraNegra />
    <Effects />
  </>
);

export const Scene = () => {
  const { vista, ver, caminar } = useVista();

  return (
    <div className="relative w-full h-screen bg-gray-200">
      <Canvas 
        shadows="percentage"
        dpr={[1, 1.5]}
        className="w-full h-full"
      >
        <Suspense fallback={null}>
          <SceneContent vista={vista} />
        </Suspense>
      </Canvas>
      
      <ControlesEscena vista={vista} ver={ver} caminar={caminar} />
    </div>
  );
};

export default Scene;