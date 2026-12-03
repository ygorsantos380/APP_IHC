import React from 'react';
import NativeSvg, { SvgProps } from 'react-native-svg';
import { TemaVisualDinamico, useThemeVisual } from '../context/SettingsContext';
import { resolverCorTema } from './resolveThemeColor';

function mapearElementoSvg(
  elemento: React.ReactNode,
  tema: TemaVisualDinamico
): React.ReactNode {
  return React.Children.map(elemento, (filho) => {
    if (!React.isValidElement<Record<string, unknown>>(filho)) return filho;

    const propriedades = filho.props;
    const novasPropriedades: Record<string, unknown> = {};

    for (const [chave, valor] of Object.entries(propriedades)) {
      if (chave === 'children') {
        novasPropriedades.children = mapearElementoSvg(valor as React.ReactNode, tema);
      } else if (chave === 'fill' || chave === 'stroke' || chave === 'color') {
        novasPropriedades[chave] = resolverCorTema(valor, chave, tema);
      } else {
        novasPropriedades[chave] = valor;
      }
    }

    return React.cloneElement(filho, novasPropriedades);
  });
}

const ThemedSvg: React.FC<SvgProps> = ({ children, fill, stroke, color, ...props }) => {
  const temaVisual = useThemeVisual();
  return (
    <NativeSvg
      {...props}
      fill={resolverCorTema(fill, 'fill', temaVisual) as SvgProps['fill']}
      stroke={resolverCorTema(stroke, 'stroke', temaVisual) as SvgProps['stroke']}
      color={resolverCorTema(color, 'color', temaVisual) as SvgProps['color']}
    >
      {mapearElementoSvg(children, temaVisual)}
    </NativeSvg>
  );
};

export { G, Path, Defs, ClipPath, Rect, Circle } from 'react-native-svg';
export const Svg = ThemedSvg;
export default ThemedSvg;
