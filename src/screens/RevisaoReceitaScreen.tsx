import React, { useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from '../theme/themedComponents';
import Svg, { Path } from '../theme/themedSvg';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/models';
import {
  extrairMedicamentosDaReceitaPorIA,
  MedicamentoExtraidoReceita,
} from '../services/receiptAiService';
import {
  accessibility,
  borders,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';
import { SetaVoltarIcon } from '../components/icons/FigmaIcons';

type ScanStackParamList = RootStackParamList & {
  EscanearMedicacao: undefined;
  RevisaoReceita:
    | {
        imageUri?: string;
        imageBase64?: string | null;
      }
    | undefined;
  ReceitaMultiplos: {
    medicamentosExtraidos: MedicamentoExtraidoReceita[];
    origemExtracao: 'gemini' | 'fallback_prototipo';
  };
};

const TirarOutraIcon: React.FC = () => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <Path
      d="M15 5L5 15M5 5L15 15"
      stroke="#1E5B23"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ConfirmarFotoCheckIcon: React.FC = () => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <Path
      d="M16.6667 5L7.5 14.1667L3.33333 10"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * Tela "Revisão da foto da receita" fiel ao frame 130:2 do Figma.
 * Exibe uma área ampla de visualização da foto capturada/selecionada para que o usuário
 * confirme se está nítida e legível, e envia a imagem em Base64 para a API do Gemini (RF01).
 */
export const RevisaoReceitaScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ScanStackParamList>>();
  const route = useRoute<RouteProp<ScanStackParamList, 'RevisaoReceita'>>();

  const imageUri = route.params?.imageUri;
  const imageBase64 = route.params?.imageBase64;

  const [processandoIA, setProcessandoIA] = useState<boolean>(false);

  const handleTirarOutra = () => {
    if (processandoIA) return;
    navigation.goBack();
  };

  const handleConfirmarFoto = async () => {
    if (processandoIA) return;
    setProcessandoIA(true);

    try {
      AccessibilityInfo.announceForAccessibility(
        'Analisando a foto da receita com inteligência artificial. Aguarde um instante.'
      );
    } catch {
      // Ignorado se não suportado
    }

    const resultado = await extrairMedicamentosDaReceitaPorIA({
      imageUri,
      imageBase64,
    });

    setProcessandoIA(false);

    try {
      AccessibilityInfo.announceForAccessibility(
        `${resultado.medicamentos.length} medicações detectadas na receita. Confira os dados antes de salvar.`
      );
    } catch {
      // Ignorado se não suportado
    }

    navigation.navigate('ReceitaMultiplos', {
      medicamentosExtraidos: resultado.medicamentos,
      origemExtracao: resultado.origem,
    });
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da revisão (node-id: 130:3) */}
        <View style={styles.headerSection}>
          <Pressable
            onPress={handleTirarOutra}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityHint="Retorna para a câmera para tirar outra foto"
            accessibilityState={{ disabled: processandoIA }}
          >
            <View style={styles.backIconContainer}>
              <SetaVoltarIcon color={colors.action.primaria} />
            </View>
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>

          <Text
            style={styles.pageTitle}
            accessibilityRole="header"
            accessibilityLabel="Confirmar foto da receita"
          >
            Confirmar foto da receita
          </Text>
        </View>

        {/* Área ampliada de pré-visualização da foto capturada (node-id: 130:4 / 130:6) */}
        <View style={styles.previewSection}>
          <View
            style={styles.photoCard}
            accessible={true}
            accessibilityRole="image"
            accessibilityLabel={
              imageUri
                ? 'Foto capturada da receita médica exibida em tamanho ampliado para conferência'
                : 'Foto capturada da receita médica: Prescrição na prática, 4 fármacos: Losartana 50 mg, Clortalidona 25 mg, Anlodipino 10 mg e Espironolactona 25 mg'
            }
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.capturedImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.prescriptionPaper}>
                <Text style={styles.paperTitle}>Prescrição na prática</Text>
                <Text style={styles.paperSubtitle}>4 fármacos</Text>
                <Text style={styles.paperSectionTitle}>
                  Prescrição otimizada:
                </Text>

                <View style={styles.prescriptionItem}>
                  <View style={styles.prescriptionRow}>
                    <Text style={styles.prescriptionMed}>
                      1) Losartana 50 mg
                    </Text>
                    <View style={styles.dottedLeader} />
                    <Text style={styles.prescriptionUsage}>Uso contínuo</Text>
                  </View>
                  <Text style={styles.prescriptionInstruction}>
                    Tomar 1 cp VO de 12/12h
                  </Text>
                </View>

                <View style={styles.prescriptionItem}>
                  <View style={styles.prescriptionRow}>
                    <Text style={styles.prescriptionMed}>
                      2) Clortalidona 25 mg
                    </Text>
                    <View style={styles.dottedLeader} />
                    <Text style={styles.prescriptionUsage}>Uso contínuo</Text>
                  </View>
                  <Text style={styles.prescriptionInstruction}>
                    Tomar 1 cp VO pela manhã
                  </Text>
                </View>

                <View style={styles.prescriptionItem}>
                  <View style={styles.prescriptionRow}>
                    <Text style={styles.prescriptionMed}>
                      3) Anlodipino 10 mg
                    </Text>
                    <View style={styles.dottedLeader} />
                    <Text style={styles.prescriptionUsage}>Uso contínuo</Text>
                  </View>
                  <Text style={styles.prescriptionInstruction}>
                    Tomar 01 cp VO a noite
                  </Text>
                </View>

                <View style={styles.prescriptionItem}>
                  <View style={styles.prescriptionRow}>
                    <Text style={styles.prescriptionMed}>
                      4) Espironolactona 25 mg
                    </Text>
                    <View style={styles.dottedLeader} />
                    <Text style={styles.prescriptionUsage}>Uso contínuo</Text>
                  </View>
                  <Text style={styles.prescriptionInstruction}>
                    Tomar 1 cp VO pela manhã e 1 comprimido a tarde
                  </Text>
                </View>
              </View>
            )}
          </View>

          <Text style={styles.legibilityQuestion}>
            A imagem está nítida e legível?
          </Text>

          {processandoIA ? (
            <View
              style={styles.loadingBanner}
              accessible={true}
              accessibilityRole="alert"
              accessibilityLiveRegion="assertive"
            >
              <ActivityIndicator size="small" color={colors.action.primaria} />
              <Text style={styles.loadingBannerText}>
                Extraindo medicamentos da receita com IA...
              </Text>
            </View>
          ) : null}
        </View>

        {/* Ações da foto: Tirar outra | Confirmar foto (node-id: 130:5) */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={handleTirarOutra}
            style={styles.retakeButton}
            accessibilityRole="button"
            accessibilityLabel="Tirar outra"
            accessibilityHint="Descarta a foto atual e retorna para a câmera"
            accessibilityState={{ disabled: processandoIA }}
          >
            <TirarOutraIcon />
            <Text style={styles.retakeButtonText}>Tirar outra</Text>
          </Pressable>

          <Pressable
            onPress={handleConfirmarFoto}
            style={[
              styles.confirmButton,
              processandoIA && styles.buttonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Confirmar foto"
            accessibilityHint="Confirma que a foto está boa e extrai os medicamentos com inteligência artificial"
            accessibilityState={{
              disabled: processandoIA,
              busy: processandoIA,
            }}
          >
            <ConfirmarFotoCheckIcon />
            <Text style={styles.confirmButtonText}>
              {processandoIA ? 'Analisando...' : 'Confirmar foto'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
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
    paddingBottom: spacing.xxl,
    justifyContent: 'space-between',
  },
  headerSection: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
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
  pageTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 30,
    color: colors.text.principal,
    marginTop: 8,
  },
  previewSection: {
    width: '100%',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  photoCard: {
    width: '100%',
    minHeight: 420,
    backgroundColor: colors.surface.card,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
  capturedImage: {
    width: '100%',
    height: 400,
    borderRadius: 12,
  },
  prescriptionPaper: {
    width: '100%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  paperTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 23,
    lineHeight: 30,
    color: colors.text.principal,
    textAlign: 'center',
  },
  paperSubtitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: colors.text.principal,
    textAlign: 'center',
    marginTop: 2,
  },
  paperSectionTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.principal,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 18,
    marginBottom: 22,
  },
  prescriptionItem: {
    width: '100%',
    marginBottom: 16,
  },
  prescriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  prescriptionMed: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.principal,
  },
  dottedLeader: {
    flex: 1,
    height: 1,
    borderBottomWidth: 1,
    borderStyle: 'dotted',
    borderColor: colors.text.secundario,
    marginHorizontal: 6,
  },
  prescriptionUsage: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.principal,
  },
  prescriptionInstruction: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 17,
    color: colors.text.secundario,
    paddingLeft: 18,
    marginTop: 3,
  },
  legibilityQuestion: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
    textAlign: 'center',
    marginTop: 28,
  },
  loadingBanner: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.suave,
    borderRadius: borders.radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  loadingBannerText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.action.primaria,
  },
  actionsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: spacing.xl,
  },
  retakeButton: {
    flex: 1,
    height: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.complementar.verde22,
    borderRadius: 28,
    borderWidth: borders.width.thin,
    borderColor: '#A8BEAC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  retakeButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.complementar.verde16,
  },
  confirmButton: {
    flex: 1,
    height: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.complementar.verde16,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.surface.card,
  },
});
