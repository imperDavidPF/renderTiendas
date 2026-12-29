import * as THREE from 'three';
import type { Muro } from '../casa/plano';

export const MARCO = 0.05;
export const FONDO_MARCO = 0.1;

export const herreriaMaterial = new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.38, metalness: 0.6 });
export const vidrioMaterial = new THREE.MeshStandardMaterial({
  color: 0x9fc4d8, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0.6, envMapIntensity: 1.5, depthWrite: false,
});

/** Hacia dónde queda la calle en un muro de fachada, en su z local */
export const haciaAfuera = ({ centro: [x, z], girado, radio }: Muro) => (radio ? 1 : Math.sign(girado ? x : z));
