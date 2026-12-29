import { EffectComposer, N8AO, SMAA, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { esTactil } from './device';

/** Oclusión ambiental y suavizado de bordes. No se monta en dispositivos táctiles. */
export const Effects = () => {
  if (esTactil) return null;

  return (
    <EffectComposer multisampling={0}>
      <N8AO halfRes aoRadius={1.2} distanceFalloff={1} intensity={2.2} quality="medium" />
      {/* El composer desactiva el tone mapping del renderer: hay que aplicarlo aquí */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <SMAA />
    </EffectComposer>
  );
};

export default Effects;
