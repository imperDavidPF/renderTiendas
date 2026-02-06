import { HardHat, Building, House } from 'lucide-react';

interface SceneNavigatorProps {
  activeScene: 'obraNegra' | 'obraGris' | 'acabados';
  onSceneChange: (scene: 'obraNegra' | 'obraGris' | 'acabados') => void;
}

export const SceneNavigator = ({ activeScene, onSceneChange }: SceneNavigatorProps) => {
  return (
    <div className="flex items-center justify-center gap-2 bg-background/80 backdrop-blur-md rounded-full p-1 border border-border shadow-lg mx-auto w-fit">
      <button
        onClick={() => onSceneChange('obraNegra')}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
          activeScene === 'obraNegra'
            ? 'bg-[#008000] text-primary-foreground shadow-md'
            : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
        }`}
      >
        <HardHat className="w-4 h-4" />
        <span className="font-medium">Obra Negra</span>
      </button>

      <button
        onClick={() => onSceneChange('obraGris')}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
          activeScene === 'obraGris'
            ? 'bg-[#008000] text-primary-foreground shadow-md'
            : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
        }`}
      >
        <Building className="w-4 h-4" />
        <span className="font-medium">Obra Gris</span>
      </button>


      <button
        onClick={() => onSceneChange('acabados')}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
          activeScene === 'acabados'
            ? 'bg-[#008000] text-primary-foreground shadow-md'
            : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
        }`}
      >
        <House className="w-4 h-4" />
        <span className="font-medium">Acabados</span>
      </button>
    </div>

    
  );
};

export default SceneNavigator;