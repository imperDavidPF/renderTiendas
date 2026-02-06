import React from 'react';
import ObraNegraScene from '../obraNegra/Scene';
import ObraGrisScene from '../obraGris/Scene';
import { SceneNavigator } from './SceneNavigator';
import AcabadosScene from '../acabados/AcabadosScene';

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

        {
          activeScene === 'obraNegra' ? (
            <ObraNegraScene/>
          ) : activeScene === 'obraGris' ? (
            <ObraGrisScene/>
          ): activeScene === 'acabados' ? (
            <AcabadosScene/>
          ) : ''
        }
        
      </div>
    </div>
  );
};

export default SceneContainer;