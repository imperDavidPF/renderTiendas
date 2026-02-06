import { useState } from 'react';
import { Eye, Home, Move3D, User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Maximize } from 'lucide-react';
import { useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, Grid, Html } from '@react-three/drei';
import { Suspense } from 'react';

// === COMPONENTE CONTROLES ===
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

// === MATERIALS - OBRA GRIS ===
// Raw concrete - main walls (unfinished look)
const concreteMaterial = new THREE.MeshStandardMaterial({
  color: 0x7a7a7a,
  roughness: 0.95,
  metalness: 0.02,
});

// Darker concrete for columns/castillos
const castilloMaterial = new THREE.MeshStandardMaterial({
  color: 0x686868,
  roughness: 0.92,
  metalness: 0.03,
});

// Floor concrete - slightly different tone
const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x6a6a6a,
  roughness: 0.9,
  metalness: 0.05,
});

// Exposed rebar material
const rebarMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b5a3a,
  roughness: 0.6,
  metalness: 0.7,
});

// === BASIC COMPONENTS ===
const Wall = ({ 
  position, 
  size, 
  rotation = [0, 0, 0] 
}: { 
  position: [number, number, number]; 
  size: [number, number, number]; 
  rotation?: [number, number, number];
}) => (
  <mesh position={position} rotation={rotation} material={concreteMaterial} castShadow receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Wall with window opening (obra negra - just the hole)
const WallWithWindow = ({ 
  position, 
  wallWidth,
  wallHeight,
  wallThickness,
  windowWidth = 1.2,
  windowHeight = 1.4,
  windowOffsetY = 0.3,
  rotation = [0, 0, 0],
  isVertical = false
}: { 
  position: [number, number, number]; 
  wallWidth: number;
  wallHeight: number;
  wallThickness: number;
  windowWidth?: number;
  windowHeight?: number;
  windowOffsetY?: number;
  rotation?: [number, number, number];
  isVertical?: boolean;
}) => {
  const sillHeight = wallHeight / 2 - windowHeight / 2 + windowOffsetY;
  const topHeight = wallHeight - sillHeight - windowHeight;
  const sideWidth = (wallWidth - windowWidth) / 2;
  
  return (
    <group position={position} rotation={rotation}>
      {/* Left section */}
      <mesh 
        position={isVertical ? [0, 0, -wallWidth / 2 + sideWidth / 2] : [-wallWidth / 2 + sideWidth / 2, 0, 0]} 
        material={concreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, wallHeight, sideWidth] : [sideWidth, wallHeight, wallThickness]} />
      </mesh>
      {/* Right section */}
      <mesh 
        position={isVertical ? [0, 0, wallWidth / 2 - sideWidth / 2] : [wallWidth / 2 - sideWidth / 2, 0, 0]} 
        material={concreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, wallHeight, sideWidth] : [sideWidth, wallHeight, wallThickness]} />
      </mesh>
      {/* Bottom section (sill) */}
      <mesh 
        position={[0, -wallHeight / 2 + sillHeight / 2, 0]} 
        material={concreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, sillHeight, windowWidth] : [windowWidth, sillHeight, wallThickness]} />
      </mesh>
      {/* Top section (lintel) */}
      <mesh 
        position={[0, wallHeight / 2 - topHeight / 2, 0]} 
        material={concreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, topHeight, windowWidth] : [windowWidth, topHeight, wallThickness]} />
      </mesh>
    </group>
  );
};

