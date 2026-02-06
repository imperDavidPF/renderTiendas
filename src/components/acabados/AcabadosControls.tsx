import { useState } from 'react';
import { Eye, Home, Move3D, User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize } from 'lucide-react';

interface ControlsProps {
  viewMode: 'orbit' | 'firstPerson';
  onViewChange: (mode: 'orbit' | 'firstPerson') => void;
  onPresetView: (preset: string) => void;
}

export const AcabadoControls = ({ viewMode, onViewChange, onPresetView }: ControlsProps) => {
  const [showInfo, setShowInfo] = useState(true);

  return (
    <>
      {/* Info Panel */}
      {showInfo && (
        <div className="info-panel animate-fade-in ">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-foreground">Casa en Obra Negra</h2>
            <button 
              onClick={() => setShowInfo(false)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              ×
            </button>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Visualización 3D interactiva de una casa de dos plantas en construcción.
          </p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Move3D className="w-4 h-4" />
              <span>Arrastra para rotar</span>
            </div>
            <div className="flex items-center gap-2">
              <Maximize className="w-4 h-4" />
              <span>Scroll para zoom</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>Click derecho para mover</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Control Panel */}
      <div className="control-panel animate-fade-in">
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <button
              onClick={() => onViewChange('orbit')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'orbit' 
                  ? 'bg-accent text-accent-foreground' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">360°</span>
            </button>
            <button
              onClick={() => onViewChange('firstPerson')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'firstPerson' 
                  ? 'bg-accent text-accent-foreground' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Interior</span>
            </button>
          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-border" />

          {/* Preset Views */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPresetView('front')}
              className="control-button-secondary flex items-center gap-1"
              title="Vista frontal"
            >
              <ArrowUp className="w-4 h-4" />
              <span className="hidden sm:inline">Frente</span>
            </button>
            <button
              onClick={() => onPresetView('back')}
              className="control-button-secondary flex items-center gap-1"
              title="Vista trasera"
            >
              <ArrowDown className="w-4 h-4" />
              <span className="hidden sm:inline">Atrás</span>
            </button>
            <button
              onClick={() => onPresetView('left')}
              className="control-button-secondary flex items-center gap-1"
              title="Vista izquierda"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPresetView('right')}
              className="control-button-secondary flex items-center gap-1"
              title="Vista derecha"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPresetView('top')}
              className="control-button-secondary flex items-center gap-1"
              title="Vista superior"
            >
              <Maximize className="w-4 h-4" />
              <span className="hidden sm:inline">Planta</span>
            </button>
          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-border" />

          {/* Interior Access */}
          <button
            onClick={() => onPresetView('interior')}
            className="control-button-primary flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Entrar</span>
          </button>
        </div>
      </div>

      {/* Mini info button if info panel is hidden */}
      {!showInfo && (
        <button
          onClick={() => setShowInfo(true)}
          className="absolute top-6 left-6 bg-card/90 backdrop-blur-md rounded-full p-3 shadow-lg border border-border hover:bg-card transition-colors"
        >
          <Eye className="w-5 h-5 text-foreground" />
        </button>
      )}
    </>
  );
};

export default AcabadoControls;