import { useRef } from 'react';
import * as THREE from 'three';

// Material para bloques de concreto - gris oscuro de obra negra
const blockMaterial = new THREE.MeshStandardMaterial({
  color: 0x7a7a7a,
  roughness: 0.9,
  metalness: 0.1,
});

// Material para juntas entre bloques - cemento gris más claro
const jointMaterial = new THREE.MeshStandardMaterial({
  color: 0xcccccc,
  roughness: 0.8,
  metalness: 0.05,
});

// Material para pisos - concreto gris claro
const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x9e9e9e,
  roughness: 0.95,
  metalness: 0.05,
});

// Material para cimentación - concreto oscuro
const foundationMaterial = new THREE.MeshStandardMaterial({
  color: 0x5a5a5a,
  roughness: 0.9,
  metalness: 0.05,
});

// Material para castillos - concreto armado
const castleMaterial = new THREE.MeshStandardMaterial({
  color: 0x6a6a6a,
  roughness: 0.85,
  metalness: 0.1,
});

interface WallProps {
  position: [number, number, number];
  size: [number, number, number];
  rotation?: [number, number, number];
  hasWindow?: boolean;
  hasDoor?: boolean;
  windowWidth?: number;
  windowHeight?: number;
  doorWidth?: number;
  doorHeight?: number;
  addTopBlocks?: boolean; // Nuevo: para agregar bloques que toquen el techo
  adjacentToCastle?: boolean; // Nuevo: para agregar medios bloques cerca de castillos
}

