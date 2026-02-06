import { useState } from 'react';
import { Eye, Home, RotateCcw, Move3D, User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize, Layers } from 'lucide-react';

interface ControlsProps {
  viewMode: 'exterior' | 'interior';
  onViewChange: (mode: 'exterior' | 'interior') => void;
  onPresetView: (preset: string) => void;
}

export const Controls = ({ viewMode, onViewChange, onPresetView }: ControlsProps) => {
  const [showInfo, setShowInfo] = useState(true);

  return (
    <>
      {/* Info Panel */}
      {showInfo && (
        <div className="absolute bottom-35 right-20 bg-card/90 backdrop-blur-md rounded-xl p-4 shadow-xl border border-border max-w-xs animate-fade-in z-10">
          <div className="flex items-center justify-between mb-3">
    
            <button 
              onClick={() => setShowInfo(false)}
              className="text-muted-foreground hover:text-foreground transition-colors text-xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Move3D className="w-4 h-4" />
              <span>Arrastra para rotar (1 dedo)</span>
            </div>
            <div className="flex items-center gap-2">
              <Maximize className="w-4 h-4" />
              <span>Pellizca para zoom (2 dedos)</span>
            </div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>Vista cimentación disponible</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Control Panel */}
      <div className="absolute top-2 left-110 transform -translate-x-1/2 bg-card/90 backdrop-blur-md rounded-xl p-3 shadow-xl border border-border animate-fade-in z-10">
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
            <button
              onClick={() => onViewChange('exterior')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'exterior' 
                  ? 'bg-accent text-accent-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Exterior</span>
            </button>
            <button
              onClick={() => onViewChange('interior')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'interior' 
                  ? 'bg-accent text-accent-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Interior</span>
            </button>
          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-border/50" />

          {/* Preset Views */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPresetView('front')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              title="Vista frontal"
            >
              <ArrowUp className="w-4 h-4" />
              <span className="hidden sm:inline">Frente</span>
            </button>
            <button
              onClick={() => onPresetView('back')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              title="Vista trasera"
            >
              <ArrowDown className="w-4 h-4" />
              <span className="hidden sm:inline">Atrás</span>
            </button>
            <button
              onClick={() => onPresetView('left')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              title="Vista izquierda"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Izq.</span>
            </button>
            <button
              onClick={() => onPresetView('right')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              title="Vista derecha"
            >
              <ArrowRight className="w-4 h-4" />
              <span className="hidden sm:inline">Der.</span>
            </button>
            <button
              onClick={() => onPresetView('top')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              title="Vista superior"
            >
              <Maximize className="w-4 h-4" />
              <span className="hidden sm:inline">Planta</span>
            </button>

          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-border/50" />

          {/* Reset View Button */}
          <button
            onClick={() => onPresetView('reset')}
            className="flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium bg-accent/20 text-accent-foreground hover:bg-accent/30 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Mini info button if info panel is hidden */}
      {!showInfo && (
        <button
          onClick={() => setShowInfo(true)}
          className="absolute top-6 left-6 bg-card/90 backdrop-blur-md rounded-full p-3 shadow-lg border border-border hover:bg-card transition-colors z-10"
          title="Mostrar información"
        >
          <Eye className="w-5 h-5 text-foreground" />
        </button>
      )}

      {/* Touch Instructions */}
      <div className="absolute bottom-24 left-6 bg-card/90 backdrop-blur-md rounded-xl p-3 shadow-xl border border-border max-w-xs animate-fade-in z-10">
        

      </div>
    </>
  );
};

export default Controls;