import { useRef } from 'react';
import * as THREE from 'three';

// === MATERIALS - MODERN WHITE FINISH ===
const whiteConcreteMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.15,
  metalness: 0.0,
});

const accentMaterial = new THREE.MeshStandardMaterial({
  color: 0x2d2d2d,
  roughness: 0.3,
  metalness: 0.1,
});

const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0xf5f5f5,
  roughness: 0.2,
  metalness: 0.0,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x88ccff,
  transparent: true,
  opacity: 0.3,
  roughness: 0.0,
  metalness: 0.1,
  transmission: 0.9,
  thickness: 0.1,
});

const framesMaterial = new THREE.MeshStandardMaterial({
  color: 0x1a1a1a,
  roughness: 0.2,
  metalness: 0.8,
});

const woodMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b6914,
  roughness: 0.6,
  metalness: 0.0,
});


// === BASIC COMPONENTS ===
const Wall = ({ 
  position, 
  size, 
  rotation = [0, 0, 0],
  material = whiteConcreteMaterial
}: { 
  position: [number, number, number]; 
  size: [number, number, number]; 
  rotation?: [number, number, number];
  material?: THREE.Material;
}) => (
  <mesh position={position} rotation={rotation} material={material} castShadow receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Modern window with glass
const Window = ({
  position,
  width = 1.4,
  height = 1.8,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  rotation?: [number, number, number];
}) => {
  const frameThickness = 0.04;
  const frameDepth = 0.08;
  
  return (
    <group position={position} rotation={rotation}>
      {/* Glass pane */}
      <mesh material={glassMaterial}>
        <boxGeometry args={[width - frameThickness * 2, height - frameThickness * 2, 0.02]} />
      </mesh>
      {/* Frame - top */}
      <mesh position={[0, height / 2 - frameThickness / 2, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[width, frameThickness, frameDepth]} />
      </mesh>
      {/* Frame - bottom */}
      <mesh position={[0, -height / 2 + frameThickness / 2, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[width, frameThickness, frameDepth]} />
      </mesh>
      {/* Frame - left */}
      <mesh position={[-width / 2 + frameThickness / 2, 0, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[frameThickness, height, frameDepth]} />
      </mesh>
      {/* Frame - right */}
      <mesh position={[width / 2 - frameThickness / 2, 0, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[frameThickness, height, frameDepth]} />
      </mesh>
      {/* Center divider vertical */}
      <mesh position={[0, 0, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[frameThickness, height - frameThickness * 2, frameDepth]} />
      </mesh>


    </group>
  );
};

// Wall with window opening and glass
const WallWithWindow = ({ 
  position, 
  wallWidth,
  wallHeight,
  wallThickness,
  windowWidth = 1.4,
  windowHeight = 1.8,
  windowOffsetY = 0.2,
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
        material={whiteConcreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, wallHeight, sideWidth] : [sideWidth, wallHeight, wallThickness]} />
      </mesh>
      {/* Right section */}
      <mesh 
        position={isVertical ? [0, 0, wallWidth / 2 - sideWidth / 2] : [wallWidth / 2 - sideWidth / 2, 0, 0]} 
        material={whiteConcreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, wallHeight, sideWidth] : [sideWidth, wallHeight, wallThickness]} />
      </mesh>
      {/* Bottom section (sill) */}
      <mesh 
        position={[0, -wallHeight / 2 + sillHeight / 2, 0]} 
        material={whiteConcreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, sillHeight, windowWidth] : [windowWidth, sillHeight, wallThickness]} />
      </mesh>
      {/* Top section (lintel) */}
      <mesh 
        position={[0, wallHeight / 2 - topHeight / 2, 0]} 
        material={whiteConcreteMaterial} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={isVertical ? [wallThickness, topHeight, windowWidth] : [windowWidth, topHeight, wallThickness]} />
      </mesh>
      {/* Glass window */}
      <Window 
        position={[0, windowOffsetY, isVertical ? 0 : wallThickness / 2 + 0.01]} 
        width={windowWidth - 0.1} 
        height={windowHeight - 0.1}
        rotation={isVertical ? [0, Math.PI / 2, 0] : [0, 0, 0]}
      />
    </group>
  );
};

// Large panoramic window
const PanoramicWindow = ({
  position,
  width = 3,
  height = 2.2,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  rotation?: [number, number, number];
}) => {
  const frameThickness = 0.05;
  const frameDepth = 0.1;
  const paneCount = 3;
  const paneWidth = (width - frameThickness * (paneCount + 1)) / paneCount;
  
  return (
    <group position={position} rotation={rotation}>
      {/* Frame - top */}
      <mesh position={[0, height / 2 - frameThickness / 2, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[width, frameThickness, frameDepth]} />
      </mesh>
      {/* Frame - bottom */}
      <mesh position={[0, -height / 2 + frameThickness / 2, 0]} material={framesMaterial} castShadow>
        <boxGeometry args={[width, frameThickness, frameDepth]} />
      </mesh>
      {/* Vertical frames and glass panes */}
      {Array.from({ length: paneCount + 1 }).map((_, i) => (
        <mesh 
          key={`vframe-${i}`}
          position={[-width / 2 + frameThickness / 2 + i * (paneWidth + frameThickness), 0, 0]} 
          material={framesMaterial} 
          castShadow
        >
          <boxGeometry args={[frameThickness, height, frameDepth]} />
        </mesh>
      ))}
      {/* Glass panes */}
      {Array.from({ length: paneCount }).map((_, i) => (
        <mesh 
          key={`glass-${i}`}
          position={[-width / 2 + frameThickness + paneWidth / 2 + i * (paneWidth + frameThickness), 0, 0]} 
          material={glassMaterial}
        >
          <boxGeometry args={[paneWidth, height - frameThickness * 2, 0.02]} />
        </mesh>
      ))}
    </group>
  );
};

const Floor = ({ position, size, material = floorMaterial }: { position: [number, number, number]; size: [number, number, number]; material?: THREE.Material }) => (
  <mesh position={position} material={material} receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Modern column
const Column = ({ position, height = 3.0 }: { position: [number, number, number]; height?: number }) => (
  <mesh position={position} material={whiteConcreteMaterial} castShadow>
    <boxGeometry args={[0.2, height, 0.2]} />
  </mesh>
);

// Interior stairs - modern floating design
const ModernStairs = ({ 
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
        <group key={i}>
          {/* Step */}
          <mesh 
            position={[0, i * stepHeight + stepHeight / 2, i * stepDepth * direction]} 
            material={woodMaterial}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[width, 0.04, stepDepth + 0.02]} />
          </mesh>
          {/* Step support */}
          <mesh 
            position={[0, i * stepHeight, i * stepDepth * direction]} 
            material={accentMaterial}
            castShadow
          >
            <boxGeometry args={[0.08, stepHeight, 0.08]} />
          </mesh>
        </group>
      ))}
      {/* Metal railing instead of glass */}
      <mesh 
        position={[width / 2 + 0.02, steps * stepHeight + 0.5, steps * stepDepth * direction / 2]}
        material={accentMaterial}
        castShadow
      >
        <boxGeometry args={[0.04, 0.04, steps * stepDepth + 0.5]} />
      </mesh>
      {/* Railing posts */}
      <mesh 
        position={[width / 2 + 0.02, steps * stepHeight / 2 + 0.25, 0]}
        material={accentMaterial}
        castShadow
      >
        <boxGeometry args={[0.04, steps * stepHeight + 0.5, 0.04]} />
      </mesh>
      <mesh 
        position={[width / 2 + 0.02, steps * stepHeight / 2 + 0.25, steps * stepDepth * direction]}
        material={accentMaterial}
        castShadow
      >
        <boxGeometry args={[0.04, steps * stepHeight + 0.5, 0.04]} />
      </mesh>
    </group>
  );
};

// Modern tree
const ModernTree = ({ position, height = 4 }: { position: [number, number, number]; height?: number }) => {
  const trunkHeight = height * 0.4;
  const trunkRadius = height * 0.03;
  
  return (
    <group position={position}>
      <mesh position={[0, trunkHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[trunkRadius * 0.8, trunkRadius, trunkHeight, 12]} />
        <meshStandardMaterial color={0x4a3728} roughness={0.8} />
      </mesh>
      <mesh position={[0, trunkHeight + height * 0.2, 0]} castShadow>
        <sphereGeometry args={[height * 0.22, 16, 16]} />
        <meshStandardMaterial color={0x2d5a3d} roughness={0.7} />
      </mesh>
      <mesh position={[0.3, trunkHeight + height * 0.15, 0.2]} castShadow>
        <sphereGeometry args={[height * 0.18, 16, 16]} />
        <meshStandardMaterial color={0x3d6b4d} roughness={0.7} />
      </mesh>
      <mesh position={[-0.2, trunkHeight + height * 0.25, -0.1]} castShadow>
        <sphereGeometry args={[height * 0.15, 16, 16]} />
        <meshStandardMaterial color={0x3a6848} roughness={0.7} />
      </mesh>
    </group>
  );
};

// Decorative planter
const Planter = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.3, 0]} material={whiteConcreteMaterial} castShadow receiveShadow>
      <boxGeometry args={[0.8, 0.6, 0.8]} />
    </mesh>
    <mesh position={[0, 0.7, 0]} castShadow>
      <sphereGeometry args={[0.35, 12, 12]} />
      <meshStandardMaterial color={0x2d5a3d} roughness={0.7} />
    </mesh>
  </group>
);