const Floor = ({ position, size }: { position: [number, number, number]; size: [number, number, number] }) => (
  <mesh position={position} material={floorMaterial} receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Castillo - reinforced concrete column with exposed rebar
const Castillo = ({ position, height = 3.0 }: { position: [number, number, number]; height?: number }) => (
  <group position={position}>
    {/* Main column body */}
    <mesh material={castilloMaterial} castShadow>
      <boxGeometry args={[0.25, height, 0.25]} />
    </mesh>
    {/* Exposed rebars at top */}
    <mesh position={[-0.06, height / 2 + 0.4, -0.06]} material={rebarMaterial}>
      <cylinderGeometry args={[0.012, 0.012, 0.8, 6]} />
    </mesh>
    <mesh position={[0.06, height / 2 + 0.4, -0.06]} material={rebarMaterial}>
      <cylinderGeometry args={[0.012, 0.012, 0.8, 6]} />
    </mesh>
    <mesh position={[-0.06, height / 2 + 0.4, 0.06]} material={rebarMaterial}>
      <cylinderGeometry args={[0.012, 0.012, 0.8, 6]} />
    </mesh>
    <mesh position={[0.06, height / 2 + 0.4, 0.06]} material={rebarMaterial}>
      <cylinderGeometry args={[0.012, 0.012, 0.8, 6]} />
    </mesh>
    {/* Horizontal ties (estribos) */}
    {[0.2, 0.45, 0.7].map((offset, i) => (
      <mesh key={i} position={[0, height / 2 - offset, 0]} material={rebarMaterial}>
        <boxGeometry args={[0.22, 0.012, 0.22]} />
      </mesh>
    ))}
  </group>
);

// Cadena (bond beam)
const Cadena = ({ 
  position, 
  length, 
  rotation = [0, 0, 0] 
}: { 
  position: [number, number, number]; 
  length: number; 
  rotation?: [number, number, number];
}) => (
  <mesh position={position} rotation={rotation} material={castilloMaterial} castShadow>
    <boxGeometry args={[length, 0.2, 0.2]} />
  </mesh>
);

// Dala de cimentación (foundation beam)
const FoundationBeam = ({ 
  position, 
  length, 
  rotation = [0, 0, 0] 
}: { 
  position: [number, number, number]; 
  length: number; 
  rotation?: [number, number, number];
}) => (
  <mesh position={position} rotation={rotation} material={castilloMaterial} castShadow receiveShadow>
    <boxGeometry args={[length, 0.3, 0.25]} />
  </mesh>
);

// Zapata (footing)
const Zapata = ({ position }: { position: [number, number, number] }) => (
  <mesh position={position} material={floorMaterial} receiveShadow>
    <boxGeometry args={[0.6, 0.25, 0.6]} />
  </mesh>
);

// Interior stairs
const Stairs = ({ 
  position, 
  steps, 
  width, 
  direction = 1 
}: { 
  position: [number, number, number]; 
  steps: number; 
  width: number; 
  direction?: 1 | -1;
}) => {
  const stepHeight = 0.18;
  const stepDepth = 0.28;
  
  return (
    <group position={position}>
      {Array.from({ length: steps }).map((_, i) => (
        <mesh 
          key={i} 
          position={[0, i * stepHeight + stepHeight / 2, i * stepDepth * direction]} 
          material={floorMaterial}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, stepHeight, stepDepth]} />
        </mesh>
      ))}
    </group>
  );
};

