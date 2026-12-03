import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from '../theme/themedComponents';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/models';
import {
  accessibility,
  borders,
  colors,
  spacing,
  typography,
} from '../theme/tokens';
import { SetaVoltarIcon } from '../components/icons/FigmaIcons';

type ScanStackParamList = RootStackParamList & {
  SaibaMaisEscanear: { origem?: 'menu' | 'camera' } | undefined;
  EscanearMedicacao: undefined;
};

/**
 * Tela "Saiba mais sobre escanear" fiel ao frame 210:12 do Figma.
 * Aberta a partir do botão "Saiba mais" na tela "Escanear receita",
 * retornando para "Escanear receita" ao clicar em "Voltar" ou "Voltar para escanear".
 */
export const SaibaMaisEscanearScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ScanStackParamList>>();

  const handleVoltarParaEscanear = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('EscanearMedicacao');
    }
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Botão superior Voltar para escanear (node-id: 210:13) */}
        <View style={styles.topBarRow}>
          <Pressable
            onPress={handleVoltarParaEscanear}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityHint="Retorna para a tela Escanear receita"
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.backIconContainer}>
              <SetaVoltarIcon color={colors.action.primaria} />
            </View>
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>
        </View>

        {/* Título principal (node-id: 210:17) */}
        <Text
          style={styles.pageTitle}
          accessibilityRole="header"
          accessibilityLabel="Saiba mais sobre escanear"
        >
          {'Saiba mais sobre\nescanear'}
        </Text>

        {/* Bloco explicativo "Como funciona o escaneamento" (node-id: 210:18) */}
        <View style={styles.contentSection}>
          <Text style={styles.paragraphText}>
            Uma IA identifica os medicamentos na foto da receita ou da caixa e
            preenche os campos automaticamente.
          </Text>

          <Text
            style={styles.sectionHeading}
            accessibilityRole="header"
          >
            Um item para cada período
          </Text>

          <Text style={styles.paragraphText}>
            Quando a receita indica um intervalo entre as doses, a IA cria itens
            separados e os adiciona à lista.
          </Text>

          {/* Card de Exemplo · Losartana de 12/12 horas (node-id: 210:25) */}
          <View
            style={styles.exampleCard}
            accessible={true}
            accessibilityLabel="Exemplo: Na receita, Losartana 50 miligramas, tomar de 12 em 12 horas. A IA adiciona dois itens à lista: Losartana 50 miligramas no período Manhã e Losartana 50 miligramas no período Noite."
          >
            <Text style={styles.exampleTag}>NA RECEITA</Text>
            <Text style={styles.exampleMedTitle}>Losartana 50 mg</Text>
            <Text style={styles.exampleFrequency}>Tomar de 12/12 horas</Text>

            <Text style={styles.exampleSubheading}>
              A IA adiciona dois itens à lista:
            </Text>

            {/* Item 1 · Losartana · Manhã (node-id: 210:30) */}
            <View style={styles.generatedItemBox}>
              <View style={styles.generatedItemTextCol}>
                <Text style={styles.generatedItemName}>Losartana 50 mg</Text>
                <Text style={styles.generatedItemCaption}>
                  Período pré-selecionado
                </Text>
              </View>
              <View style={styles.periodBadge}>
                <Text style={styles.periodBadgeText}>Manhã</Text>
              </View>
            </View>

            {/* Item 2 · Losartana · Noite (node-id: 210:35) */}
            <View style={styles.generatedItemBox}>
              <View style={styles.generatedItemTextCol}>
                <Text style={styles.generatedItemName}>Losartana 50 mg</Text>
                <Text style={styles.generatedItemCaption}>
                  Período pré-selecionado
                </Text>
              </View>
              <View style={styles.periodBadge}>
                <Text style={styles.periodBadgeText}>Noite</Text>
              </View>
            </View>
          </View>

          {/* Orientação final (node-id: 210:40, 210:41) */}
          <View style={styles.footerNoticeBlock}>
            <Text style={styles.footerNoticeTitle}>
              Confira antes de salvar
            </Text>
            <Text style={styles.footerNoticeText}>
              Revise os medicamentos, as doses e os períodos com a receita antes
              de adicionar à sua lista.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Botão primário inferior (node-id: 210:42) */}
      <View style={styles.bottomBar}>
        <Pressable
          onPress={handleVoltarParaEscanear}
          style={styles.primaryCtaButton}
          accessibilityRole="button"
          accessibilityLabel="Voltar para escanear"
          accessibilityHint="Retorna para a tela Escanear receita"
          accessibilityState={{ disabled: false }}
        >
          <Text style={styles.primaryCtaText}>Voltar para escanear</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.surface.fundo,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 36,
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 88,
    minHeight: accessibility.minTouchTarget,
    gap: spacing.sm,
  },
  backIconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.action.primaria,
  },
  directCameraPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: borders.radius.pill,
    backgroundColor: colors.surface.suave,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
    gap: spacing.sm,
  },
  directCameraPillText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.action.primaria,
  },
  pageTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 30,
    color: colors.text.principal,
    marginBottom: spacing.xl,
  },
  contentSection: {
    width: '100%',
    gap: spacing.lg,
  },
  paragraphText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.secundario,
  },
  sectionHeading: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    color: colors.text.principal,
    marginTop: spacing.xs,
  },
  exampleCard: {
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    padding: 15,
    marginTop: spacing.xs,
  },
  exampleTag: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.sm,
    lineHeight: 18,
    color: colors.text.secundario,
    marginBottom: 8,
  },
  exampleMedTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 28,
    color: colors.text.principal,
    marginBottom: 6,
  },
  exampleFrequency: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.secundario,
    marginBottom: 12,
  },
  exampleSubheading: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secundario,
    marginBottom: 12,
  },
  generatedItemBox: {
    width: '100%',
    minHeight: 64,
    backgroundColor: colors.surface.fundo,
    borderRadius: borders.radius.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  generatedItemTextCol: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  generatedItemName: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.secundario,
  },
  generatedItemCaption: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.sm,
    lineHeight: 18,
    color: colors.text.secundario,
    marginTop: 4,
  },
  periodBadge: {
    width: 92,
    height: 28,
    borderRadius: borders.radius.timeBlock,
    backgroundColor: colors.action.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodBadgeText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.surface.card,
    textAlign: 'center',
  },
  footerNoticeBlock: {
    marginTop: spacing.xs,
    gap: 6,
  },
  footerNoticeTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.secundario,
  },
  footerNoticeText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secundario,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface.fundo,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  primaryCtaButton: {
    width: '100%',
    height: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.complementar.verde16,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.surface.card,
    textAlign: 'center',
  },
});
