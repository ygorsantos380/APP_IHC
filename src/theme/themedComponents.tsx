import React, { forwardRef } from 'react';
import {
  ActivityIndicator as NativeActivityIndicator,
  AccessibilityInfo,
  Image,
  Modal,
  Platform,
  Pressable as NativePressable,
  ScrollView as NativeScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  View as NativeView,
} from 'react-native';
import type {
  ActivityIndicatorProps,
  PressableProps,
  ScrollViewProps,
  TextInputProps,
  TextProps,
  StyleProp,
  ViewProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { TemaVisualDinamico, useThemeVisual } from '../context/SettingsContext';
import { resolverCorTema } from './resolveThemeColor';

export { AccessibilityInfo, Image, Modal, Platform, StyleSheet };

type EstiloNativo = ViewStyle | TextStyle;

function aplicarTemaAoEstilo<T extends EstiloNativo>(
  estilo: StyleProp<T>,
  tema: TemaVisualDinamico
): T | undefined {
  const achatado = StyleSheet.flatten(estilo);
  if (!achatado) return undefined;

  const resultado: Record<string, unknown> = { ...achatado };
  const camposDeCor = [
    'backgroundColor',
    'borderBottomColor',
    'borderColor',
    'borderLeftColor',
    'borderRightColor',
    'borderTopColor',
    'color',
    'outlineColor',
    'shadowColor',
    'textDecorationColor',
    'tintColor',
  ] as const;

  for (const campo of camposDeCor) {
    resultado[campo] = resolverCorTema(resultado[campo], campo, tema);
  }

  return resultado as T;
}

export const View = forwardRef<
  React.ElementRef<typeof NativeView>,
  ViewProps
>(function ViewComTema({ style, ...props }, ref) {
  const temaVisual = useThemeVisual();
  return (
    <NativeView
      {...props}
      ref={ref}
      style={aplicarTemaAoEstilo<ViewStyle>(style, temaVisual)}
    />
  );
});

export const Text = forwardRef<
  React.ElementRef<typeof NativeText>,
  TextProps
>(function TextComTema({ style, ...props }, ref) {
  const temaVisual = useThemeVisual();
  return (
    <NativeText
      {...props}
      ref={ref}
      style={aplicarTemaAoEstilo<TextStyle>(style, temaVisual)}
    />
  );
});

export const Pressable = forwardRef<
  React.ElementRef<typeof NativePressable>,
  PressableProps
>(function PressableComTema({ style, ...props }, ref) {
  const temaVisual = useThemeVisual();
  const estiloComTema: PressableProps['style'] =
    typeof style === 'function'
      ? (estado) =>
          aplicarTemaAoEstilo<ViewStyle>(style(estado), temaVisual)
      : aplicarTemaAoEstilo<ViewStyle>(style, temaVisual);

  return <NativePressable {...props} ref={ref} style={estiloComTema} />;
});

export const ScrollView = forwardRef<
  React.ElementRef<typeof NativeScrollView>,
  ScrollViewProps
>(function ScrollViewComTema(
  { style, contentContainerStyle, ...props },
  ref
) {
  const temaVisual = useThemeVisual();
  return (
    <NativeScrollView
      {...props}
      ref={ref}
      style={aplicarTemaAoEstilo<ViewStyle>(style, temaVisual)}
      contentContainerStyle={aplicarTemaAoEstilo<ViewStyle>(
        contentContainerStyle,
        temaVisual
      )}
    />
  );
});

export const TextInput = forwardRef<
  React.ElementRef<typeof NativeTextInput>,
  TextInputProps
>(function TextInputComTema(
  { style, placeholderTextColor, selectionColor, ...props },
  ref
) {
  const temaVisual = useThemeVisual();
  return (
    <NativeTextInput
      {...props}
      ref={ref}
      style={aplicarTemaAoEstilo<TextStyle>(style, temaVisual)}
      placeholderTextColor={
        resolverCorTema(placeholderTextColor, 'color', temaVisual) as
          | TextInputProps['placeholderTextColor']
          | undefined
      }
      selectionColor={
        resolverCorTema(selectionColor, 'color', temaVisual) as
          | TextInputProps['selectionColor']
          | undefined
      }
    />
  );
});

export const ActivityIndicator: React.FC<ActivityIndicatorProps> = ({
  color,
  ...props
}) => {
  const temaVisual = useThemeVisual();
  return (
    <NativeActivityIndicator
      {...props}
      color={
        resolverCorTema(color, 'color', temaVisual) as
          | ActivityIndicatorProps['color']
          | undefined
      }
    />
  );
};