// Tree component
const Tree = ({ position, height = 4 }: { position: [number, number, number]; height?: number }) => {
  const trunkHeight = height * 0.35;
  const trunkRadius = height * 0.04;
  const foliageRadius = height * 0.25;
  
  return (
    <group position={position}>
      <mesh position={[0, trunkHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[trunkRadius * 0.7, trunkRadius, trunkHeight, 8]} />
        <meshStandardMaterial color={0x5d4037} roughness={0.9} />
      </mesh>
      <mesh position={[0, trunkHeight + foliageRadius * 0.5, 0]} castShadow>
        <sphereGeometry args={[foliageRadius, 8, 8]} />
        <meshStandardMaterial color={0x2e7d32} roughness={0.8} />
      </mesh>
      <mesh position={[0, trunkHeight + foliageRadius * 1.2, 0]} castShadow>
        <sphereGeometry args={[foliageRadius * 0.75, 8, 8]} />
        <meshStandardMaterial color={0x388e3c} roughness={0.8} />
      </mesh>
      <mesh position={[0, trunkHeight + foliageRadius * 1.7, 0]} castShadow>
        <sphereGeometry args={[foliageRadius * 0.5, 8, 8]} />
        <meshStandardMaterial color={0x43a047} roughness={0.8} />
      </mesh>
    </group>
  );
};

// === MAIN HOUSE COMPONENT ===
export const House = () => {
  const groupRef = useRef<THREE.Group>(null);

  const wallThickness = 0.15;
  const floorHeight = 2.8;
  const castilloSize = 0.25;
  
  // Main block
  const mainWidth = 9;
  const mainDepth = 7;
  
  // Extension (L-shape)
  const extWidth = 4;
  const extDepth = 4.5;

  return (
    <group ref={groupRef}>
      {/* ========== CIMENTACIÓN (FOUNDATION) ========== */}
      <mesh position={[1.5, -0.15, 0]} receiveShadow>
        <boxGeometry args={[mainWidth + extWidth + 1.5, 0.3, mainDepth + 1.5]} />
        <meshStandardMaterial color={0x5a5a5a} roughness={0.95} />
      </mesh>

      {/* Foundation beams */}
      <FoundationBeam position={[0, 0, mainDepth / 2]} length={mainWidth} />
      <FoundationBeam position={[0, 0, -mainDepth / 2]} length={mainWidth} />
      <FoundationBeam position={[-mainWidth / 2, 0, 0]} length={mainDepth} rotation={[0, Math.PI / 2, 0]} />
      <FoundationBeam position={[mainWidth / 2, 0, -(mainDepth - extDepth) / 4 - extDepth / 2]} length={(mainDepth - extDepth) / 2} rotation={[0, Math.PI / 2, 0]} />
      
      {/* Extension foundation beams */}
      <FoundationBeam position={[mainWidth / 2 + extWidth / 2, 0, mainDepth / 2 - extDepth]} length={extWidth} />
      <FoundationBeam position={[mainWidth / 2 + extWidth / 2, 0, mainDepth / 2]} length={extWidth} />
      <FoundationBeam position={[mainWidth / 2 + extWidth, 0, mainDepth / 2 - extDepth / 2]} length={extDepth} rotation={[0, Math.PI / 2, 0]} />

      {/* Zapatas at corners */}
      <Zapata position={[-mainWidth / 2, -0.12, mainDepth / 2]} />
      <Zapata position={[-mainWidth / 2, -0.12, -mainDepth / 2]} />
      <Zapata position={[mainWidth / 2, -0.12, -mainDepth / 2]} />
      <Zapata position={[mainWidth / 2, -0.12, mainDepth / 2 - extDepth]} />
      <Zapata position={[mainWidth / 2 + extWidth, -0.12, mainDepth / 2]} />
      <Zapata position={[mainWidth / 2 + extWidth, -0.12, mainDepth / 2 - extDepth]} />
      <Zapata position={[0, -0.12, mainDepth / 2]} />
      <Zapata position={[0, -0.12, -mainDepth / 2]} />

      {/* ========== FIRST FLOOR ========== */}
      <Floor position={[0, 0.1, 0]} size={[mainWidth, 0.15, mainDepth]} />
      <Floor position={[mainWidth / 2 + extWidth / 2, 0.1, mainDepth / 2 - extDepth / 2]} size={[extWidth, 0.15, extDepth]} />

      {/* Front wall - main block with window openings */}
      <WallWithWindow 
        position={[-2.5, floorHeight / 2 + 0.15, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />
      <WallWithWindow 
        position={[2.5, floorHeight / 2 + 0.15, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />
      
      {/* Back wall - main block with window openings */}
      <WallWithWindow 
        position={[-2.5, floorHeight / 2 + 0.15, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />
      <WallWithWindow 
        position={[2.5, floorHeight / 2 + 0.15, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />

      {/* Left wall - main block with window */}
      <WallWithWindow 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight / 2 + 0.15, 0]} 
        wallWidth={mainDepth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
        isVertical={true}
      />

      {/* Right wall - main block (partial, connects to extension) */}
      <Wall 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight / 2 + 0.15, -(mainDepth - extDepth) / 4 - extDepth / 2]} 
        size={[wallThickness, floorHeight, (mainDepth - extDepth) / 2 - castilloSize / 2]} 
      />

      {/* Extension walls with window openings */}
      <WallWithWindow 
        position={[mainWidth / 2 + extWidth / 2, floorHeight / 2 + 0.15, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={extWidth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.2}
        windowHeight={1.3}
      />
      <WallWithWindow 
        position={[mainWidth / 2 + extWidth - wallThickness / 2, floorHeight / 2 + 0.15, mainDepth / 2 - extDepth / 2]} 
        wallWidth={extDepth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.2}
        windowHeight={1.3}
        isVertical={true}
      />
      <WallWithWindow 
        position={[mainWidth / 2 + extWidth / 2, floorHeight / 2 + 0.15, mainDepth / 2 - extDepth + wallThickness / 2]} 
        wallWidth={extWidth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.2}
        windowHeight={1.3}
      />

      {/* Interior wall - first floor */}
      <Wall 
        position={[-1.5, floorHeight / 2 + 0.15, -0.5]} 
        size={[wallThickness, floorHeight, mainDepth - 2]} 
      />

      {/* Cadenas (bond beams) - first floor */}
      <Cadena position={[0, floorHeight + 0.25, mainDepth / 2 - wallThickness / 2]} length={mainWidth} />
      <Cadena position={[0, floorHeight + 0.25, -mainDepth / 2 + wallThickness / 2]} length={mainWidth} />
      <Cadena position={[-mainWidth / 2 + wallThickness / 2, floorHeight + 0.25, 0]} length={mainDepth} rotation={[0, Math.PI / 2, 0]} />
      <Cadena position={[mainWidth / 2 - wallThickness / 2, floorHeight + 0.25, -(mainDepth - extDepth) / 4 - extDepth / 2]} length={(mainDepth - extDepth) / 2} rotation={[0, Math.PI / 2, 0]} />
      <Cadena position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.25, mainDepth / 2 - wallThickness / 2]} length={extWidth} />
      <Cadena position={[mainWidth / 2 + extWidth - wallThickness / 2, floorHeight + 0.25, mainDepth / 2 - extDepth / 2]} length={extDepth} rotation={[0, Math.PI / 2, 0]} />
      <Cadena position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.25, mainDepth / 2 - extDepth + wallThickness / 2]} length={extWidth} />

      {/* Castillos - first floor (at wall intersections and corners) */}
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight / 2 + 0.15, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight / 2 + 0.15, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 - castilloSize / 2, floorHeight / 2 + 0.15, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 - castilloSize / 2, floorHeight / 2 + 0.15, mainDepth / 2 - extDepth + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 + extWidth - castilloSize / 2, floorHeight / 2 + 0.15, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 + extWidth - castilloSize / 2, floorHeight / 2 + 0.15, mainDepth / 2 - extDepth + castilloSize / 2]} height={floorHeight} />
      {/* Mid-wall castillos */}
      <Castillo position={[0, floorHeight / 2 + 0.15, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[0, floorHeight / 2 + 0.15, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight / 2 + 0.15, 0]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 + extWidth / 2, floorHeight / 2 + 0.15, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />

      {/* ========== SECOND FLOOR ========== */}
      <Floor position={[0, floorHeight + 0.45, 0]} size={[mainWidth, 0.15, mainDepth]} />

      {/* Front wall - second floor with window openings */}
      <WallWithWindow 
        position={[-2.5, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />
      <WallWithWindow 
        position={[2.5, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />

      {/* Back wall - second floor with window openings */}
      <WallWithWindow 
        position={[-2.5, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />
      <WallWithWindow 
        position={[2.5, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={3.5}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
      />

      {/* Left wall - second floor with window */}
      <WallWithWindow 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight + floorHeight / 2 + 0.5, 0]} 
        wallWidth={mainDepth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
        isVertical={true}
      />

      {/* Right wall - second floor with window */}
      <WallWithWindow 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight + floorHeight / 2 + 0.5, 0]} 
        wallWidth={mainDepth - castilloSize}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.4}
        windowHeight={1.5}
        isVertical={true}
      />

      {/* Interior wall - second floor */}
      <Wall 
        position={[-1.5, floorHeight + floorHeight / 2 + 0.5, 0]} 
        size={[wallThickness, floorHeight, mainDepth - 1.5]} 
      />

      {/* Cadenas - second floor */}
      <Cadena position={[0, floorHeight * 2 + 0.6, mainDepth / 2 - wallThickness / 2]} length={mainWidth} />
      <Cadena position={[0, floorHeight * 2 + 0.6, -mainDepth / 2 + wallThickness / 2]} length={mainWidth} />
      <Cadena position={[-mainWidth / 2 + wallThickness / 2, floorHeight * 2 + 0.6, 0]} length={mainDepth} rotation={[0, Math.PI / 2, 0]} />
      <Cadena position={[mainWidth / 2 - wallThickness / 2, floorHeight * 2 + 0.6, 0]} length={mainDepth} rotation={[0, Math.PI / 2, 0]} />

      {/* Castillos - second floor */}
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 - castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 - castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[0, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - castilloSize / 2]} height={floorHeight} />
      <Castillo position={[0, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + castilloSize / 2]} height={floorHeight} />
      <Castillo position={[-mainWidth / 2 + castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, 0]} height={floorHeight} />
      <Castillo position={[mainWidth / 2 - castilloSize / 2, floorHeight + floorHeight / 2 + 0.5, 0]} height={floorHeight} />

      {/* ========== TERRACE OVER EXTENSION ========== */}
      <Floor position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.45, mainDepth / 2 - extDepth / 2]} size={[extWidth + 0.1, 0.15, extDepth + 0.1]} />
      
      {/* Terrace parapet walls */}
      <Wall 
        position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.9, mainDepth / 2 + 0.05]} 
        size={[extWidth, 0.8, 0.12]} 
      />
      <Wall 
        position={[mainWidth / 2 + extWidth + 0.05, floorHeight + 0.9, mainDepth / 2 - extDepth / 2]} 
        size={[0.12, 0.8, extDepth]} 
      />
      <Wall 
        position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.9, mainDepth / 2 - extDepth - 0.05]} 
        size={[extWidth, 0.8, 0.12]} 
      />

      {/* ========== ROOF SLAB ========== */}
      <Floor position={[0, floorHeight * 2 + 0.75, 0]} size={[mainWidth + 0.2, 0.15, mainDepth + 0.2]} />

      {/* Exposed rebars on roof edges */}
      {[-mainWidth / 2 + 1, -mainWidth / 4, 0, mainWidth / 4, mainWidth / 2 - 1].map((x, i) => (
        <mesh key={`rebar-front-${i}`} position={[x, floorHeight * 2 + 1.1, mainDepth / 2]} material={rebarMaterial}>
          <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
        </mesh>
      ))}
      {[-mainWidth / 2 + 1, -mainWidth / 4, 0, mainWidth / 4, mainWidth / 2 - 1].map((x, i) => (
        <mesh key={`rebar-back-${i}`} position={[x, floorHeight * 2 + 1.1, -mainDepth / 2]} material={rebarMaterial}>
          <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
        </mesh>
      ))}

      {/* ========== INTERIOR STAIRS ========== */}
      <Stairs position={[2.5, 0.15, 0.5]} steps={15} width={1.0} direction={-1} />

      {/* ========== TREES ========== */}
      <Tree position={[-mainWidth / 2 - 3, 0, mainDepth / 2 - 1]} height={4.5} />
      <Tree position={[-mainWidth / 2 - 2.5, 0, -mainDepth / 2 + 1]} height={5} />
      <Tree position={[mainWidth / 2 + extWidth + 2.5, 0, mainDepth / 2 - extDepth / 2]} height={4} />
      <Tree position={[mainWidth / 2 + extWidth + 2, 0, -mainDepth / 2]} height={5.5} />
      <Tree position={[0, 0, -mainDepth / 2 - 3]} height={4.2} />
      <Tree position={[mainWidth / 2 + 2, 0, mainDepth / 2 + 2.5]} height={3.8} />
    </group>
  );
};

const LoadingScreen = () => (
  <Html center>
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-white text-lg font-medium">Cargando modelo 3D...</p>
    </div>
  </Html>
);

// Componente de suelo con color TIERRA
const Ground = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
    <planeGeometry args={[100, 100]} />
    <meshStandardMaterial 
      color={0x8B7355}  // Color tierra marrón
      roughness={0.95}
      metalness={0.05}
    />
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

      {/* Lighting */}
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
      <hemisphereLight args={[0xadd8e6, 0x8B7355, 0.6]} />

      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={[100, 20, 100]}
        inclination={0.6}
        azimuth={0.25}
      />

      {/* Ground - AHORA CON COLOR TIERRA */}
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
      <House />
    </>
  );
};

export const Scene = () => {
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
    <div className="relative w-full h-screen bg-gray-900">
      <Canvas shadows className="w-full h-full">
        <Suspense fallback={<LoadingScreen />}>
          <SceneContent viewMode={viewMode} cameraPosition={cameraPosition} />
        </Suspense>
      </Canvas>
      
      <Controls 
        viewMode={viewMode}
        onViewChange={handleViewChange}
        onPresetView={handlePresetView}
      />
    </div>
  );
};

export default Scene;