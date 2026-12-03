import React, { useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from '../theme/themedComponents';
import Svg, { Circle, G, Path, Rect } from '../theme/themedSvg';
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
  RevisaoReceita: {
    imageUri?: string;
    imageBase64?: string | null;
  };
};

const CameraShutterIcon: React.FC = () => (
  <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
    <G>
      <Path
        d="M14.5 4H9.5L7.5 7H4C3.46957 7 2.96086 7.21071 2.58579 7.58579C2.21071 7.96086 2 8.46957 2 9V19C2 19.5304 2.21071 20.0391 2.58579 20.4142C2.96086 20.7893 3.46957 21 4 21H20C20.5304 21 21.0391 20.7893 21.4142 20.4142C21.7893 20.0391 22 19.5304 22 19V9C22 8.46957 21.7893 7.96086 21.4142 7.58579C21.0391 7.21071 20.5304 7 20 7H16.5L14.5 4Z"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16 13C16 15.2091 14.2091 17 12 17C9.79086 17 8 15.2091 8 13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13Z"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  </Svg>
);

const GaleriaSvgIcon: React.FC = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3}
      y={3}
      width={18}
      height={18}
      rx={3}
      stroke="#1E5B23"
      strokeWidth={1.8}
    />
    <Circle cx={8.5} cy={8.5} r={1.5} fill="#1E5B23" />
    <Path
      d="M21 15L16 10L5 21"
      stroke="#1E5B23"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const InfoSvgIcon: React.FC = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Circle
      cx={12}
      cy={12}
      r={9}
      stroke="#1E5B23"
      strokeWidth={1.8}
    />
    <Path
      d="M12 16V12M12 8H12.01"
      stroke="#1E5B23"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

function getExpoImagePicker(): any | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-image-picker');
  } catch {
    return null;
  }
}

/**
 * Gera uma imagem PNG em Base64 (data:image/png;base64,...) da receita demonstrativa
 * "Prescrição na prática - 4 fármacos" no navegador Web via HTML5 Canvas, permitindo testar
 * a chamada real para a API do Gemini (gemini-2.5-flash) mesmo ao clicar direto em "Capturar foto".
 */
function gerarBase64ReceitaDemonstrativaWeb(): string | null {
  if (Platform.OS !== 'web') return null;
  const doc = (globalThis as any).document;
  if (!doc) return null;

  try {
    const canvas = doc.createElement('canvas');
    canvas.width = 760;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#131E17';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Prescrição na prática', 380, 70);

    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('4 fármacos', 380, 108);

    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Prescrição otimizada:', 380, 160);

    ctx.textAlign = 'left';
    const linhas = [
      {
        titulo: '1) Losartana 50 mg ............................ Uso contínuo',
        sub: 'Tomar 1 cp VO de 12/12h (08:00 e 20:00)',
        y: 235,
      },
      {
        titulo: '2) Clortalidona 25 mg ......................... Uso contínuo',
        sub: 'Tomar 1 cp VO pela manhã (08:00)',
        y: 335,
      },
      {
        titulo: '3) Anlodipino 10 mg ........................... Uso contínuo',
        sub: 'Tomar 01 cp VO a noite (20:00)',
        y: 435,
      },
      {
        titulo: '4) Espironolactona 25 mg ...................... Uso contínuo',
        sub: 'Tomar 1 cp VO pela manhã e 1 comprimido a tarde',
        y: 535,
      },
    ];

    linhas.forEach((item) => {
      ctx.fillStyle = '#131E17';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText(item.titulo, 40, item.y);

      ctx.fillStyle = '#41493E';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(item.sub, 68, item.y + 34);
    });

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * Abre o seletor de arquivos de imagem no navegador Web (<input type="file" accept="image/*" />)
 * sem travar a interface caso o usuário feche/cancele a janela do sistema operacional.
 */
function abrirSeletorArquivoWeb(
  onSelecionado: (resultado: { uri: string; base64: string }) => void
): boolean {
  if (Platform.OS !== 'web') return false;
  const doc = (globalThis as any).document;
  if (!doc) return false;

  try {
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    doc.body.appendChild(input);

    input.onchange = () => {
      const file = input.files && input.files[0];
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onSelecionado({
            uri: reader.result,
            base64: reader.result,
          });
        }
      };
      reader.readAsDataURL(file);
    };

    input.click();
    return true;
  } catch {
    return false;
  }
}

/**
 * Tela "Escanear Medicação (Câmera)" fiel ao frame 128:220 do Figma.
 * Possui área ampliada de visualização no visor para o usuário enquadrar e conferir a foto,
 * suporte a expo-image-picker / câmera / galeria (Mobile e Web) e atalho para "Saiba mais".
 */
