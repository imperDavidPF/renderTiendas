import * as THREE from 'three';

const loader = new THREE.TextureLoader();

/**
 * Material PBR a partir de public/textures/<nombre>/{diff,normal,rough}.webp
 * `metros` es cuánto mide una repetición de la textura. Usar junto con <BoxUV>.
 * Con `soloRelieve` se ignora el color de la textura (p. ej. para un muro pintado).
 */
export const crearPBR = (
  nombre: string,
  metros: number,
  opciones: THREE.MeshStandardMaterialParameters = {},
  soloRelieve = false,
) => {
  const cargar = (mapa: 'diff' | 'normal' | 'rough') => {
    const textura = loader.load(`${import.meta.env.BASE_URL}textures/${nombre}/${mapa}.webp`);
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.setScalar(1 / metros);
    textura.anisotropy = 8;
    if (mapa === 'diff') textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
  };

  return new THREE.MeshStandardMaterial({
    map: soloRelieve ? null : cargar('diff'),
    normalMap: cargar('normal'),
    roughnessMap: cargar('rough'),
    ...opciones,
  });
};

/**
 * Disimula la repetición de la textura en superficies grandes: mezcla dos muestras
 * giradas según un ruido suave y baja el contraste de las manchas (0 = liso, 1 = original).
 */
export const sinRepeticion = (material: THREE.MeshStandardMaterial, contraste: number) => {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        float azarMancha(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ruidoMancha(vec2 p) {
          vec2 i = floor(p), f = smoothstep(0.0, 1.0, fract(p));
          return mix(mix(azarMancha(i), azarMancha(i + vec2(1, 0)), f.x), mix(azarMancha(i + vec2(0, 1)), azarMancha(i + vec2(1, 1)), f.x), f.y);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec4 muestraA = texture2D(map, vMapUv);
        vec4 muestraB = texture2D(map, vec2(-vMapUv.y, vMapUv.x) * 0.61 + 0.37);
        vec4 promedio = texture2D(map, vMapUv, 12.0); // El mipmap más chico es el color medio
        vec4 mezcla = mix(muestraA, muestraB, smoothstep(0.3, 0.7, ruidoMancha(vMapUv * 1.7)));
        diffuseColor *= mix(promedio, mezcla, ${contraste.toFixed(2)});`,
      );
  };
  material.customProgramCacheKey = () => `sinRepeticion-${contraste}`;
  return material;
};