const Wall = ({ 
  position, 
  size, 
  rotation = [0, 0, 0], 
  hasWindow = false, 
  hasDoor = false,
  windowWidth = 1.2,
  windowHeight = 1.0,
  doorWidth = 1.0,
  doorHeight = 2.2,
  addTopBlocks = false, // Por defecto no agregar bloques extra arriba
  adjacentToCastle = false // Por defecto no está junto a castillo
}: WallProps) => {
  const blockWidth = 0.4; // Ancho de cada bloque (40cm)
  const blockHeight = 0.2; // Alto de cada bloque (20cm)
  const blockDepth = size[2]; // Profundidad igual al grosor de la pared
  const jointThickness = 0.01; // Grosor de la junta entre bloques (1cm)
  
  const wallWidth = size[0];
  const wallHeight = size[1];
  
  // Calcular cuántos bloques caben en el ancho y alto
  const blocksPerRow = Math.floor(wallWidth / blockWidth);
  const rows = Math.floor(wallHeight / blockHeight);
  
  // Si hay que agregar bloques que toquen el techo, agregar una fila extra de medios bloques
  const extraRowForTop = addTopBlocks ? 1 : 0;
  const totalRows = rows + extraRowForTop;
  
  // Ajustar para que las ventanas sean múltiplos de bloques
  const windowBlocksWidth = Math.round(windowWidth / blockWidth);
  const windowBlocksHeight = Math.round(windowHeight / blockHeight);
  const doorBlocksWidth = Math.round(doorWidth / blockWidth);
  const doorBlocksHeight = Math.round(doorHeight / blockHeight);
  
  // Dimensiones reales de ventanas/puertas (múltiplos de bloques)
  const actualWindowWidth = windowBlocksWidth * blockWidth;
  const actualWindowHeight = windowBlocksHeight * blockHeight;
  const actualDoorWidth = doorBlocksWidth * blockWidth;
  const actualDoorHeight = doorBlocksHeight * blockHeight;
  
  const blocks = [];
  const joints = [];
  const halfBlocks = []; // Para medios bloques en ventanas y junto a castillos
  
  // Calcular offset para centrar todo
  const totalBlockWidth = blocksPerRow * blockWidth;
  const totalBlockHeight = rows * blockHeight;
  const offsetX = (wallWidth - totalBlockWidth) / 2;
  const offsetY = (wallHeight - totalBlockHeight) / 2;
  
  // Determinar posición de ventana/puerta (centrada)
  const windowCenterX = 0;
  const windowCenterY = 0.1; // Altura del alféizar
  
  const doorCenterX = 0;
  const doorCenterY = -wallHeight/2 + actualDoorHeight/2;
  
  // Crear bloques individuales
  for (let row = 0; row < totalRows; row++) {
    // Determinar si es la fila superior de medios bloques
    const isTopHalfBlockRow = addTopBlocks && row === rows;
    const currentRowHeight = isTopHalfBlockRow ? blockHeight/2 : blockHeight;
    
    for (let col = 0; col < blocksPerRow; col++) {
      const posX = -wallWidth/2 + offsetX + col * blockWidth + blockWidth/2;
      const posY = -wallHeight/2 + offsetY + row * blockHeight + (isTopHalfBlockRow ? blockHeight/4 : blockHeight/2);
      
      // Verificar si este bloque está dentro del área de ventana
      let isInWindow = false;
      let isWindowEdge = false;
      if (hasWindow && row < rows) {
        const windowLeft = windowCenterX - actualWindowWidth/2;
        const windowRight = windowCenterX + actualWindowWidth/2;
        const windowBottom = windowCenterY - actualWindowHeight/2;
        const windowTop = windowCenterY + actualWindowHeight/2;
        
        const blockLeft = posX - blockWidth/2;
        const blockRight = posX + blockWidth/2;
        const blockBottom = posY - currentRowHeight/2;
        const blockTop = posY + currentRowHeight/2;
        
        // Bloque completamente dentro de la ventana
        if (blockLeft >= windowLeft && blockRight <= windowRight &&
            blockBottom >= windowBottom && blockTop <= windowTop) {
          isInWindow = true;
        }
        
        // Verificar si es un bloque en el borde de la ventana (para medios bloques)
        if (!isInWindow) {
          // Borde izquierdo de ventana
          if (Math.abs(blockRight - windowLeft) < 0.001 && 
              blockBottom < windowTop && blockTop > windowBottom) {
            isWindowEdge = true;
          }
          // Borde derecho de ventana
          if (Math.abs(blockLeft - windowRight) < 0.001 && 
              blockBottom < windowTop && blockTop > windowBottom) {
            isWindowEdge = true;
          }
        }
      }
      
      // Verificar si este bloque está dentro del área de puerta
      let isInDoor = false;
      if (hasDoor && row < rows) {
        const doorLeft = doorCenterX - actualDoorWidth/2;
        const doorRight = doorCenterX + actualDoorWidth/2;
        const doorBottom = doorCenterY - actualDoorHeight/2;
        const doorTop = doorCenterY + actualDoorHeight/2;
        
        const blockLeft = posX - blockWidth/2;
        const blockRight = posX + blockWidth/2;
        const blockBottom = posY - currentRowHeight/2;
        const blockTop = posY + currentRowHeight/2;
        
        // Bloque completamente dentro de la puerta
        if (blockLeft >= doorLeft && blockRight <= doorRight &&
            blockBottom >= doorBottom && blockTop <= doorTop) {
          isInDoor = true;
        }
      }
      
      // Omitir bloques dentro de ventanas o puertas
      if ((isInWindow || isInDoor) && !isWindowEdge) {
        continue;
      }
      
      // Patrón escalonado: en filas pares, desplazar medio bloque
      const xOffset = (row % 2 === 1) ? blockWidth/2 : 0;
      const finalPosX = posX + xOffset;
      
      // Si el bloque se sale de la pared por el escalonado, omitirlo o convertirlo en medio bloque
      const blockLeftEdge = finalPosX - blockWidth/2;
      const blockRightEdge = finalPosX + blockWidth/2;
      const isOutsideLeft = blockLeftEdge < -wallWidth/2;
      const isOutsideRight = blockRightEdge > wallWidth/2;
      
      // Si el bloque está fuera de los límites por el escalonado
      if (isOutsideLeft || isOutsideRight) {
        // Si está junto a un castillo, crear un medio bloque
        if (adjacentToCastle && (isOutsideLeft || isOutsideRight)) {
          const halfBlockX = isOutsideLeft ? -wallWidth/2 + blockWidth/4 : wallWidth/2 - blockWidth/4;
          halfBlocks.push(
            <mesh 
              key={`halfblock-edge-${col}-${row}`} 
              position={[halfBlockX, posY, 0]} 
              material={blockMaterial}
            >
              <boxGeometry args={[blockWidth/2, currentRowHeight, blockDepth]} />
            </mesh>
          );
        }
        continue;
      }
      
      // Si es un borde de ventana, crear medio bloque
      if (isWindowEdge) {
        // Determinar si es borde izquierdo o derecho
        const blockLeft = finalPosX - blockWidth/2;
        const windowLeft = windowCenterX - actualWindowWidth/2;
        const windowRight = windowCenterX + actualWindowWidth/2;
        
        let halfBlockWidth = blockWidth/2;
        let halfBlockX = finalPosX;
        
        if (Math.abs(blockLeft - windowLeft) < 0.001) {
          // Borde izquierdo de ventana
          halfBlockX = windowLeft - halfBlockWidth/2;
        } else if (Math.abs(blockLeft + blockWidth - windowRight) < 0.001) {
          // Borde derecho de ventana
          halfBlockX = windowRight + halfBlockWidth/2;
        }
        
        halfBlocks.push(
          <mesh 
            key={`halfblock-window-${col}-${row}`} 
            position={[halfBlockX, posY, 0]} 
            material={blockMaterial}
          >
            <boxGeometry args={[halfBlockWidth, currentRowHeight, blockDepth]} />
          </mesh>
        );
        continue;
      }
      
      // Si es un medio bloque de la fila superior
      if (isTopHalfBlockRow) {
        halfBlocks.push(
          <mesh 
            key={`halfblock-top-${col}-${row}`} 
            position={[finalPosX, posY, 0]} 
            material={blockMaterial}
          >
            <boxGeometry args={[blockWidth, blockHeight/2, blockDepth]} />
          </mesh>
        );
        continue;
      }
      
      // Crear bloque normal
      blocks.push(
        <mesh 
          key={`block-${col}-${row}`} 
          position={[finalPosX, posY, 0]} 
          material={blockMaterial}
        >
          <boxGeometry args={[blockWidth, currentRowHeight, blockDepth]} />
        </mesh>
      );
      
      // Juntas horizontales entre bloques (excepto en la última fila normal)
      if (row < rows - 1) {
        const jointPosY = posY + currentRowHeight/2 + jointThickness/2;
        joints.push(
          <mesh 
            key={`joint-h-${col}-${row}`} 
            position={[finalPosX, jointPosY, 0]} 
            material={jointMaterial}
          >
            <boxGeometry args={[blockWidth, jointThickness, blockDepth]} />
          </mesh>
        );
      }
      
      // Juntas verticales entre bloques (solo en filas pares para patrón escalonado)
      if (col < blocksPerRow - 1 && row % 2 === 0 && !isTopHalfBlockRow) {
        const jointPosX = finalPosX + blockWidth/2 + jointThickness/2;
        joints.push(
          <mesh 
            key={`joint-v-${col}-${row}`} 
            position={[jointPosX, posY, 0]} 
            material={jointMaterial}
          >
            <boxGeometry args={[jointThickness, currentRowHeight, blockDepth]} />
          </mesh>
        );
      }
    }
  }

  return (
    <group position={position} rotation={rotation}>
      {blocks}
      {halfBlocks}
      {joints}
    </group>
  );
};