export const EscanearMedicacaoScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ScanStackParamList>>();
  const [previewUri, setPreviewUri] = useState<string | undefined>(undefined);
  const [capturando, setCapturando] = useState<boolean>(false);

  const anunciarAcessibilidade = (mensagem: string) => {
    try {
      AccessibilityInfo.announceForAccessibility(mensagem);
    } catch {
      // Ignorado se não suportado
    }
  };

  const handleCapturarFoto = async () => {
    if (capturando) return;
    setCapturando(true);
    try {
      const ImagePicker = getExpoImagePicker();
      if (ImagePicker && Platform.OS !== 'web') {
        const perm = await ImagePicker.requestCameraPermissionsAsync?.();
        if (!perm || perm.granted) {
          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.85,
            base64: true,
          });
          if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            setPreviewUri(asset.uri);
            anunciarAcessibilidade(
              'Foto capturada com sucesso. Abrindo revisão da foto da receita.'
            );
            navigation.navigate('RevisaoReceita', {
              imageUri: asset.uri,
              imageBase64: asset.base64 ?? null,
            });
            return;
          }
        }
      }

      // No ambiente Web ou simulador, gera um PNG Base64 real da receita no visor (caso não haja foto da galeria)
      const base64Demo = previewUri ?? gerarBase64ReceitaDemonstrativaWeb();
      anunciarAcessibilidade(
        'Foto da receita capturada. Abrindo tela de confirmação da foto.'
      );
      navigation.navigate('RevisaoReceita', {
        imageUri: previewUri,
        imageBase64: base64Demo,
      });
    } catch {
      const base64Demo = previewUri ?? gerarBase64ReceitaDemonstrativaWeb();
      navigation.navigate('RevisaoReceita', {
        imageUri: previewUri,
        imageBase64: base64Demo,
      });
    } finally {
      setCapturando(false);
    }
  };

  const handleAbrirGaleria = async () => {
    if (capturando) return;

    if (Platform.OS === 'web') {
      const abriu = abrirSeletorArquivoWeb((selecionadaWeb) => {
        setPreviewUri(selecionadaWeb.uri);
        anunciarAcessibilidade(
          'Imagem carregada da galeria. Abrindo revisão da foto da receita.'
        );
        navigation.navigate('RevisaoReceita', {
          imageUri: selecionadaWeb.uri,
          imageBase64: selecionadaWeb.base64,
        });
      });
      if (abriu) return;
    }

    setCapturando(true);
    try {
      const ImagePicker = getExpoImagePicker();
      if (ImagePicker) {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync?.();
        if (!perm || perm.granted) {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.85,
            base64: true,
          });
          if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            setPreviewUri(asset.uri);
            anunciarAcessibilidade(
              'Imagem selecionada da galeria. Abrindo revisão da foto da receita.'
            );
            navigation.navigate('RevisaoReceita', {
              imageUri: asset.uri,
              imageBase64: asset.base64 ?? null,
            });
            return;
          }
        }
      }

      const base64Demo = gerarBase64ReceitaDemonstrativaWeb();
      anunciarAcessibilidade(
        'Receita demonstrativa selecionada da galeria. Abrindo confirmação da foto.'
      );
      navigation.navigate('RevisaoReceita', {
        imageBase64: base64Demo,
      });
    } catch {
      navigation.navigate('RevisaoReceita', {});
    } finally {
      setCapturando(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da câmera (node-id: 128:221) */}
        <View style={styles.headerSection}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityHint="Retorna para a tela anterior"
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.backIconContainer}>
              <SetaVoltarIcon color={colors.action.primaria} />
            </View>
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>

          <Text
            style={styles.pageTitle}
            accessibilityRole="header"
            accessibilityLabel="Escanear receita"
          >
            Escanear receita
          </Text>
        </View>

        {/* Visor da câmera com área maior para visualização da foto (node-id: 128:222) */}
        <View
          style={styles.cameraViewfinder}
          accessible={true}
          accessibilityLabel="Visor da câmera. Posicione a receita médica ou a caixa do remédio dentro da área ampliada."
        >
          <View style={styles.framingBox}>
            {previewUri ? (
              <Image
                source={{ uri: previewUri }}
                style={styles.previewImageInFrame}
                resizeMode="contain"
                accessibilityLabel="Pré-visualização da foto no visor da câmera"
              />
            ) : (
              <View style={styles.livePrescriptionPreview}>
                <Text style={styles.previewDocTitle}>
                  Prescrição na prática
                </Text>
                <Text style={styles.previewDocSubtitle}>4 fármacos</Text>
                <Text style={styles.previewDocSection}>
                  Prescrição otimizada:
                </Text>
                <View style={styles.previewItemsList}>
                  <Text style={styles.previewItemLine}>
                    1) <Text style={styles.previewItemBold}>Losartana 50 mg</Text> — Uso contínuo
                  </Text>
                  <Text style={styles.previewItemSub}>
                    Tomar 1 cp VO de 12/12h
                  </Text>
                  <Text style={styles.previewItemLine}>
                    2) <Text style={styles.previewItemBold}>Clortalidona 25 mg</Text> — Uso contínuo
                  </Text>
                  <Text style={styles.previewItemSub}>
                    Tomar 1 cp VO pela manhã
                  </Text>
                  <Text style={styles.previewItemLine}>
                    3) <Text style={styles.previewItemBold}>Anlodipino 10 mg</Text> — Uso contínuo
                  </Text>
                  <Text style={styles.previewItemSub}>
                    Tomar 01 cp VO à noite
                  </Text>
                  <Text style={styles.previewItemLine}>
                    4) <Text style={styles.previewItemBold}>Espironolactona 25 mg</Text> — Uso contínuo
                  </Text>
                  <Text style={styles.previewItemSub}>
                    Tomar 1 cp VO pela manhã e 1 comprimido à tarde
                  </Text>
                </View>
              </View>
            )}
          </View>

          <Text style={styles.viewfinderInstruction}>
            Posicione a receita médica ou a caixa do remédio dentro da área
          </Text>
        </View>

        {/* Controles de captura (node-id: 128:223) */}
        <View style={styles.controlsRow}>
          {/* Botão Galeria (node-id: 128:237) */}
          <View style={styles.sideControlColumn}>
            <Pressable
              onPress={handleAbrirGaleria}
              style={styles.sideButton}
              accessibilityRole="button"
              accessibilityLabel="Abrir galeria"
              accessibilityHint="Seleciona uma foto da receita salva na galeria do dispositivo"
              accessibilityState={{ disabled: capturando }}
            >
              <GaleriaSvgIcon />
            </Pressable>
            <Text style={styles.controlLabel}>Galeria</Text>
          </View>

          {/* Botão Capturar foto (node-id: 128:231) */}
          <View style={styles.centerControlColumn}>
            <Pressable
              onPress={handleCapturarFoto}
              style={styles.shutterOuterRing}
              accessibilityRole="button"
              accessibilityLabel="Capturar foto"
              accessibilityHint="Tira a foto da receita e avança para a tela de revisão da foto"
              accessibilityState={{ disabled: capturando }}
            >
              <View style={styles.shutterInnerCircle}>
                <CameraShutterIcon />
              </View>
            </Pressable>
            <Text style={styles.controlLabel}>Capturar foto</Text>
          </View>

          {/* Botão Saiba mais (node-id: 210:2) */}
          <View style={styles.sideControlColumn}>
            <Pressable
              onPress={() =>
                navigation.navigate('SaibaMaisEscanear', { origem: 'camera' })
              }
              style={styles.sideButton}
              accessibilityRole="button"
              accessibilityLabel="Saiba mais sobre escanear"
              accessibilityHint="Explica como a inteligência artificial extrai os medicamentos da receita"
              accessibilityState={{ disabled: false }}
            >
              <InfoSvgIcon />
            </Pressable>
            <Text style={styles.controlLabel}>Saiba mais</Text>
          </View>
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
  cameraViewfinder: {
    width: '100%',
    minHeight: 540,
    backgroundColor: '#1E3329',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  framingBox: {
    width: '100%',
    minHeight: 420,
    backgroundColor: colors.surface.card,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.surface.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  previewImageInFrame: {
    width: '100%',
    height: 396,
    borderRadius: 12,
  },
  livePrescriptionPreview: {
    width: '100%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  previewDocTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: colors.text.principal,
    textAlign: 'center',
  },
  previewDocSubtitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: colors.text.principal,
    textAlign: 'center',
    marginTop: 2,
  },
  previewDocSection: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.principal,
    textDecorationLine: 'underline',
    marginTop: 14,
    marginBottom: 16,
  },
  previewItemsList: {
    width: '100%',
    gap: 4,
  },
  previewItemLine: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.principal,
    marginTop: 6,
  },
  previewItemBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
  },
  previewItemSub: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secundario,
    paddingLeft: 16,
  },
  viewfinderInstruction: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 23,
    color: colors.surface.card,
    textAlign: 'center',
    marginTop: spacing.lg,
    maxWidth: 316,
  },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 24,
    paddingHorizontal: spacing.xs,
  },
  sideControlColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
    gap: 10,
  },
  centerControlColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 128,
    gap: 8,
  },
  sideButton: {
    width: 56,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: 16,
    backgroundColor: colors.surface.card,
    borderWidth: borders.width.thin,
    borderColor: colors.complementar.verde30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterOuterRing: {
    width: 92,
    height: 92,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: 46,
    borderWidth: 2,
    borderColor: '#A8BEAC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInnerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.complementar.verde16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 20,
    color: colors.complementar.verde16,
    textAlign: 'center',
  },
});
