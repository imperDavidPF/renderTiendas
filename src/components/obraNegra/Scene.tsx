import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Suspense, useState } from 'react';
import House from './House';
import Controls from './Controls';



// Suelo simple
const Ground = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
    <planeGeometry args={[50, 50]} />
    <meshStandardMaterial 
      color={0x707070}
      roughness={0.9}
      metalness={0.1}
    />
  </mesh>
);

interface SceneContentProps {
  viewMode: 'exterior' | 'interior';
  cameraPosition: [number, number, number];
}

const SceneContent = ({ viewMode, cameraPosition }: SceneContentProps) => {
  return (
    <>
      <PerspectiveCamera 
        makeDefault 
        position={cameraPosition} 
        fov={viewMode === 'interior' ? 70 : 50}
      />
      
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={viewMode === 'interior' ? 1 : 3}
        maxDistance={viewMode === 'interior' ? 15 : 40}
        target={viewMode === 'interior' ? [0, 1.5, 0] : [0, 2, 0]}
      />

      {/* Iluminación para obra gris */}
      <ambientLight intensity={0.8} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-5, 15, -5]} intensity={0.3} />
      
      {/* Suelo */}
      <Ground />
      
      {/* Casa */}
      <House />
    </>
  );
};

export const Scene = () => {
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');
  const [cameraPosition, setCameraPosition] = useState<[number, number, number]>([12, 8, 12]);

  const handleViewChange = (mode: 'exterior' | 'interior') => {
    setViewMode(mode);
    if (mode === 'interior') {
      setCameraPosition([0, 1.7, 4]);
    } else {
      setCameraPosition([12, 8, 12]);
    }
  };

  const handlePresetView = (preset: string) => {
    switch (preset) {
      case 'front':
        setCameraPosition([0, 5, 15]);
        setViewMode('exterior');
        break;
      case 'back':
        setCameraPosition([0, 5, -15]);
        setViewMode('exterior');
        break;
      case 'left':
        setCameraPosition([-15, 5, 0]);
        setViewMode('exterior');
        break;
      case 'right':
        setCameraPosition([15, 5, 0]);
        setViewMode('exterior');
        break;
      case 'top':
        setCameraPosition([0, 25, 0.1]);
        setViewMode('exterior');
        break;
      case 'reset':
        setCameraPosition([12, 8, 12]);
        setViewMode('exterior');
        break;
      case 'interior':
        handleViewChange('interior');
        break;
      default:
        setCameraPosition([12, 8, 12]);
    }
  };

  return (
    <div className="relative w-full h-screen bg-gray-200">
      <Canvas 
        shadows 
        className="w-full h-full"
      >
        <Suspense fallback={null}>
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