// === MAIN HOUSE COMPONENT ===
export const FinishedHouse = () => {
  const groupRef = useRef<THREE.Group>(null);

  const wallThickness = 0.2;
  const floorHeight = 3.2;
  
  // Main block - larger modern proportions
  const mainWidth = 12;
  const mainDepth = 8;
  
  // Extension (L-shape) - garage/office area
  const extWidth = 5;
  const extDepth = 5;

  return (
    <group ref={groupRef}>
      {/* ========== GROUND / LANDSCAPE ========== */}
      <mesh position={[2, -0.05, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 25]} />
        <meshStandardMaterial color={0x4a7c4e} roughness={0.9} />
      </mesh>

      {/* Driveway/patio */}
      <mesh position={[2, 0.02, mainDepth / 2 + 2]} receiveShadow>
        <boxGeometry args={[8, 0.05, 4]} />
        <meshStandardMaterial color={0x808080} roughness={0.5} />
      </mesh>

      {/* ========== FOUNDATION ========== */}
      <mesh position={[2, 0.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[mainWidth + extWidth + 1, 0.2, mainDepth + 1]} />
        <meshStandardMaterial color={0xe8e8e8} roughness={0.3} />
      </mesh>

      {/* ========== FIRST FLOOR ========== */}
      <Floor position={[0, 0.25, 0]} size={[mainWidth, 0.1, mainDepth]} />
      <Floor position={[mainWidth / 2 + extWidth / 2, 0.25, mainDepth / 2 - extDepth / 2]} size={[extWidth, 0.1, extDepth]} />

      {/* Front wall - main block with panoramic windows and door */}
      {/* Left section with window */}
      <WallWithWindow 
        position={[-mainWidth / 3.4 , floorHeight / 2 + 0.3, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={mainWidth / 2 - 1.2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={2.0}
        windowHeight={2.2}
      />
      
      {/* Door section - wall above door */}

      
      {/* Right section - panoramic window */}
      <Wall 
        position={[mainWidth / 2.75, floorHeight / 2 + 0.3, mainDepth / 2 - wallThickness / 2]} 
        size={[mainWidth / 2 - 2 , floorHeight, wallThickness]} 
      />
      <PanoramicWindow 
        position={[mainWidth / 4 - 2.4, floorHeight / 2.3, mainDepth / 2]} 
        width={3.5}
        height={2.4}
      />
      {/* Top strip above panoramic */}
      <Wall 
        position={[mainWidth / 4 - 2, floorHeight + 0.35 - 0.4, mainDepth / 2 - wallThickness / 2]} 
        size={[6, 0.8, wallThickness]} 
      />

      {/* Back wall - main block */}
      <WallWithWindow 
        position={[-mainWidth / 4, floorHeight / 2 + 0.3, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.6}
        windowHeight={2.0}
      />
      <WallWithWindow 
        position={[mainWidth / 4, floorHeight / 2 + 0.3, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.6}
        windowHeight={2.0}
      />

      {/* Left wall - main block */}
      <WallWithWindow 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight / 2 + 0.3, 0]} 
        wallWidth={mainDepth - 0.4}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={2.0}
        windowHeight={2.2}
        isVertical={true}
      />

      {/* Right wall - main block (partial) */}
      <Wall 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight / 2 + 0.3, -(mainDepth - extDepth) / 2 - extDepth / 6]} 
        size={[wallThickness, floorHeight, (mainDepth - extDepth)]} 
      />

      {/* Extension walls */}
      <WallWithWindow 
        position={[mainWidth / 2 + extWidth / 2, floorHeight / 2 + 0.3, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={extWidth - 0.4}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.8}
        windowHeight={2.0}
      />
      <WallWithWindow 
        position={[mainWidth / 2 + extWidth - wallThickness / 2, floorHeight / 2 + 0.3, mainDepth / 2 - extDepth / 2]} 
        wallWidth={extDepth - 0.4}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.8}
        windowHeight={2.0}
        isVertical={true}
      />
      <Wall 
        position={[mainWidth / 2 + extWidth / 2, floorHeight / 2 + 0.3, mainDepth / 2 - extDepth + wallThickness / 2]} 
        size={[extWidth - 0.4, floorHeight, wallThickness]} 
      />

      {/* Interior wall - first floor */}


      {/* ========== SECOND FLOOR ========== */}
      <Floor position={[0, floorHeight + 0.4, 0]} size={[mainWidth, 0.15, mainDepth]} />

      {/* Front wall - second floor */}
      <WallWithWindow 
        position={[-mainWidth / 4, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.8}
        windowHeight={2.0}
      />
      <WallWithWindow 
        position={[mainWidth / 4, floorHeight + floorHeight / 2 + 0.5, mainDepth / 2 - wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.8}
        windowHeight={2.0}
      />

      {/* Back wall - second floor */}
      <WallWithWindow 
        position={[-mainWidth / 4, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.6}
        windowHeight={2.0}
      />
      <WallWithWindow 
        position={[mainWidth / 4, floorHeight + floorHeight / 2 + 0.5, -mainDepth / 2 + wallThickness / 2]} 
        wallWidth={mainWidth / 2}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={1.6}
        windowHeight={2.0}
      />

      {/* Left wall - second floor */}
      <WallWithWindow 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight + floorHeight / 2 + 0.5, 0]} 
        wallWidth={mainDepth - 0.4}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={2.0}
        windowHeight={2.2}
        isVertical={true}
      />

      {/* Right wall - second floor */}
      <WallWithWindow 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight + floorHeight / 2 + 0.5, 0]} 
        wallWidth={mainDepth - 0.4}
        wallHeight={floorHeight}
        wallThickness={wallThickness}
        windowWidth={2.0}
        windowHeight={2.2}
        isVertical={true}
      />

      {/* Interior wall - second floor */}
      <Wall 
        position={[-1, floorHeight + floorHeight / 2 + 0.5, 0]} 
        size={[wallThickness, floorHeight, mainDepth - 1.5]} 
      />

      {/* ========== ROOF ========== */}
      {/* Main flat roof with overhang */}
      <mesh position={[0, floorHeight * 2 + 0.65, 0]} material={whiteConcreteMaterial} castShadow receiveShadow>
        <boxGeometry args={[mainWidth + 0.8, 0.2, mainDepth + 0.8]} />
      </mesh>
      
      {/* Roof accent line */}
      <mesh position={[0, floorHeight * 2 + 0.8, mainDepth / 2 + 0.3]} material={accentMaterial} castShadow>
        <boxGeometry args={[mainWidth + 0.8, 0.1, 0.15]} />
      </mesh>
      <mesh position={[0, floorHeight * 2 + 0.8, -mainDepth / 2 - 0.3]} material={accentMaterial} castShadow>
        <boxGeometry args={[mainWidth + 0.8, 0.1, 0.15]} />
      </mesh>

      {/* Extension roof - terrace */}
      <Floor 
        position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.4, mainDepth / 2 - extDepth / 2]} 
        size={[extWidth + 0.3, 0.15, extDepth + 0.3]} 
      />
      
        {/* Terrace glass railing - front */}
        {/* Terrace glass railing - front */}
        <mesh 
        position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.95, mainDepth / 2 + 0.1]} 
        material={glassMaterial}
        >
        <boxGeometry args={[extWidth, 1.0, 0.02]} />
        </mesh>

    {/* Terrace glass railing - right side */}
    {/* Terrace glass railing - front (frente) */}
    <mesh 
    position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.95, mainDepth / 2 + 0.1]} 
    material={glassMaterial}
    >
    <boxGeometry args={[extWidth, 1.0, 0.02]} />
    </mesh>

    {/* Terrace glass railing - right side (lado derecho) */}
    <mesh 
    position={[mainWidth / 2 + extWidth + 0.1, floorHeight + 0.95, mainDepth / 2 - extDepth / 2]} 
    material={glassMaterial}
    >
    <boxGeometry args={[0.02, 1.0, extDepth]} />
    </mesh>


    {/* Terrace glass railing - back (lado trasero) */}
    <mesh 
    position={[mainWidth / 2 + extWidth / 2, floorHeight + 0.95, mainDepth / 2 - extDepth - 0.1]} 
    material={glassMaterial}
    >
    <boxGeometry args={[extWidth, 1.0, 0.02]} />
    </mesh>




      {/* Railing posts */}
      <Column position={[mainWidth / 2 + 0.1, floorHeight + 0.95, mainDepth / 2 + 0.1]} height={1.0} />
      <Column position={[mainWidth / 2 + extWidth - 0.1, floorHeight + 0.95, mainDepth / 2 + 0.1]} height={1.0} />
      <Column position={[mainWidth / 2 + extWidth + 0.1, floorHeight + 0.95, mainDepth / 2 - extDepth + 0.1]} height={1.0} />
      <Column position={[mainWidth / 2 - 0.1, floorHeight + 0.95, mainDepth / 2 - extDepth + 0.1]} height={1.0} />

      {/* ========== MODERN ENTRANCE ========== */}
      {/* Entrance canopy */}
      <mesh position={[0.5, floorHeight - 0.5, mainDepth / 2 + 1]} material={accentMaterial} castShadow>
        <boxGeometry args={[2.8, 0.1, 1.8]} />
      </mesh>
      {/* Canopy support */}
      <Column position={[-0.7, (floorHeight - 0.5) / 2 + 0.3, mainDepth / 2 + 1.7]} height={floorHeight - 1} />
      <Column position={[1.7, (floorHeight - 0.5) / 2 + 0.3, mainDepth / 2 + 1.7]} height={floorHeight - 1} />

      {/* Door frame */}
      <mesh position={[0.5, 1.4, mainDepth / 2 + 0.02]} material={framesMaterial} castShadow>
        <boxGeometry args={[1.6, 2.6, 0.08]} />
      </mesh>
      {/* Door glass */}
      <mesh position={[0.5, 1.4, mainDepth / 2 + 0.04]} material={glassMaterial}>
        <boxGeometry args={[1.4, 2.4, 0.02]} />
      </mesh>

      {/* ========== INTERIOR STAIRS ========== */}
      <ModernStairs position={[4.7, 0.3, 1.2]} steps={16} width={1.2} direction={-1} />

      {/* ========== LANDSCAPING ========== */}
      <ModernTree position={[-mainWidth / 2 - 3, 0, mainDepth / 2 - 1]} height={5} />
      <ModernTree position={[-mainWidth / 2 - 2, 0, -mainDepth / 2 + 2]} height={6} />
      <ModernTree position={[mainWidth / 2 + extWidth + 3, 0, 0]} height={5.5} />
      <ModernTree position={[mainWidth / 2 + 3, 0, -mainDepth / 2 - 2]} height={4.5} />

      {/* Planters */}
      <Planter position={[-0.5, 0, mainDepth / 2 + 2]} />
      <Planter position={[3.5, 0, mainDepth / 2 + 2]} />
      <Planter position={[mainWidth / 2 + extWidth + 1, 0, mainDepth / 2 - 1]} />

      {/* Pool area */}
      <mesh position={[-mainWidth / 4, 0.05, -mainDepth / 2 - 3]} receiveShadow>
        <boxGeometry args={[5, 0.1, 3]} />
        <meshStandardMaterial color={0xd0d0d0} roughness={0.3} />
      </mesh>
      <mesh position={[-mainWidth / 4, -0.15, -mainDepth / 2 - 3]}>
        <boxGeometry args={[4.5, 0.4, 2.5]} />
        <meshStandardMaterial color={0x4a9ece} roughness={0.1} transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

export default FinishedHouse;