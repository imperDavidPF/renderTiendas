import * as THREE from 'three';
import { Arboles } from '../casa/Arboles';
import { Andamio, Materiales } from '../casa/Obra';
import {
  cajaEnMuro, crearCadenas, crearCastillos, crearEscalera, crearFirme, crearLosas, crearMamposteria, crearMuros, crearVarillas,
} from '../casa/geometrias';
import { ALTO_LOSA, AZOTEA, BARANDALES, BASE, CASTILLOS, MUROS, ORILLA_AZOTEA, PRETILES } from '../casa/plano';
import { Piezas } from '../obraNegra/Muro';
import { blockMaterial, jointMaterial } from '../obraNegra/materiales';
import { crearPlaca, crearReborde, unir } from '../render3d/geometrias';
import { crearPBR, sinRepeticion } from '../render3d/materials';

// Aplanado de cemento, todavía sin pintar
const aplanadoMaterial = sinRepeticion(crearPBR('white_plaster_02', 2.5), 0.6);
const castilloMaterial = crearPBR('concrete_wall_008', 2.7, { color: 0xb9bdd0 });
const pisoMaterial = crearPBR('concrete_floor_worn_001', 3, {
  color: new THREE.Color(1.9, 1.8, 1.65), // Mayor que 1 para aclarar la textura, que es muy oscura
});
const varillaMaterial = new THREE.MeshStandardMaterial({ color: 0x8b5a3a, roughness: 0.6, metalness: 0.7 });

// Lo que llevará piedra se queda en block: el recubrimiento se pega directo
const enBlock = MUROS.filter((m) => m.acabado === 'piedra');
const aplanados = MUROS.filter((m) => m.acabado !== 'piedra');
const { blocks, juntas, dalas } = crearMamposteria(enBlock);

const muros = crearMuros([...aplanados, ...PRETILES]);
const estructura = unir([...crearCastillos(CASTILLOS), ...crearCadenas(aplanados), ...dalas]);
const pisos = unir([
  crearPlaca(BASE, -0.1, 0.2),
  crearFirme(),
  ...crearLosas(),
  crearReborde(ORILLA_AZOTEA, 0.15, AZOTEA + ALTO_LOSA, AZOTEA + ALTO_LOSA + 0.2),
  // Sardinel donde irá el barandal de cristal
  ...BARANDALES.map((b) => cajaEnMuro([b.largo, 0.12, 0.14], [0, 0.06, 0], b)),
  crearEscalera(),
]);
const varillas = crearVarillas(CASTILLOS.filter((c) => c.y1 > 8), 0.5);

/** Etapa 2: la casa del plano con muros aplanados y estructura a la vista. */
export const House = () => (
  <group>
    <mesh geometry={muros} material={aplanadoMaterial} castShadow receiveShadow />
    <Piezas piezas={blocks} material={blockMaterial} variarTono />
    <Piezas piezas={juntas} material={jointMaterial} />
    <mesh geometry={estructura} material={castilloMaterial} castShadow receiveShadow />
    <mesh geometry={pisos} material={pisoMaterial} castShadow receiveShadow />
    <Piezas piezas={varillas} material={varillaMaterial} />
    <Andamio position={[2.2, 0, 5.3]} tramos={2} cuerpos={2} />
    <Materiales position={[-3.6, 0, 9]} />
    <Arboles crecimiento={0.93} />
  </group>
);

export default House;
