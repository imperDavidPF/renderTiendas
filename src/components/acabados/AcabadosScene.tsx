import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Suspense, useCallback, useState } from 'react';

import FinishedHouse from './FinishedHouse';
import { Terreno } from '../piscina/Terreno';
import { PiscinaAcabada } from '../piscina/PiscinaAcabada';
import { VASO } from '../piscina/medidas';
import { FichaProducto } from '../productos/FichaProducto';
import { ListaProductos } from '../productos/ListaProductos';
import { Marcadores } from '../productos/Marcadores';
import { MARCADORES } from '../productos/ubicaciones';
import { ControlesEscena } from '../recorrido/ControlesEscena';
import { Camara } from '../render3d/Camara';
import { useVista, type Vista } from '../render3d/vistas';
import { Effects } from '../render3d/Effects';
import { SceneLighting } from '../render3d/SceneLighting';
import { crearPBR, sinRepeticion } from '../render3d/materials';

const grassMaterial = sinRepeticion(crearPBR('leafy_grass', 3, { color: 0x9fd08c }), 0.8);

const LoadingScreen = () => (
  <Html center>
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-foreground text-lg font-medium">Cargando modelo 3D...</p>
    </div>
  </Html>
);

const Ground = () => (
  <Terreno material={grassMaterial} y={-0.01} hueco={VASO} />
);

const SceneContent = ({ vista }: { vista: Vista }) => (
  <>
    <Camara vista={vista} etapa="acabados" />
    <SceneLighting />
    <Ground />
    <FinishedHouse />
    <PiscinaAcabada />
    <Effects />
  </>
);

export const AcabadosScene = () => {
  const { vista, ver, caminar, irA } = useVista();
  const [elegido, setElegido] = useState<number | null>(null);
  const [visibles, setVisibles] = useState(true);
  const cerrar = useCallback(() => setElegido(null), []);
  const irAProducto = (i: number) => {
    setVisibles(true);
    setElegido(i);
    irA(MARCADORES[i].vista);
  };

  return (
    <div className="relative w-full h-screen bg-background">
      <Canvas shadows="percentage" dpr={[1, 1.5]} className="w-full h-full">
        <Suspense fallback={<LoadingScreen />}>
          <SceneContent vista={vista} />
          {visibles && <Marcadores elegido={elegido} onElegir={setElegido} />}
        </Suspense>
      </Canvas>
      
      <ControlesEscena vista={vista} ver={ver} caminar={caminar} sinAyuda={elegido !== null} />
      <ListaProductos visibles={visibles} onVisibles={setVisibles} elegido={elegido} onIr={irAProducto} />
      {elegido !== null && <FichaProducto marcador={MARCADORES[elegido]} onCerrar={cerrar} />}
    </div>
  );
};

export default AcabadosScene;