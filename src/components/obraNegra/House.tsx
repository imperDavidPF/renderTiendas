import * as THREE from 'three';
import { Arboles } from '../casa/Arboles';
import { Andamio, Cimbra, Materiales } from '../casa/Obra';
import { crearCastillos, crearEscalera, crearFirme, crearLosas, crearMamposteria, crearVarillas } from '../casa/geometrias';
import { BASE, CASTILLOS, MUROS, PRETILES } from '../casa/plano';
import { crearPlaca, unir } from '../render3d/geometrias';
import { Piezas } from './Muro';
import { blockMaterial, castleMaterial, floorMaterial, foundationMaterial, jointMaterial } from './materiales';

const varillaMaterial = new THREE.MeshStandardMaterial({ color: 0x7d4a2e, roughness: 0.75, metalness: 0.45 });

const { blocks, juntas, dalas } = crearMamposteria([...MUROS, ...PRETILES]);
const cimentacion = crearPlaca(BASE, -0.4, 0.2);
const estructura = unir([...crearCastillos(CASTILLOS), ...dalas]);
const losas = unir([crearFirme(), ...crearLosas(), crearEscalera()]);
const varillas = crearVarillas(CASTILLOS, 0.9);

/** Etapa 1: la casa del plano en block, con castillos, dalas y losas recién coladas. */
export const House = () => (
  <group>
    <mesh geometry={cimentacion} material={foundationMaterial} castShadow receiveShadow />
    <Piezas piezas={blocks} material={blockMaterial} variarTono />
    <Piezas piezas={juntas} material={jointMaterial} />
    <mesh geometry={estructura} material={castleMaterial} castShadow receiveShadow />
    <mesh geometry={losas} material={floorMaterial} castShadow receiveShadow />
    <Piezas piezas={varillas} material={varillaMaterial} />
    <Cimbra />
    <Andamio position={[-7.3, 0, 3.2]} giro={Math.PI / 2} tramos={2} cuerpos={3} />
    <Materiales position={[5.6, 0, 8.4]} />
    <Arboles crecimiento={0.85} />
  </group>
);

export default House;