const Floor = ({ position, size }: { position: [number, number, number]; size: [number, number, number] }) => (
  <mesh position={position} material={floorMaterial} receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Componente para cimentación (zapata corrida)
const Foundation = ({ position, size }: { position: [number, number, number]; size: [number, number, number] }) => (
  <mesh position={position} material={foundationMaterial} receiveShadow>
    <boxGeometry args={size} />
  </mesh>
);

// Componente para castillos (columnas de concreto armado en esquinas)
const Castle = ({ position, height = 3.0 }: { position: [number, number, number]; height?: number }) => {
  const castleWidth = 0.25; // 25x25cm
  const castleDepth = 0.25;
  
  return (
    <group position={position}>
      {/* Castillo principal */}
      <mesh material={castleMaterial}>
        <boxGeometry args={[castleWidth, height, castleDepth]} />
      </mesh>
      
      {/* Media columna para cubrir huecos */}
      <mesh position={[castleWidth/4, height/2, 0]} material={castleMaterial}>
        <boxGeometry args={[castleWidth/2, height, castleDepth]} />
      </mesh>
    </group>
  );
};

const Stairs = ({ position, steps = 12, direction = 1 }: { position: [number, number, number]; steps?: number; direction?: number }) => {
  const stepElements = [];
  const stepHeight = 0.18;
  const stepDepth = 0.28;
  const stepWidth = 1.0;

  for (let i = 0; i < steps; i++) {
    stepElements.push(
      <mesh key={i} position={[0, i * stepHeight, i * stepDepth * direction]} material={blockMaterial}>
        <boxGeometry args={[stepWidth, stepHeight, stepDepth]} />
      </mesh>
    );
  }

  return <group position={position}>{stepElements}</group>;
};

// Componente para crear losas con juntas
const Slab = ({ position, size }: { position: [number, number, number]; size: [number, number, number] }) => {
  const slabWidth = size[0];
  const slabDepth = size[2];
  const slabHeight = size[1];
  
  return (
    <group position={position}>
      <mesh material={floorMaterial} receiveShadow>
        <boxGeometry args={[slabWidth, slabHeight, slabDepth]} />
      </mesh>
    </group>
  );
};

export const House = () => {
  const groupRef = useRef<THREE.Group>(null);

  const wallThickness = 0.2;
  const floorHeight = 2.8;
  const foundationHeight = 0.6;

  // Main block dimensions
  const mainWidth = 8;
  const mainDepth = 7;

  // Side wing dimensions (L-shape)
  const wingWidth = 5;
  const wingDepth = 4;

  return (
    <group ref={groupRef}>
      {/* ========== CIMENTACIÓN COMPLETA ========== */}
      
      {/* Zapata corrida perimetral */}
      <Foundation 
        position={[0, -foundationHeight/2, 0]} 
        size={[mainWidth + 1, foundationHeight, mainDepth + 1]} 
      />
      
      {/* Zapata para ala */}
      <Foundation 
        position={[mainWidth/2 + wingWidth/2, -foundationHeight/2, mainDepth/2 - wingDepth/2]} 
        size={[wingWidth + 0.6, foundationHeight, wingDepth + 0.6]} 
      />
      
      {/* Contratrabes de cimentación */}
      <Foundation 
        position={[0, -foundationHeight/2 + 0.15, 0]} 
        size={[mainWidth + 0.8, 0.3, mainDepth + 0.8]} 
      />

      {/* ========== CASTILLOS EN ESQUINAS ========== */}
      
      {/* Castillos principales - planta baja */}
      <Castle position={[-mainWidth/2 + 0.125, floorHeight/2, mainDepth/2 - 0.125]} height={floorHeight} />
      <Castle position={[-mainWidth/2 + 0.125, floorHeight/2, -mainDepth/2 + 0.125]} height={floorHeight} />
      <Castle position={[mainWidth/2 - 0.125, floorHeight/2, -mainDepth/2 + 0.125]} height={floorHeight} />
      <Castle position={[mainWidth/2 - 0.125, floorHeight/2, mainDepth/2 - 0.125]} height={floorHeight} />
      
      {/* Castillos para ala */}
      <Castle position={[mainWidth/2 + wingWidth - 0.125, floorHeight/2, mainDepth/2 - 0.125]} height={floorHeight} />
      <Castle position={[mainWidth/2 + wingWidth - 0.125, floorHeight/2, mainDepth/2 - wingDepth + 0.125]} height={floorHeight} />

      {/* ========== CASTILLOS SEGUNDO PISO ========== */}
      
      <Castle position={[-mainWidth/2 + 0.125, floorHeight + floorHeight/2, mainDepth/2 - 0.125]} height={floorHeight} />
      <Castle position={[-mainWidth/2 + 0.125, floorHeight + floorHeight/2, -mainDepth/2 + 0.125]} height={floorHeight} />
      <Castle position={[mainWidth/2 - 0.125, floorHeight + floorHeight/2, -mainDepth/2 + 0.125]} height={floorHeight} />
      <Castle position={[mainWidth/2 - 0.125, floorHeight + floorHeight/2, mainDepth/2 - 0.125]} height={floorHeight} />

      {/* ========== FIRME DE PISO ========== */}
      <Slab position={[0, 0.1, 0]} size={[mainWidth, 0.2, mainDepth]} />

      {/* ========== PAREDES PRIMER PISO ========== */}
      
      {/* Front wall main block - con puerta */}
      <Wall 
        position={[0, floorHeight / 2, mainDepth / 2 - wallThickness / 2]} 
        size={[mainWidth, floorHeight, wallThickness]} 
        hasDoor
        doorWidth={1.2}  // 3 bloques de ancho (1.2m)
        doorHeight={2.2} // 11 bloques de alto (2.2m)
        addTopBlocks={true} // Agregar medios bloques que toquen el techo
        adjacentToCastle={true} // Está junto a castillos en las esquinas
      />

      {/* Back wall main block */}
      <Wall 
        position={[0, floorHeight / 2, -mainDepth / 2 + wallThickness / 2]} 
        size={[mainWidth, floorHeight, wallThickness]} 
        hasWindow
        windowWidth={1.2}  // 3 bloques de ancho (1.2m)
        windowHeight={1.2} // 6 bloques de alto (1.2m)
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Left wall main block - sin aberturas */}
      <Wall 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight / 2, 0]} 
        size={[wallThickness, floorHeight, mainDepth]} 
        rotation={[0, Math.PI/2, 0]}
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Right wall main block - partial (connects to wing) */}
      <Wall 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight / 2, -(mainDepth - wingDepth) / 4 - wingDepth / 2]} 
        size={[wallThickness, floorHeight, (mainDepth - wingDepth) / 2]} 
        rotation={[0, Math.PI/2, 0]}
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* ========== ALA LATERAL - PRIMER PISO ========== */}
      <Slab position={[mainWidth / 2 + wingWidth / 2, 0.1, mainDepth / 2 - wingDepth / 2]} size={[wingWidth, 0.2, wingDepth]} />

      {/* Wing front wall */}
      <Wall 
        position={[mainWidth / 2 + wingWidth / 2, floorHeight / 2, mainDepth / 2 - wallThickness / 2]} 
        size={[wingWidth, floorHeight, wallThickness]} 
        hasWindow
        windowWidth={1.2}  // 3 bloques
        windowHeight={1.2} // 6 bloques
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Wing right wall - sin aberturas */}
      <Wall 
        position={[mainWidth / 2 + wingWidth - wallThickness / 2, floorHeight / 2, mainDepth / 2 - wingDepth / 2]} 
        size={[wallThickness, floorHeight, wingDepth]} 
        rotation={[0, Math.PI/2, 0]}
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Wing back wall - sin aberturas */}
      <Wall 
        position={[mainWidth / 2 + wingWidth / 2, floorHeight / 2, mainDepth / 2 - wingDepth + wallThickness / 2]} 
        size={[wingWidth, floorHeight, wallThickness]} 
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* ========== LOSA ENTREPISO ========== */}
      <Slab position={[0, floorHeight + 0.1, 0]} size={[mainWidth, 0.2, mainDepth]} />

      {/* ========== PAREDES SEGUNDO PISO ========== */}
      
      {/* Front wall second floor - izquierda */}
      <Wall 
        position={[-mainWidth / 4, floorHeight + floorHeight / 2, mainDepth / 2 - wallThickness / 2]} 
        size={[mainWidth / 2, floorHeight, wallThickness]} 
        hasWindow
        windowWidth={1.2}  // 3 bloques
        windowHeight={1.2} // 6 bloques
        addTopBlocks={true}
        adjacentToCastle={true}
      />
      
      {/* Front wall second floor - derecha */}
      <Wall 
        position={[mainWidth / 4, floorHeight + floorHeight / 2, mainDepth / 2 - wallThickness / 2]} 
        size={[mainWidth / 2, floorHeight, wallThickness]} 
        hasWindow
        windowWidth={1.2}  // 3 bloques
        windowHeight={1.2} // 6 bloques
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Back wall second floor */}
      <Wall 
        position={[0, floorHeight + floorHeight / 2, -mainDepth / 2 + wallThickness / 2]} 
        size={[mainWidth, floorHeight, wallThickness]} 
        hasWindow
        windowWidth={1.6}  // 4 bloques (1.6m)
        windowHeight={1.2} // 6 bloques (1.2m)
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Left wall second floor - sin aberturas */}
      <Wall 
        position={[-mainWidth / 2 + wallThickness / 2, floorHeight + floorHeight / 2, 0]} 
        size={[wallThickness, floorHeight, mainDepth]} 
        rotation={[0, Math.PI/2, 0]}
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* Right wall second floor - sin aberturas */}
      <Wall 
        position={[mainWidth / 2 - wallThickness / 2, floorHeight + floorHeight / 2, 0]} 
        size={[wallThickness, floorHeight, mainDepth]} 
        rotation={[0, Math.PI/2, 0]}
        addTopBlocks={true}
        adjacentToCastle={true}
      />

      {/* ========== LOSA AZOTEA ========== */}
      <Slab position={[0, floorHeight * 2 + 0.1, 0]} size={[mainWidth, 0.15, mainDepth]} />

      {/* ========== TERRAZA SOBRE ALA ========== */}
      <Slab position={[mainWidth / 2 + wingWidth / 2, floorHeight + 0.1, mainDepth / 2 - wingDepth / 2]} size={[wingWidth + 0.1, 0.15, wingDepth + 0.1]} />

      {/* ========== ESCALERAS ========== */}
      <Stairs position={[mainWidth / 2 - 1.2, 0.18, -mainDepth / 2 + 1.8]} steps={15} direction={1} />
    </group>
  );
};

export default House;