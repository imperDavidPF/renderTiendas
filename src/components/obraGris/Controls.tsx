import { useState } from 'react';
import { Eye, Home, Move3D, User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize } from 'lucide-react';

interface ControlsProps {
  viewMode: 'orbit' | 'firstPerson';
  onViewChange: (mode: 'orbit' | 'firstPerson') => void;
  onPresetView: (preset: string) => void;
}

export const Controls = ({ viewMode, onViewChange, onPresetView }: ControlsProps) => {
  const [showInfo, setShowInfo] = useState(true);

  const controlButtonStyle = "px-3 py-2 rounded-lg transition-all duration-200 font-medium flex items-center gap-2";
  const controlButtonSecondary = "px-3 py-2 bg-gray-800/80 hover:bg-gray-700/80 text-white rounded-lg transition-all duration-200 flex items-center gap-2";
  const controlButtonPrimary = "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 flex items-center gap-2 font-medium";

  return (
    <>
      {/* Info Panel */}
      {showInfo && (
        <div className="absolute bottom-38 right-2 bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-2xl border border-gray-200 max-w-xs z-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-800">Casa en Obra Gris</h2>
            <button 
              onClick={() => setShowInfo(false)}
              className="text-gray-500 hover:text-gray-700 transition-colors text-xl"
            >
              ×
            </button>
          </div>
        


          <div className="space-y-2 text-xs text-gray-500">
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
      <div className="absolute top-3 left-100 transform -translate-x-1/2 bg-black/70 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-gray-700/50 z-10">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-gray-800/50 rounded-xl p-1">
            <button
              onClick={() => onViewChange('orbit')}
              className={`${controlButtonStyle} ${viewMode === 'orbit' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-700'}`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">360°</span>
            </button>
            <button
              onClick={() => onViewChange('firstPerson')}
              className={`${controlButtonStyle} ${viewMode === 'firstPerson' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-700'}`}
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Interior</span>
            </button>
          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-gray-600" />

          {/* Preset Views */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPresetView('front')}
              className={controlButtonSecondary}
              title="Vista frontal"
            >
              <ArrowUp className="w-4 h-4" />
              <span className="hidden sm:inline">Frente</span>
            </button>
            <button
              onClick={() => onPresetView('back')}
              className={controlButtonSecondary}
              title="Vista trasera"
            >
              <ArrowDown className="w-4 h-4" />
              <span className="hidden sm:inline">Atrás</span>
            </button>
            <button
              onClick={() => onPresetView('left')}
              className={controlButtonSecondary}
              title="Vista izquierda"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPresetView('right')}
              className={controlButtonSecondary}
              title="Vista derecha"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPresetView('top')}
              className={controlButtonSecondary}
              title="Vista superior"
            >
              <Maximize className="w-4 h-4" />
              <span className="hidden sm:inline">Planta</span>
            </button>
          </div>

          {/* Separator */}
          <div className="w-px h-8 bg-gray-600" />

          {/* Interior Access */}
          <button
            onClick={() => onPresetView('interior')}
            className={controlButtonPrimary}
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
          className="absolute top-6 left-6 bg-white/90 backdrop-blur-md rounded-full p-3 shadow-lg border border-gray-200 hover:bg-white transition-colors z-10"
        >
          <Eye className="w-5 h-5 text-gray-800" />
        </button>
      )}
    </>
  );
};

export default Controls;
