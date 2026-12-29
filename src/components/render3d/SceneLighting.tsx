import { Environment } from '@react-three/drei';
import { esTactil } from './device';

// HDRI "kloofendal_48d_partly_cloudy_puresky" (Poly Haven, CC0), con el disco solar
// recortado: el sol lo pone la luz direccional, que sí proyecta sombras.
const HDRI = `${import.meta.env.BASE_URL}hdri/cielo.hdr`;

// Misma dirección que el sol visible en el HDRI
const POSICION_SOL: [number, number, number] = [22, 30, 15];

// Color del HDRI a la altura del horizonte, para que el terreno se funda con el cielo
const COLOR_HORIZONTE = '#8c92a3';

const TAMANO_SOMBRA = esTactil ? 1024 : 2048;

/** Cielo, sol con sombras y niebla que disimula el borde del terreno. */
export const SceneLighting = () => (
  <>
    <Environment files={HDRI} background environmentIntensity={0.9} />
    <fog attach="fog" args={[COLOR_HORIZONTE, 40, 180]} />
    <ambientLight intensity={0.15} />
    <directionalLight
      position={POSICION_SOL}
      intensity={3}
      color="#fff3e0"
      castShadow
      shadow-mapSize={[TAMANO_SOMBRA, TAMANO_SOMBRA]}
      shadow-radius={2.5}
      shadow-normalBias={0.04}
      shadow-bias={-0.0003}
      shadow-camera-near={1}
      shadow-camera-far={80}
      shadow-camera-left={-20}
      shadow-camera-right={20}
      shadow-camera-top={20}
      shadow-camera-bottom={-20}
    />
  </>
);

export default SceneLighting;
