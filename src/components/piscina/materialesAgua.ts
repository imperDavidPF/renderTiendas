import * as THREE from 'three';
import { NIVEL_AGUA } from './medidas';

/** Segundos transcurridos; mueve las olas y los reflejos del fondo. */
export const tiempo = { value: 0 };

const RUIDO = /* glsl */ `
  uniform float uTiempo;
  varying vec3 vMundo;
  float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
  }
`;

const animar = (material: THREE.MeshStandardMaterial, cambios: [string, string][]) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempo;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${RUIDO}`);
    for (const [buscar, poner] of cambios) {
      shader.fragmentShader = shader.fragmentShader.replace(buscar, poner);
    }
  };
  // Evita que Three reutilice el shader de otro material con los mismos parámetros
  material.customProgramCacheKey = () => cambios.map(([, poner]) => poner).join();
  return material;
};

// Mosaico veneciano: piezas de 5 cm en varios tonos de azul
const crearMosaico = () => {
  const piezas = 16;
  const lado = 32;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = piezas * lado;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#d5e6e8';
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  for (let i = 0; i < piezas * piezas; i++) {
    const azar = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const azar2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
    c.fillStyle = `hsl(${188 + azar * 16} ${45 + azar2 * 25}% ${50 + azar2 * 24}%)`;
    c.fillRect((i % piezas) * lado + 1.5, Math.floor(i / piezas) * lado + 1.5, lado - 3, lado - 3);
  }
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.setScalar(1 / (piezas * 0.05));
  textura.anisotropy = 8;
  return textura;
};

/** Mosaico que, bajo el agua, se tiñe con la profundidad y muestra los destellos del sol. */
export const mosaicoMaterial = animar(new THREE.MeshStandardMaterial({ map: crearMosaico(), roughness: 0.25 }), [
  [
    '#include <map_fragment>',
    /* glsl */ `#include <map_fragment>
    float hondo = max(0.0, ${NIVEL_AGUA.toFixed(2)} - vMundo.y);
    diffuseColor.rgb *= exp(-hondo * vec3(0.75, 0.13, 0.07));`,
  ],
  [
    '#include <emissivemap_fragment>',
    /* glsl */ `#include <emissivemap_fragment>
    if (hondo > 0.0) {
      vec2 q = vMundo.xz * 2.1 + vMundo.y * 1.3;
      q += 0.55 * vec2(ruido(q * 0.9 + uTiempo * 0.35), ruido(q * 0.9 + 9.0 - uTiempo * 0.3));
      float a = 1.0 - abs(ruido(q + uTiempo * 0.22) * 2.0 - 1.0);
      float b = 1.0 - abs(ruido(q * 1.35 + 5.0 - uTiempo * 0.27) * 2.0 - 1.0);
      totalEmissiveRadiance += diffuseColor.rgb * (pow(a, 9.0) + pow(b, 9.0)) * 0.9 * smoothstep(0.0, 0.3, hondo);
    }`,
  ],
]);

/** Agua: transparente vista desde arriba y reflejante en ángulos rasantes. */
export const aguaMaterial = animar(
  new THREE.MeshStandardMaterial({
    color: 0x1a93ad,
    roughness: 0.04,
    transparent: true,
    depthWrite: false,
    envMapIntensity: 1.3,
  }),
  [
    [
      '#include <clipping_planes_pars_fragment>',
      /* glsl */ `#include <clipping_planes_pars_fragment>
      float ola(vec2 p) {
        return ruido(p * 2.2 + uTiempo * vec2(0.45, 0.3)) * 0.6
          + ruido(p * 4.7 - uTiempo * vec2(0.4, 0.6)) * 0.28
          + ruido(p * 9.5 + uTiempo * vec2(-0.7, 0.5)) * 0.1;
      }`,
    ],
    [
      '#include <normal_fragment_maps>',
      /* glsl */ `
      float h = ola(vMundo.xz);
      vec2 pendiente = vec2(ola(vMundo.xz + vec2(0.02, 0.0)) - h, ola(vMundo.xz + vec2(0.0, 0.02)) - h) / 0.02;
      normal = normalize((viewMatrix * vec4(normalize(vec3(-pendiente.x * 0.07, 1.0, -pendiente.y * 0.07)), 0.0)).xyz);`,
    ],
    [
      '#include <opaque_fragment>',
      /* glsl */ `
      float rasante = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
      diffuseColor.a = mix(0.3, 0.92, rasante);
      #include <opaque_fragment>`,
    ],
  ],
);
