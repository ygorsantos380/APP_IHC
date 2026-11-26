import React, { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import {
  obterPeriodoExibicao,
  useMedications,
} from '../context/MedicationsContext';
import { useSettings } from '../context/SettingsContext';
import {
  acionarVibracaoAlarme,
  agendarSonecaLembrete,
  falarTextoAcessivel,
  formatarFraseLeituraAlarme,
  pararFalaAcessivel,
} from '../services/notificationService';
import {
  accessibility,
  borders,
  spacing,
  typography,
} from '../theme/tokens';

/**
 * Ícone SVG de check do botão "Já tomei a dose" (frame 43:2, node-id: 286:108).
 * Preserva width={36} height={36} viewBox="0 0 36 36" original do asset alarme-check.svg.
 */
const AlarmeCheckIcon: React.FC<{ color?: string }> = ({
  color = '#FFFFFF',
}) => (
  <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
    <G id="Check - Notificação vista">
      <Path
        id="Vector"
        d="M8 18.5L14.5 25L28 11.5"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

/**
 * Ícone SVG central da tela "Tela - Check de Confirmação" (frame 338:14).
 * Círculo verde de 200x200dp (#1B5E20) com check branco centralizado.
 */
const CheckConfirmacaoCirculoSvg: React.FC<{ circleColor?: string }> = ({
  circleColor = '#1B5E20',
}) => (
  <Svg width={200} height={200} viewBox="106 358.5 200 200" fill="none">
    <Circle
      id="Círculo verde de confirmação"
      cx={206}
      cy={458.5}
      r={100}
      fill={circleColor}
    />
    <G id="Check branco">
      <Path
        id="Vector"
        d="M173.334 458.5L192.001 477.167L238.668 430.5"
        strokeWidth={11.6667}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#FFFFFF"
      />
    </G>
  </Svg>
);

type EtapaFluxoAlarme = 'alarme' | 'orientacao_voz' | 'check_confirmacao';

export interface AlarmeRouteParams {
  medicamentoId?: string;
  registroId?: string;
  modoVozInicial?: boolean;
}

/**
 * Tela de Alarme, Orientação/Confirmação por Voz e Check de Confirmação (RF02, RF04, RF06, RF07):
 * - Estado 'alarme': Fiel ao frame "Alarme - Lembrete de Medicamentos" (node-id: 43:2)
 * - Estado 'orientacao_voz': Fiel ao frame "Confirmação por voz - Medicamentos" (node-id: 50:2)
 * - Estado 'check_confirmacao': Fiel ao frame "Tela - Check de Confirmação" (node-id: 338:14)
 */
export const AlarmeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const params = (route.params ?? {}) as AlarmeRouteParams;

  const { medicamentos, dosesDiarias, confirmarDosePorAlarme } =
    useMedications();
  const { sonsAlertas, modoSimplificado, temaVisual, escalarFonte } =
    useSettings();

  const [etapa, setEtapa] = useState<EtapaFluxoAlarme>(
    params.modoVozInicial ? 'orientacao_voz' : 'alarme'
  );

  // Seleciona o medicamento alvo do alarme (prioriza parâmetro da rota, depois a próxima dose pendente, ou Hidroclorotiazida 25 mg do protótipo)
  const medicamentoAlvo = useMemo(() => {
    if (params.medicamentoId) {
      const encontrado = medicamentos.find(
        (m) => m.id === params.medicamentoId
      );
      if (encontrado) return encontrado;
    }

    const proximaDose =
      dosesDiarias.find((d) => d.registro.status === 'proxima') ??
      dosesDiarias.find((d) => d.registro.status === 'atrasada') ??
      dosesDiarias.find((d) => d.registro.status === 'pendente');

    if (proximaDose) {
      return proximaDose.medicamento;
    }

    return (
      medicamentos.find((m) => m.id === 'med-hidroclorotiazida') ??
      medicamentos.find((m) => m.ativo) ??
      medicamentos[0]
    );
  }, [dosesDiarias, medicamentos, params.medicamentoId]);

  const periodoExibicao = useMemo(
    () =>
      obterPeriodoExibicao(
        medicamentoAlvo.periodo,
        medicamentoAlvo.horario
      ),
    [medicamentoAlvo.horario, medicamentoAlvo.periodo]
  );

  const textoPeriodoHorario = useMemo(() => {
    switch (periodoExibicao) {
      case 'Manhã':
        return 'da manhã';
      case 'Tarde':
        return 'da tarde';
      case 'Noite':
        return 'da noite';
    }
  }, [periodoExibicao]);

  const qtdComprimidosTexto =
    medicamentoAlvo.qtdComprimidosPorDose === 1
      ? '1 comprimido'
      : `${medicamentoAlvo.qtdComprimidosPorDose} comprimidos`;

  // Ao abrir a tela de alarme, dispara vibração (se ativa) e leitura automática em voz alta (se Assistente de voz estiver ativo no SettingsContext - RF06)
  useEffect(() => {
    acionarVibracaoAlarme(sonsAlertas.vibracao);

    if (etapa === 'alarme' && modoSimplificado.leituraPorVozAtiva) {
      const frase = formatarFraseLeituraAlarme(medicamentoAlvo);
      falarTextoAcessivel(frase, true);
    } else if (etapa === 'orientacao_voz') {
      const perguntaVoz = `Confirmação por voz. Dose das ${medicamentoAlvo.horario}. Tomou ${qtdComprimidosTexto} de ${medicamentoAlvo.nome} ${medicamentoAlvo.dosagem}? Toque em Sim ou Não.`;
      falarTextoAcessivel(
        perguntaVoz,
        modoSimplificado.leituraPorVozAtiva || true
      );
    }

    return () => {
      pararFalaAcessivel();
    };
  }, [
    etapa,
    medicamentoAlvo,
    modoSimplificado.leituraPorVozAtiva,
    qtdComprimidosTexto,
    sonsAlertas.vibracao,
  ]);

  // Fecha automaticamente a tela de Check de Confirmação após 1.6s retornando para a Home
  useEffect(() => {
    if (etapa !== 'check_confirmacao') return;

    const timer = setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('MainTabs');
      }
    }, 1600);

    return () => clearTimeout(timer);
  }, [etapa, navigation]);

  /**
   * RF04 + RF06 + RF07:
   * Registra a dose como tomada no horário atual, atualiza histórico, desconta do estoqueAtual
   * e exibe a tela "Tela - Check de Confirmação" (frame 338:14) com anúncio único.
   */
  const handleConfirmarDose = () => {
    pararFalaAcessivel();
    confirmarDosePorAlarme(medicamentoAlvo.id, params.registroId);
    setEtapa('check_confirmacao');

    // Evita duplicação de anúncio entre síntese de voz (expo-speech) e leitor de tela (TalkBack/VoiceOver)
    if (modoSimplificado.leituraPorVozAtiva) {
      falarTextoAcessivel('Dose confirmada com sucesso', true);
    } else {
      try {
        AccessibilityInfo.announceForAccessibility(
          'Dose confirmada com sucesso'
        );
      } catch {
        // Ignora caso leitor de tela não esteja ativo
      }
    }
  };

  const handleAdiarLembrete = async () => {
    pararFalaAcessivel();
    await agendarSonecaLembrete(
      medicamentoAlvo,
      sonsAlertas.repeticaoMinutos
    );
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs');
    }
  };

  const handleOuvirEmVozAlta = () => {
    const frase = formatarFraseLeituraAlarme(medicamentoAlvo);
    falarTextoAcessivel(frase, true);
  };

  // ============================================================================
  // ESTADO 3: Tela - Check de Confirmação (frame 338:14)
  // ============================================================================
  if (etapa === 'check_confirmacao') {
    return (
      <Pressable
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('MainTabs');
          }
        }}
        style={styles.checkConfirmationScreen}
        accessible={true}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        accessibilityLabel={`Dose confirmada com sucesso. ${medicamentoAlvo.nome} ${medicamentoAlvo.dosagem} registrado como tomado.`}
      >
        <View
          style={styles.checkCircleContainer}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        >
          <CheckConfirmacaoCirculoSvg circleColor={temaVisual.primaria} />
        </View>
      </Pressable>
    );
  }

  // ============================================================================
  // ESTADO 2: Confirmação por voz - Medicamentos (frame 50:2 - RF06)
  // ============================================================================
  if (etapa === 'orientacao_voz') {
    return (
      <View style={styles.alarmScreenContainer}>
        <ScrollView
          contentContainerStyle={styles.voiceScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={styles.voiceHeaderBlock}
            accessible={true}
            accessibilityRole="header"
            accessibilityLabel={`Confirmação por voz. Dose das ${medicamentoAlvo.horario}.`}
          >
            <Text
              style={[
                styles.voiceHeaderTitle,
                {
                  color: temaVisual.destaque,
                  fontSize: escalarFonte(22),
                },
              ]}
            >
              Confirmação por voz
            </Text>
            <Text
              style={[
                styles.voiceHeaderSubtitle,
                { fontSize: escalarFonte(18) },
              ]}
            >
              {`Dose das ${medicamentoAlvo.horario}`}
            </Text>
          </View>

          <View
            style={styles.voiceQuestionContainer}
            accessible={true}
            accessibilityRole="text"
            accessibilityLabel={`Tomou ${qtdComprimidosTexto} de ${medicamentoAlvo.nome} ${medicamentoAlvo.dosagem}?`}
          >
            <Text
              style={[
                styles.voiceQuestionText,
                { fontSize: escalarFonte(32) },
              ]}
            >
              {`Tomou ${qtdComprimidosTexto} de ${medicamentoAlvo.nome.toLowerCase()} `}
              <Text style={{ color: temaVisual.destaque }}>
                {medicamentoAlvo.dosagem}
              </Text>
              ?
            </Text>
          </View>

          {/* Botões SIM e NÃO (node-id: 50:5) com área de toque 175x64dp (>= 48x48dp) */}
          <View style={styles.voiceButtonsRow}>
            <Pressable
              onPress={handleConfirmarDose}
              style={[
                styles.voiceSimButton,
                { backgroundColor: temaVisual.primaria },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Sim, tomei a dose de ${medicamentoAlvo.nome}`}
              accessibilityHint="Confirma que tomou a dose agora e atualiza o estoque"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[
                  styles.voiceSimButtonText,
                  { fontSize: escalarFonte(22) },
                ]}
              >
                SIM
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                pararFalaAcessivel();
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('MainTabs');
                }
              }}
              style={styles.voiceNaoButton}
              accessibilityRole="button"
              accessibilityLabel="Não tomei a dose"
              accessibilityHint="Retorna sem marcar a dose como tomada"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[
                  styles.voiceNaoButtonText,
                  { fontSize: escalarFonte(22) },
                ]}
              >
                NÃO
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ============================================================================
  // ESTADO 1: Alarme - Lembrete de Medicamentos (frame 43:2 - RF02, RF06)
  // ============================================================================
  return (
    <View style={styles.alarmScreenContainer}>
      <ScrollView
        contentContainerStyle={styles.alarmScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Horário do lembrete (node-id: 43:3) */}
        <View
          style={styles.timeSection}
          accessible={true}
          accessibilityRole="header"
          accessibilityLabel={`Alarme: ${medicamentoAlvo.horario} ${textoPeriodoHorario}. Hora da sua medicação.`}
        >
          <Text
            style={[
              styles.alarmTimeText,
              { fontSize: escalarFonte(64) },
            ]}
          >
            {medicamentoAlvo.horario}
          </Text>
          <Text
            style={[
              styles.alarmPeriodText,
              { fontSize: escalarFonte(24) },
            ]}
          >
            {textoPeriodoHorario}
          </Text>
        </View>

        {/* Subtítulo de alerta (node-id: 46:2) */}
        <Text
          style={[
            styles.medicationHourHeading,
            {
              color: temaVisual.destaque,
              fontSize: escalarFonte(24),
            },
          ]}
        >
          Hora da sua medicação
        </Text>

        {/* Medicamento e dose (node-id: 43:4) */}
        <View
          style={styles.medicationDetailsSection}
          accessible={true}
          accessibilityRole="text"
          accessibilityLabel={`${medicamentoAlvo.nome}, dosagem ${medicamentoAlvo.dosagem}, ${qtdComprimidosTexto}.${
            medicamentoAlvo.observacao
              ? ` Instrução: ${medicamentoAlvo.observacao}.`
              : ''
          }`}
        >
          <Text
            style={[
              styles.alarmMedicationName,
              { fontSize: escalarFonte(38) },
            ]}
          >
            {medicamentoAlvo.nome}
          </Text>

          <Text
            style={[
              styles.alarmDosageText,
              {
                color: temaVisual.destaque,
                fontSize: escalarFonte(48),
              },
            ]}
          >
            {medicamentoAlvo.dosagem}
          </Text>

          <Text
            style={[
              styles.alarmQuantityText,
              { fontSize: escalarFonte(32) },
            ]}
          >
            {qtdComprimidosTexto}
          </Text>

          {medicamentoAlvo.observacao ? (
            <Text
              style={[
                styles.alarmObservacaoText,
                { fontSize: escalarFonte(20) },
              ]}
            >
              {medicamentoAlvo.observacao}
            </Text>
          ) : null}
        </View>

        {/* Controles auxiliares de Leitura em Voz Alta e Modo Simplificado por Voz (RF06) */}
        <View style={styles.voiceActionsRow}>
          <Pressable
            onPress={handleOuvirEmVozAlta}
            style={styles.voiceHelperButton}
            accessibilityRole="button"
            accessibilityLabel="Ouvir lembrete em voz alta"
            accessibilityHint="Lê em voz alta o nome, a dosagem e a instrução do medicamento"
            accessibilityState={{ disabled: false }}
          >
            <Text
              style={[
                styles.voiceHelperButtonText,
                { color: temaVisual.destaque },
              ]}
            >
              🔊 Ouvir em voz alta
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setEtapa('orientacao_voz')}
            style={styles.voiceHelperButton}
            accessibilityRole="button"
            accessibilityLabel="Abrir modo de confirmação por voz"
            accessibilityHint="Exibe a pergunta simplificada com botões ampliados Sim e Não"
            accessibilityState={{ disabled: false }}
          >
            <Text
              style={[
                styles.voiceHelperButtonText,
                { color: temaVisual.destaque },
              ]}
            >
              🎙️ Confirmação por voz
            </Text>
          </Pressable>
        </View>

        {/* Botão Adiar lembrete por X min (node-id: 286:118) */}
        <Pressable
          onPress={handleAdiarLembrete}
          style={styles.snoozeButton}
          accessibilityRole="button"
          accessibilityLabel={`Adiar por ${sonsAlertas.repeticaoMinutos} minutos`}
          accessibilityHint="Pausa o alarme atual e agenda um novo lembrete"
          accessibilityState={{ disabled: false }}
        >
          <Text
            style={[
              styles.snoozeButtonText,
              { fontSize: escalarFonte(19) },
            ]}
          >
            {`Adiar por ${sonsAlertas.repeticaoMinutos} min`}
          </Text>
        </Pressable>

        {/* Botão Principal: Já tomei a dose (node-id: 286:107) com 72dp de altura (>= 48x48dp) */}
        <Pressable
          onPress={handleConfirmarDose}
          style={[
            styles.confirmDoseButton,
            { backgroundColor: temaVisual.primaria },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Já tomei a dose de ${medicamentoAlvo.nome} ${medicamentoAlvo.dosagem}`}
          accessibilityHint="Registra a dose como tomada no horário atual e atualiza o estoque"
          accessibilityState={{ disabled: false }}
        >
          <View
            style={styles.confirmIconWrapper}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <AlarmeCheckIcon color="#F5F8F5" />
          </View>
          <Text
            style={[
              styles.confirmDoseButtonText,
              { fontSize: escalarFonte(22) },
            ]}
          >
            Já tomei a dose
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  alarmScreenContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  alarmScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 96,
    paddingBottom: 48,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeSection: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  alarmTimeText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: 64,
    lineHeight: 68,
    color: '#f5f8f5',
    letterSpacing: -2.56,
    textAlign: 'center',
  },
  alarmPeriodText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: 24,
    lineHeight: 28,
    color: '#a5aea6',
    textAlign: 'center',
    marginTop: 4,
  },
  medicationHourHeading: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 24,
    lineHeight: 28,
    textAlign: 'center',
    marginTop: 24,
  },
  medicationDetailsSection: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    gap: 8,
  },
  alarmMedicationName: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 38,
    lineHeight: 44,
    color: '#f5f8f5',
    textAlign: 'center',
  },
  alarmDosageText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 48,
    lineHeight: 64,
    textAlign: 'center',
  },
  alarmQuantityText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 32,
    lineHeight: 38,
    color: '#f5f8f5',
    textAlign: 'center',
  },
  alarmObservacaoText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: 20,
    lineHeight: 26,
    color: '#a5aea6',
    textAlign: 'center',
    marginTop: 4,
  },
  voiceActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.smPlus,
    marginVertical: spacing.md,
  },
  voiceHelperButton: {
    minHeight: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borders.radius.pill,
    borderWidth: 1,
    borderColor: '#41493e',
    backgroundColor: '#131e17',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceHelperButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
  },
  snoozeButton: {
    width: 240,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: '#131e17',
    borderWidth: 2,
    borderColor: '#8b9a8e',
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  snoozeButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 19,
    lineHeight: 28,
    color: '#f5f8f5',
    textAlign: 'center',
  },
  confirmDoseButton: {
    width: '100%',
    maxWidth: 366,
    height: 72,
    minHeight: 72,
    borderRadius: borders.radius.card,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.smPlus,
  },
  confirmIconWrapper: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDoseButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 22,
    lineHeight: 32,
    color: '#f5f8f5',
  },
  // Estado 2: Confirmação por voz (frame 50:2)
  voiceScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 120,
    paddingBottom: 64,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voiceHeaderBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  voiceHeaderTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    lineHeight: 32,
    textAlign: 'center',
  },
  voiceHeaderSubtitle: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    color: '#a5aea6',
    lineHeight: 28,
    textAlign: 'center',
  },
  voiceQuestionContainer: {
    width: '100%',
    maxWidth: 366,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  voiceQuestionText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    color: '#f5f8f5',
    lineHeight: 44,
    textAlign: 'center',
  },
  voiceButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    width: '100%',
    maxWidth: 366,
  },
  voiceSimButton: {
    flex: 1,
    height: 64,
    minHeight: 64,
    minWidth: accessibility.minTouchTarget,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceSimButtonText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    color: '#f5f8f5',
    textAlign: 'center',
  },
  voiceNaoButton: {
    flex: 1,
    height: 64,
    minHeight: 64,
    minWidth: accessibility.minTouchTarget,
    backgroundColor: '#ffffff',
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceNaoButtonText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    color: '#131e17',
    textAlign: 'center',
  },
  // Estado 3: Tela - Check de Confirmação (frame 338:14)
  checkConfirmationScreen: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
