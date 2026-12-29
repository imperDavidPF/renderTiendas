import React from 'react';
import { SceneNavigator } from './SceneNavigator';

// Cada etapa se descarga (código y texturas) solo cuando se abre
const ObraNegraScene = React.lazy(() => import('../obraNegra/Scene'));
const ObraGrisScene = React.lazy(() => import('../obraGris/Scene'));
const AcabadosScene = React.lazy(() => import('../acabados/AcabadosScene'));

interface SceneContainerProps {
  height?: string;
}

export const SceneContainer = ({ height = "500px" }: SceneContainerProps) => {
  const [activeScene, setActiveScene] = React.useState<'obraNegra' | 'obraGris' | 'acabados'>('obraNegra');

  return (
    <div className="w-full  overflow-hidden border border-border shadow-2xl bg-background">
      {/* Header con navegación */}
      <div className="px-4 py-3 border-b border-border bg-gradient-to-right from-background to-secondary/20">
        <SceneNavigator 
          activeScene={activeScene} 
          onSceneChange={setActiveScene} 
        />
        
        
      </div>

      {/* Contenedor de la escena */}
      <div 
        className="relative"
        style={{ height }}
      >

        <React.Suspense
          fallback={
            <div className="flex h-screen items-center justify-center text-muted-foreground">
              Cargando modelo 3D...
            </div>
          }
        >
          {activeScene === 'obraNegra' && <ObraNegraScene />}
          {activeScene === 'obraGris' && <ObraGrisScene />}
          {activeScene === 'acabados' && <AcabadosScene />}
        </React.Suspense>
        
      </div>
    </div>
  );
};

export default SceneContainer;