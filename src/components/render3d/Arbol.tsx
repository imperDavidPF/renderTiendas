import { arbustoGeometria, cortezaMaterial, hojasMaterial, obtenerArbol } from './vegetacion';

interface ArbolProps {
  position: [number, number, number];
  height?: number;
  /** Forma del árbol (0, 1, 2...). Cada número da un árbol distinto. */
  variante?: number;
}

export const Arbol = ({ position, height = 5, variante = 0 }: ArbolProps) => {
  const { madera, hojas, alto } = obtenerArbol(variante);
  return (
    <group position={position} scale={height / alto} rotation={[0, position[0] * 1.7, 0]} dispose={null}>
      <mesh geometry={madera} material={cortezaMaterial} castShadow receiveShadow />
      <mesh geometry={hojas} material={hojasMaterial} castShadow receiveShadow />
    </group>
  );
};

export const Arbusto = ({ position }: { position: [number, number, number] }) => (
  <mesh position={position} geometry={arbustoGeometria} material={hojasMaterial} castShadow receiveShadow dispose={null} />
);

export default Arbol;
