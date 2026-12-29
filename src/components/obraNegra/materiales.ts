import * as THREE from 'three';
import { crearPBR } from '../render3d/materials';

// Material para bloques de concreto - gris oscuro de obra negra
export const blockMaterial = crearPBR('concrete_wall_008', 4, { color: new THREE.Color(0.9, 0.96, 1.16) });

// Material para juntas entre bloques - cemento gris más claro
export const jointMaterial = new THREE.MeshStandardMaterial({
  color: 0xa3a19c,
  roughness: 0.8,
  metalness: 0.05,
});

// Material para pisos - concreto gris claro
export const floorMaterial = crearPBR('concrete_floor_worn_001', 3, {
  color: new THREE.Color(1.9, 1.8, 1.65), // Mayor que 1 para aclarar la textura, que es muy oscura
});

// Material para cimentación - concreto oscuro
export const foundationMaterial = crearPBR('concrete_wall_008', 2.7, { color: 0x989aa8 });

// Material para castillos - concreto armado
export const castleMaterial = crearPBR('concrete_wall_008', 2.7, { color: 0xa9abba });
