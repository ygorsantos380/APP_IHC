import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from '../theme/themedComponents';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/models';
import {
  accessibility,
  borders,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';
import { CameraIcon, FecharIcon, LapisIcon, MaisIcon } from './icons/FigmaIcons';

interface AddMedicationMenuProps {
  onSelectManual: () => void;
  onSelectScan?: () => void;
}

type AddMenuNavProp = NativeStackNavigationProp<
  RootStackParamList & {
    EscanearMedicacao: undefined;
    SaibaMaisEscanear: { origem?: 'menu' | 'camera' } | undefined;
  }
>;

/**
 * Botão flutuante "+ Adicionar remédio" com menu expansível de opções
 * fiel ao frame "Pop-up · Adicionar remédio · Home" (node-id: 325:14 / 325:15).
 */
export const AddMedicationMenu: React.FC<AddMedicationMenuProps> = ({
  onSelectManual,
}) => {
  const [menuAberto, setMenuAberto] = useState(false);
  const navigation = useNavigation<AddMenuNavProp>();

  const handleSelecionarRemedio = () => {
    setMenuAberto(false);
    onSelectManual();
  };

  const handleEscanearReceita = () => {
    setMenuAberto(false);
    navigation.navigate('EscanearMedicacao');
  };

  if (!menuAberto) {
    return (
      <Pressable
        onPress={() => setMenuAberto(true)}
        style={styles.fabButton}
        accessibilityRole="button"
        accessibilityLabel="Adicionar remédio"
        accessibilityHint="Abre as opções para escanear receita ou selecionar remédio manualmente"
        accessibilityState={{ expanded: false, disabled: false }}
      >
        <View style={styles.fabIconContainer}>
          <MaisIcon color={colors.surface.card} />
        </View>
        <Text style={styles.fabText}>Adicionar remédio</Text>
      </Pressable>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Fundo semitransparente · tocar para fechar (node-id: 325:15) */}
      <Pressable
        onPress={() => setMenuAberto(false)}
        style={styles.backdrop}
        accessibilityRole="button"
        accessibilityLabel="Fundo semitransparente, tocar para fechar menu"
        accessibilityHint="Fecha o menu de opções de adicionar remédio"
        accessibilityState={{ disabled: false }}
      />

      {/* Opção 1: Escanear receita (node-id: 325:17) */}
      <Pressable
        onPress={handleEscanearReceita}
        style={[styles.menuOptionButton, styles.optionScan]}
        accessibilityRole="button"
        accessibilityLabel="Escanear receita"
        accessibilityHint="Cadastrar medicação escaneando a receita médica"
        accessibilityState={{ disabled: false }}
      >
        <View style={styles.icon24}>
          <CameraIcon color={colors.surface.card} />
        </View>
        <Text style={styles.optionScanText}>Escanear receita</Text>
      </Pressable>

      {/* Opção 2: Selecionar remédio (node-id: 325:22) */}
      <Pressable
        onPress={handleSelecionarRemedio}
        style={[styles.menuOptionButton, styles.optionSelect]}
        accessibilityRole="button"
        accessibilityLabel="Selecionar remédio"
        accessibilityHint="Abre o formulário de cadastro manual de medicação"
        accessibilityState={{ disabled: false }}
      >
        <View style={styles.icon20}>
          <LapisIcon color={colors.action.primaria} />
        </View>
        <Text style={styles.optionSelectText}>Selecionar remédio</Text>
      </Pressable>

      {/* Botão Fechar menu (node-id: 325:26) */}
      <Pressable
        onPress={() => setMenuAberto(false)}
        style={styles.closeFabButton}
        accessibilityRole="button"
        accessibilityLabel="Fechar menu"
        accessibilityHint="Fecha as opções de adicionar remédio"
        accessibilityState={{ expanded: true, disabled: false }}
      >
        <View style={styles.fabIconContainer}>
          <FecharIcon color={colors.surface.card} />
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  fabButton: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.lg,
    width: 212,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.fab,
    backgroundColor: colors.action.primaria,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    ...shadows.fab,
  },
  fabIconContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.surface.card,
    textAlign: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.complementar.verde25,
    opacity: 0.28,
  },
  menuOptionButton: {
    position: 'absolute',
    right: spacing.xl,
    width: 240,
    height: 52,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.menuPill,
    paddingHorizontal: spacing.lgPlus,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
    ...shadows.menuOption,
  },
  optionScan: {
    bottom: 160,
    backgroundColor: colors.action.primaria,
  },
  optionScanText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.surface.card,
  },
  optionSelect: {
    bottom: 96,
    backgroundColor: colors.surface.card,
    borderWidth: borders.width.thin,
    borderColor: colors.complementar.verde30,
  },
  optionSelectText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.text.principal,
  },
  icon24: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon20: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeFabButton: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.pill,
    backgroundColor: colors.action.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
});
