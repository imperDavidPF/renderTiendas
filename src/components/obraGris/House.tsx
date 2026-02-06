import { useRef } from 'react';
import * as THREE from 'three';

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

export default House;
