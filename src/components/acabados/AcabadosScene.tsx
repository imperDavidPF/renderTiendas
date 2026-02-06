import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, Grid, Html } from '@react-three/drei';
import { Suspense, useState, useRef } from 'react';
import { Eye, Home, Move3D, User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize } from 'lucide-react';

import FinishedHouse from './FinishedHouse';

const LoadingScreen = () => (
  <Html center>
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-foreground text-lg font-medium">Cargando modelo 3D...</p>
    </div>
  </Html>
);

const Ground = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
    <planeGeometry args={[100, 100]} />
    <meshStandardMaterial color={0x6b8e6b} roughness={0.95} />
  </mesh>
);

interface SceneContentProps {
  viewMode: 'orbit' | 'firstPerson';
  cameraPosition: [number, number, number];
}

const SceneContent = ({ viewMode, cameraPosition }: SceneContentProps) => {
  const controlsRef = useRef<any>(null);

  return (
    <>
      <PerspectiveCamera 
        makeDefault 
        position={cameraPosition} 
        fov={viewMode === 'firstPerson' ? 75 : 50}
      />
      
      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={viewMode === 'firstPerson' ? 0.5 : 5}
        maxDistance={viewMode === 'firstPerson' ? 8 : 50}
        maxPolarAngle={Math.PI / 2 - 0.1}
        target={viewMode === 'firstPerson' ? [0, 1.5, 0] : [0, 2, 0]}
      />

      {/* Lighting - increased for better visibility */}
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <directionalLight position={[-5, 10, -5]} intensity={0.6} />
      <directionalLight position={[5, 8, -10]} intensity={0.4} />
      <hemisphereLight args={[0xadd8e6, 0x6b8e6b, 0.6]} />

      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={[100, 20, 100]}
        inclination={0.6}
        azimuth={0.25}
      />

      {/* Ground */}
      <Ground />

      {/* Grid helper */}
      <Grid
        position={[0, 0.01, 0]}
        args={[50, 50]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#7a8a9a"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#94a3b3"
        fadeDistance={50}
        fadeStrength={1}
        followCamera={false}
      />

      {/* The House */}
      <FinishedHouse/>
    </>
  );
};

interface ControlsOverlayProps {
  viewMode: 'orbit' | 'firstPerson';
  onViewChange: (mode: 'orbit' | 'firstPerson') => void;
  onPresetView: (preset: string) => void;
}

const ControlsOverlay = ({ viewMode, onViewChange, onPresetView }: ControlsOverlayProps) => {
  const [showInfo, setShowInfo] = useState(true);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Info Panel - flotante en canvas */}
      {showInfo && (
        <div className="absolute top-6 left-6 bg-card/95 backdrop-blur-md rounded-xl p-4 shadow-2xl border border-border animate-fade-in max-w-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-foreground">Casa con acabados</h2>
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

      {/* Main Control Panel - en esquina superior derecha */}
      <div className={`absolute top-6 right-6  backdrop-blur-md rounded-xl shadow-2xl border border-border transition-all duration-300 overflow-hidden`}>
        <div className="flex flex-col">
          
        <div className="px-4 pb-4 pt-2 border-t border-border/50">
            <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Modo de Vista</p>
                <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                  <button
                    onClick={() => onViewChange('orbit')}
                    className={`flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all flex-1 ${
                      viewMode === 'orbit' 
                        ? 'bg-accent text-accent-foreground' 
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>360°</span>
                  </button>
                  <button
                    onClick={() => onViewChange('firstPerson')}
                    className={`flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all flex-1 ${
                      viewMode === 'firstPerson' 
                        ? 'bg-accent text-accent-foreground' 
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>Interior</span>
                  </button>
                </div>
              </div>

              {/* Preset Views */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Vistas Predefinidas</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onPresetView('front')}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary/50 hover:bg-secondary rounded-md text-sm font-medium transition-colors"
                    title="Vista frontal"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>Frente</span>
                  </button>
                  <button
                    onClick={() => onPresetView('back')}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary/50 hover:bg-secondary rounded-md text-sm font-medium transition-colors"
                    title="Vista trasera"
                  >
                    <ArrowDown className="w-4 h-4" />
                    <span>Atrás</span>
                  </button>
                  <button
                    onClick={() => onPresetView('left')}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary/50 hover:bg-secondary rounded-md text-sm font-medium transition-colors"
                    title="Vista izquierda"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Izquierda</span>
                  </button>
                  <button
                    onClick={() => onPresetView('right')}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary/50 hover:bg-secondary rounded-md text-sm font-medium transition-colors"
                    title="Vista derecha"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>Derecha</span>
                  </button>
                  <button
                    onClick={() => onPresetView('top')}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary/50 hover:bg-secondary rounded-md text-sm font-medium transition-colors col-span-2"
                    title="Vista superior"
                  >
                    <Maximize className="w-4 h-4" />
                    <span>Vista Planta</span>
                  </button>
                </div>
              </div>

              {/* Interior Access */}
              <button
                onClick={() => onPresetView('interior')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-md font-medium transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Entrar a la Casa</span>
              </button>
            </div>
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

export const AcabadosScene = () => {
  const [viewMode, setViewMode] = useState<'orbit' | 'firstPerson'>('orbit');
  const [cameraPosition, setCameraPosition] = useState<[number, number, number]>([15, 12, 15]);

  const handleViewChange = (mode: 'orbit' | 'firstPerson') => {
    setViewMode(mode);
    if (mode === 'firstPerson') {
      setCameraPosition([0, 1.7, 3]);
    } else {
      setCameraPosition([15, 12, 15]);
    }
  };

  const handlePresetView = (preset: string) => {
    switch (preset) {
      case 'front':
        setCameraPosition([0, 5, 18]);
        break;
      case 'back':
        setCameraPosition([0, 5, -18]);
        break;
      case 'left':
        setCameraPosition([-18, 5, 0]);
        break;
      case 'right':
        setCameraPosition([18, 5, 0]);
        break;
      case 'top':
        setCameraPosition([0, 25, 0.1]);
        break;
      case 'interior':
        setCameraPosition([0, 1.7, 0]);
        setViewMode('firstPerson');
        break;
    }
  };

  return (
    <div className="relative w-full h-screen bg-background">
      <Canvas shadows className="w-full h-full">
        <Suspense fallback={<LoadingScreen />}>
          <SceneContent viewMode={viewMode} cameraPosition={cameraPosition} />
        </Suspense>
      </Canvas>
      
      {/* Controles integrados en el canvas */}
      <ControlsOverlay
        viewMode={viewMode}
        onViewChange={handleViewChange}
        onPresetView={handlePresetView}
      />
    </div>
  );
};

export default AcabadosScene;