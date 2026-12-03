import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from '../theme/themedComponents';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/models';
import {
  obterPeriodoExibicao,
  PeriodoFiltro,
  useMedications,
} from '../context/MedicationsContext';
import { useSettings } from '../context/SettingsContext';
import { formatarDataCabecalho } from '../data/initialData';
import {
  accessibility,
  borders,
  colors,
  spacing,
  typography,
} from '../theme/tokens';
import {
  CalendarIcon,
  LuaIcon,
  SolIcon,
  SolNascendoIcon,
} from '../components/icons/FigmaIcons';
import { DoseCard } from '../components/DoseCard';
import { SavedMedicationNotification } from '../components/SavedMedicationNotification';
import { AddMedicationMenu } from '../components/AddMedicationMenu';

const PERIODOS: PeriodoFiltro[] = ['Manhã', 'Tarde', 'Noite'];

export const HomeScreen: React.FC = () => {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<
        RootStackParamList & {
          Alarme:
            | {
                medicamentoId?: string;
                registroId?: string;
                modoVozInicial?: boolean;
              }
            | undefined;
        }
      >
    >();
  const {
    dosesDiarias,
    dataAtual,
    alternarConfirmacaoDose,
    periodoAtivoHome,
    setPeriodoAtivoHome,
    notificacaoSalvaVisivel,
    mensagemNotificacaoSalva,
    fecharNotificacaoSalva,
  } = useMedications();

  const { nomeUsuario, temaVisual, escalarFonte } = useSettings();

  const dataFormatada = useMemo(
    () => formatarDataCabecalho(dataAtual),
    [dataAtual]
  );

  const dosesDoPeriodo = useMemo(
    () =>
      dosesDiarias.filter(
        (item) =>
          obterPeriodoExibicao(
            item.medicamento.periodo,
            item.medicamento.horario
          ) === periodoAtivoHome
      ),
    [dosesDiarias, periodoAtivoHome]
  );

  const textoContadorDoses =
    dosesDoPeriodo.length === 1
      ? '1 dose programada'
      : `${dosesDoPeriodo.length} doses programadas`;

  const handleSimularAlarme = () => {
    const alvo =
      dosesDoPeriodo.find((d) => d.registro.status === 'proxima') ??
      dosesDoPeriodo.find((d) => d.registro.status === 'atrasada') ??
      dosesDoPeriodo.find((d) => d.registro.status === 'pendente') ??
      dosesDoPeriodo[0];

    navigation.navigate('Alarme', {
      medicamentoId: alvo?.medicamento.id ?? 'med-hidroclorotiazida',
      registroId: alvo?.registro.id,
    });
  };

  const renderIconePeriodo = (periodo: PeriodoFiltro, ativo: boolean) => {
    const corIcone = ativo
      ? temaVisual.textoInverso
      : temaVisual.textoPrincipal;
    switch (periodo) {
      case 'Manhã':
        return <SolNascendoIcon color={corIcone} />;
      case 'Tarde':
        return <SolIcon color={corIcone} />;
      case 'Noite':
        return <LuaIcon color={corIcone} />;
    }
  };

  return (
    <View
      style={[
        styles.screenContainer,
        { backgroundColor: temaVisual.fundo },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner de feedback visual "Notificação · Única Medicação salva" (node-id: 267:4) */}
        <SavedMedicationNotification
          visible={notificacaoSalvaVisivel}
          message={mensagemNotificacaoSalva}
          onDismiss={fecharNotificacaoSalva}
        />

        {/* Cabeçalho: Data atual formatada, saudação dinâmica ("Olá, [Nome]!") e subtítulo */}
        <View
          style={styles.headerSection}
          accessible={true}
          accessibilityRole="header"
          accessibilityLabel={`${dataFormatada}. Olá, ${nomeUsuario}! Vamos cuidar da sua saúde juntos hoje.`}
        >
          <View style={styles.dateRow}>
            <View style={styles.dateLeftGroup}>
              <View style={styles.calendarIconWrapper}>
                <CalendarIcon color={temaVisual.primaria} />
              </View>
              <Text
                style={[
                  styles.dateText,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(typography.fontSize.sm),
                  },
                ]}
              >
                {dataFormatada}
              </Text>
            </View>

            {/* Botão discreto de Simular Alarme (RF02 / RF06) com alvo de toque >= 48x48dp */}
            <Pressable
              onPress={handleSimularAlarme}
              style={[
                styles.simulateAlarmButton,
                {
                  backgroundColor: temaVisual.suave,
                  borderColor: temaVisual.primaria,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Simular Alarme"
              accessibilityHint="Abre a tela de alarme da próxima medicação com opções de voz e confirmação"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[
                  styles.simulateAlarmButtonText,
                  { color: temaVisual.primaria },
                ]}
              >
                🔔 Simular Alarme
              </Text>
            </Pressable>
          </View>

          <View style={styles.greetingContainer}>
            <Text
              style={[
                styles.greetingTitle,
                {
                  color: temaVisual.textoPrincipal,
                  fontSize: escalarFonte(typography.fontSize.xxl),
                },
              ]}
            >
              {`Olá, ${nomeUsuario}! 👋`}
            </Text>
            <Text
              style={[
                styles.greetingSubtitle,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(typography.fontSize.body),
                },
              ]}
            >
              Vamos cuidar da sua saúde juntos hoje.
            </Text>
          </View>
        </View>

        {/* Filtro de Período (Pills): Manhã, Tarde e Noite */}
        <View style={styles.checklistSection}>
          <View
            style={styles.tabsRow}
            accessibilityRole="tablist"
            accessibilityLabel="Filtro de doses por período do dia"
          >
            {PERIODOS.map((periodo) => {
              const ativo = periodo === periodoAtivoHome;
              return (
                <Pressable
                  key={periodo}
                  onPress={() => setPeriodoAtivoHome(periodo)}
                  style={[
                    styles.tabPill,
                    {
                      backgroundColor: ativo
                        ? temaVisual.primaria
                        : temaVisual.suave,
                    },
                  ]}
                  accessibilityRole="tab"
                  accessibilityLabel={`Período da ${periodo}`}
                  accessibilityHint={`Exibir medicações programadas para o período da ${periodo}`}
                  accessibilityState={{ selected: ativo }}
                >
                  <View style={styles.tabIconOverlay}>
                    {renderIconePeriodo(periodo, ativo)}
                  </View>
                  <Text
                    style={[
                      styles.tabLabel,
                      {
                        color: ativo
                          ? temaVisual.textoInverso
                          : temaVisual.textoPrincipal,
                        fontSize: escalarFonte(typography.fontSize.md),
                      },
                    ]}
                  >
                    {periodo}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Cabeçalho da Lista do Período e Contador Dinâmico */}
          <View style={styles.clusterContainer}>
            <View style={styles.clusterHeader}>
              <Text
                style={[
                  styles.clusterTitle,
                  {
                    color: temaVisual.textoPrincipal,
                    fontSize: escalarFonte(typography.fontSize.lg),
                  },
                ]}
                accessibilityRole="header"
                accessibilityLabel={`Doses do período da ${periodoAtivoHome}`}
              >
                {periodoAtivoHome}
              </Text>
              <Text
                style={[
                  styles.clusterCountText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(typography.fontSize.sm),
                  },
                ]}
                accessibilityRole="text"
                accessibilityLabel={textoContadorDoses}
              >
                {textoContadorDoses}
              </Text>
            </View>

            {/* Lista de Cards de Doses */}
            <View style={styles.cardsList}>
              {dosesDoPeriodo.map((item) => (
                <DoseCard
                  key={item.registro.id}
                  item={item}
                  onToggleDose={alternarConfirmacaoDose}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Botão Flutuante "+ Adicionar remédio" com Menu Pop-up (node-id: 325:14 / 325:15) */}
      <AddMedicationMenu
        onSelectManual={() => navigation.navigate('AdicionarMedicamento')}
        onSelectScan={() =>
          navigation.navigate('SaibaMaisEscanear', { origem: 'menu' })
        }
      />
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
    paddingTop: spacing.xxxl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.listBottomPadding,
  },
  headerSection: {
    paddingTop: spacing.xxl,
    gap: spacing.md,
    width: '100%',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    width: '100%',
  },
  dateLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  simulateAlarmButton: {
    minHeight: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    paddingHorizontal: spacing.smPlus,
    paddingVertical: spacing.xs,
    borderRadius: borders.radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simulateAlarmButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
  },
  calendarIconWrapper: {
    width: 12,
    height: 13.3333,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
    color: colors.text.secundario,
    letterSpacing: typography.letterSpacing.uppercaseDate,
    textTransform: 'uppercase',
  },
  greetingContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
  },
  greetingTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    color: colors.text.principal,
    letterSpacing: typography.letterSpacing.greeting,
  },
  greetingSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.text.secundario,
  },
  checklistSection: {
    paddingTop: spacing.xxl,
    gap: spacing.lg,
    width: '100%',
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.mdPlus,
    minHeight: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    borderRadius: borders.radius.pill,
  },
  tabIconOverlay: {
    width: 24,
    height: 24,
    borderRadius: borders.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
  },
  clusterContainer: {
    width: '100%',
    gap: spacing.md,
  },
  clusterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    width: '100%',
  },
  clusterTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
  },
  clusterCountText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
    color: colors.complementar.verde23,
    letterSpacing: typography.letterSpacing.caption,
  },
  cardsList: {
    width: '100%',
    flexDirection: 'column',
  },
});
