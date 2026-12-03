import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from '../theme/themedComponents';
import Svg, { G, Path } from '../theme/themedSvg';
import {
  REGISTROS_HISTORICO_DIAS_ANTERIORES,
  useMedications,
} from '../context/MedicationsContext';
import {
  HISTORICO_DOSES_INICIAL,
  obterDataLocalIso,
} from '../data/initialData';
import { Medicamento, RegistroHistoricoDose } from '../types/models';
import {
  accessibility,
  borders,
  colors,
  spacing,
  typography,
} from '../theme/tokens';

/**
 * Ícones SVG fiéis aos assets baixados do frame 107:2 ("Histórico - Lembrete de Medicamentos").
 * Preservam os atributos root width, height e viewBox originais do Figma.
 */
const BuscaHistoricoIcon: React.FC<{ color?: string }> = ({
  color = '#1B5E20',
}) => (
  <Svg width={14.8333} height={14.8333} viewBox="0 0 14.8333 14.8333" fill="none">
    <G id="Group">
      <Path
        id="Vector"
        d="M11.5833 6.16667C11.5833 9.15821 9.15821 11.5833 6.16667 11.5833C3.17512 11.5833 0.75 9.15821 0.75 6.16667C0.75 3.17512 3.17512 0.75 6.16667 0.75C9.15821 0.75 11.5833 3.17512 11.5833 6.16667Z"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
      <Path
        id="Vector_2"
        d="M10.75 10.75L14.0833 14.0833"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

const CalendarioHistoricoIcon: React.FC<{ color?: string }> = ({
  color = '#1B5E20',
}) => (
  <Svg width={16.5} height={16.5} viewBox="0 0 16.5 16.5" fill="none">
    <G id="Group">
      <Path
        id="Vector"
        d="M2.41667 2.41667H14.0833C15.0038 2.41667 15.75 3.16286 15.75 4.08333V14.0833C15.75 15.0038 15.0038 15.75 14.0833 15.75H2.41667C1.49619 15.75 0.75 15.0038 0.75 14.0833V4.08333C0.75 3.16286 1.49619 2.41667 2.41667 2.41667Z"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
      <Path
        id="Vector_2"
        d="M11.5833 0.75V4.08333M4.91667 0.75V4.08333M0.75 7.41667H15.75M4.91667 10.75H6.58333M9.91667 10.75H11.5833"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

const ChevronHistoricoIcon: React.FC<{ color?: string }> = ({
  color = '#1B5E20',
}) => (
  <Svg width={8.16667} height={4.83333} viewBox="0 0 8.16667 4.83333" fill="none">
    <G id="Group">
      <Path
        id="Vector"
        d="M0.75 0.75L4.08333 4.08333L7.41667 0.75"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={color}
      />
    </G>
  </Svg>
);

type FiltroStatusHistorico = 'Todas' | 'Tomou' | 'Não Tomou';

const MESES_EXTENSO = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/**
 * Converte uma string YYYY-MM-DD no título do agrupamento cronológico do Figma:
 * - A data local atual -> 'Hoje'
 * - Demais datas -> '3 de novembro', '2 de novembro', '31 de outubro', etc.
 */
function formatarTituloDataGrupo(dataIso: string): string {
  if (dataIso === obterDataLocalIso()) {
    return 'Hoje';
  }
  const partes = dataIso.split('-');
  if (partes.length === 3) {
    const mesIndex = Number.parseInt(partes[1], 10) - 1;
    const dia = Number.parseInt(partes[2], 10);
    if (!Number.isNaN(dia) && mesIndex >= 0 && mesIndex < 12) {
      return `${dia} de ${MESES_EXTENSO[mesIndex]}`;
    }
  }
  return dataIso;
}

/**
 * Ordena os grupos cronológicos priorizando "Hoje" no topo, seguido pelas datas mais recentes.
 */
function compararDatasGrupo(dataA: string, dataB: string): number {
  const hoje = obterDataLocalIso();
  if (dataA === hoje) return -1;
  if (dataB === hoje) return 1;
  return dataB.localeCompare(dataA);
}

interface GrupoHistoricoDia {
  dataIso: string;
  tituloData: string;
  registros: RegistroHistoricoDose[];
}

/**
 * Tela Principal da aba Histórico ("Histórico - Lembrete de Medicamentos", node-id: 107:2).
 * Implementa RF03 e RF05:
 * - Preserva e utiliza sempre nomeMedicamentoSnapshot e dosagemSnapshot (mesmo após edições ou soft-delete).
 * - Atualiza automaticamente o grupo "Hoje" conforme o usuário confirma/desmarca doses na Home (RF04).
 * - Oferece busca por medicamento, filtro por datas e filtro de status ("Ver apenas: Todas | Tomou | Não Tomou", node-id: 276:21).
 */
export const HistoricoScreen: React.FC = () => {
  const { historicoDoses, medicamentos, dataAtual } = useMedications();

  const [busca, setBusca] = useState<string>('');
  const [filtroDataSelecionada, setFiltroDataSelecionada] =
    useState<string>('Todas');
  const [filtroStatus, setFiltroStatus] =
    useState<FiltroStatusHistorico>('Todas');
  const [menuStatusAberto, setMenuStatusAberto] = useState<boolean>(false);
  const [menuDatasAberto, setMenuDatasAberto] = useState<boolean>(false);

  // Mapa de medicamentos (ativos e inativos/soft-deleted) para recuperar tipo de uso e quantidade por dose (RF05)
  const mapaMedicamentos = useMemo(() => {
    const mapa = new Map<string, Medicamento>();
    for (const med of medicamentos) {
      mapa.set(med.id, med);
    }
    return mapa;
  }, [medicamentos]);

  // Garante registros de demonstração coerentes caso o histórico esteja vazio ou só tenha o dia atual
  const registrosCompletos = useMemo<RegistroHistoricoDose[]>(() => {
    if (!historicoDoses || historicoDoses.length === 0) {
      return [
        ...HISTORICO_DOSES_INICIAL,
        ...REGISTROS_HISTORICO_DIAS_ANTERIORES,
      ];
    }
    const possuiDiasAnteriores = historicoDoses.some(
      (r) => r.data !== obterDataLocalIso(dataAtual)
    );
    if (!possuiDiasAnteriores) {
      return [...historicoDoses, ...REGISTROS_HISTORICO_DIAS_ANTERIORES];
    }
    return historicoDoses;
  }, [dataAtual, historicoDoses]);

  // Lista de opções de datas disponíveis para o seletor "Filtrar por datas"
  const opcoesDatas = useMemo(() => {
    const datasUnicas = Array.from(
      new Set(registrosCompletos.map((r) => r.data))
    ).sort(compararDatasGrupo);

    return [
      { valor: 'Todas', rotulo: 'Todas' },
      ...datasUnicas.map((dataIso) => ({
        valor: dataIso,
        rotulo: formatarTituloDataGrupo(dataIso),
      })),
    ];
  }, [registrosCompletos]);

  // Filtra e agrupa cronologicamente os registros por data
  const gruposPorData = useMemo<GrupoHistoricoDia[]>(() => {
    const termoBusca = busca.trim().toLowerCase();

    const filtrados = registrosCompletos.filter((registro) => {
      if (
        filtroDataSelecionada !== 'Todas' &&
        registro.data !== filtroDataSelecionada
      ) {
        return false;
      }

      if (filtroStatus === 'Tomou' && registro.status !== 'tomada') {
        return false;
      }

      if (filtroStatus === 'Não Tomou' && registro.status === 'tomada') {
        return false;
      }

      if (termoBusca) {
        const nomeMatch = registro.nomeMedicamentoSnapshot
          .toLowerCase()
          .includes(termoBusca);
        const doseMatch = registro.dosagemSnapshot
          .toLowerCase()
          .includes(termoBusca);
        if (!nomeMatch && !doseMatch) return false;
      }

      return true;
    });

    const mapaGrupos = new Map<string, RegistroHistoricoDose[]>();
    for (const reg of filtrados) {
      const lista = mapaGrupos.get(reg.data) ?? [];
      lista.push(reg);
      mapaGrupos.set(reg.data, lista);
    }

    const datasOrdenadas = Array.from(mapaGrupos.keys()).sort(
      compararDatasGrupo
    );

    return datasOrdenadas.map((dataIso) => ({
      dataIso,
      tituloData: formatarTituloDataGrupo(dataIso),
      registros: mapaGrupos.get(dataIso) ?? [],
    }));
  }, [
    busca,
    filtroDataSelecionada,
    filtroStatus,
    registrosCompletos,
  ]);

  const obterLinhaTipoUso = (registro: RegistroHistoricoDose): string => {
    const med = mapaMedicamentos.get(registro.medicamentoId);
    if (med) {
      const qtdTexto =
        med.qtdComprimidosPorDose === 1
          ? '1 comprimido'
          : `${med.qtdComprimidosPorDose} comprimidos`;
      return `${med.tipoUso} • ${qtdTexto}`;
    }
    const isAgudo = registro.nomeMedicamentoSnapshot
      .toLowerCase()
      .includes('paracetamol');
    return `${isAgudo ? 'Uso agudo' : 'Uso contínuo'} • 1 comprimido`;
  };

  /**
   * Formata o texto e a cor do status do registro no histórico:
   * - 'tomada' -> "Tomou às HH:mm" (#41493e)
   * - 'atrasada' -> "Não tomou" (#b42318)
   * - 'pendente' / 'proxima' -> "Não tomou" (#b42318)
   */
  const obterInfoStatus = (
    registro: RegistroHistoricoDose
  ): { texto: string; cor: string; descricaoAcessivel: string } => {
    if (registro.status === 'tomada') {
      const horario = registro.horarioTomado ?? registro.horarioProgramado;
      return {
        texto: `Tomou às ${horario}`,
        cor: colors.text.secundario,
        descricaoAcessivel: `Tomado às ${horario}`,
      };
    }

    if (registro.status === 'atrasada') {
      return {
        texto: 'Não tomou',
        cor: colors.status.perigo,
        descricaoAcessivel: `Atrasado, não tomado (programado para ${registro.horarioProgramado})`,
      };
    }

    return {
      texto: 'Não tomou',
      cor: colors.status.perigo,
      descricaoAcessivel:
        registro.data === obterDataLocalIso(dataAtual)
          ? `Não tomado até o momento (programado para ${registro.horarioProgramado})`
          : `Não tomou (programado para ${registro.horarioProgramado})`,
    };
  };

  const corStatusSelecionado =
    filtroStatus === 'Tomou'
      ? '#166534'
      : filtroStatus === 'Não Tomou'
      ? colors.status.perigo
      : '#000000';

  const rotuloDataSelecionada =
    opcoesDatas.find((d) => d.valor === filtroDataSelecionada)?.rotulo ??
    'Todas';

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho do histórico (node-id: 107:3) */}
        <View
          style={styles.headerBlock}
          accessible={true}
          accessibilityRole="header"
          accessibilityLabel="Histórico. Acompanhe suas doses dia a dia."
        >
          <Text style={styles.headerTitle}>Histórico</Text>
          <Text style={styles.headerSubtitle}>
            Acompanhe suas doses dia a dia.
          </Text>
        </View>

        {/* Busca e filtros do histórico (node-id: 107:4) */}
        <View style={styles.filtersSection}>
          {/* 1. Busca por medicamento (node-id: 107:21) */}
          <View style={styles.searchBox}>
            <View
              style={styles.leftIconWrapper}
              accessible={false}
              importantForAccessibility="no-hide-descendants"
            >
              <BuscaHistoricoIcon color={colors.action.primaria} />
            </View>
            <TextInput
              value={busca}
              onChangeText={setBusca}
              placeholder="Buscar medicamento"
              placeholderTextColor="#000000"
              style={styles.searchInput}
              accessibilityRole="search"
              accessibilityLabel="Buscar medicamento no histórico"
              accessibilityHint="Digite o nome ou dosagem para filtrar os registros"
            />
          </View>

          {/* 2. Filtro por datas específicas (node-id: 107:27) */}
          <View style={styles.filterGroupWrapper}>
            <Pressable
              onPress={() => {
                setMenuDatasAberto((prev) => !prev);
                setMenuStatusAberto(false);
              }}
              style={styles.filterButton}
              accessibilityRole="button"
              accessibilityLabel={`Filtrar por datas. Período atual: ${rotuloDataSelecionada}`}
              accessibilityHint="Toque para escolher uma data específica ou exibir todas as datas"
              accessibilityState={{
                expanded: menuDatasAberto,
                disabled: false,
              }}
            >
              <View style={styles.filterLeftRow}>
                <View style={styles.leftIconWrapper}>
                  <CalendarioHistoricoIcon color={colors.action.primaria} />
                </View>
                <Text style={styles.filterLabelWithIcon}>
                  Filtrar por datas
                </Text>
              </View>

              <View style={styles.filterRightRow}>
                <Text style={styles.filterSelectedValueText}>
                  {rotuloDataSelecionada}
                </Text>
                <View style={styles.chevronWrapper}>
                  <ChevronHistoricoIcon color={colors.action.primaria} />
                </View>
              </View>
            </Pressable>

            {menuDatasAberto ? (
              <View
                style={styles.dropdownMenuCard}
                accessibilityRole="menu"
                accessibilityLabel="Opções de filtro por data"
              >
                {opcoesDatas.map((opcao) => {
                  const selecionado = filtroDataSelecionada === opcao.valor;
                  return (
                    <Pressable
                      key={opcao.valor}
                      onPress={() => {
                        setFiltroDataSelecionada(opcao.valor);
                        setMenuDatasAberto(false);
                      }}
                      style={[
                        styles.dropdownOption,
                        selecionado && styles.dropdownOptionSelected,
                      ]}
                      accessibilityRole="menuitem"
                      accessibilityLabel={`Data: ${opcao.rotulo}`}
                      accessibilityState={{ selected: selecionado }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          selecionado && styles.dropdownOptionTextBold,
                        ]}
                      >
                        {opcao.rotulo}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          {/* 3. Filtro de status · Ver apenas (node-id: 276:8 e 276:21) */}
          <View style={styles.filterGroupWrapper}>
            <Pressable
              onPress={() => {
                setMenuStatusAberto((prev) => !prev);
                setMenuDatasAberto(false);
              }}
              style={styles.filterButton}
              accessibilityRole="button"
              accessibilityLabel={`Ver apenas: ${filtroStatus}`}
              accessibilityHint="Toque para filtrar entre todas as doses, apenas doses tomadas ou não tomadas"
              accessibilityState={{
                expanded: menuStatusAberto,
                disabled: false,
              }}
            >
              <Text style={styles.filterLabel}>Ver apenas</Text>

              <View style={styles.filterRightRow}>
                <Text
                  style={[
                    styles.filterSelectedValueText,
                    { color: corStatusSelecionado },
                  ]}
                >
                  {filtroStatus}
                </Text>
                <View style={styles.chevronWrapper}>
                  <ChevronHistoricoIcon color={colors.action.primaria} />
                </View>
              </View>
            </Pressable>

            {/* Menu · Ver apenas (node-id: 276:21) */}
            {menuStatusAberto ? (
              <View
                style={styles.dropdownMenuCard}
                accessibilityRole="menu"
                accessibilityLabel="Opções de status"
              >
                <Pressable
                  onPress={() => {
                    setFiltroStatus('Todas');
                    setMenuStatusAberto(false);
                  }}
                  style={[
                    styles.dropdownOption,
                    filtroStatus === 'Todas' && styles.dropdownOptionSelected,
                  ]}
                  accessibilityRole="menuitem"
                  accessibilityLabel="Ver todas as doses"
                  accessibilityState={{ selected: filtroStatus === 'Todas' }}
                >
                  <Text style={[styles.dropdownOptionText, { color: '#000000' }]}>
                    Todas
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setFiltroStatus('Tomou');
                    setMenuStatusAberto(false);
                  }}
                  style={[
                    styles.dropdownOption,
                    filtroStatus === 'Tomou' && styles.dropdownOptionSelected,
                  ]}
                  accessibilityRole="menuitem"
                  accessibilityLabel="Ver apenas doses que tomou"
                  accessibilityState={{ selected: filtroStatus === 'Tomou' }}
                >
                  <Text style={[styles.dropdownOptionText, { color: '#166534' }]}>
                    Tomou
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setFiltroStatus('Não Tomou');
                    setMenuStatusAberto(false);
                  }}
                  style={[
                    styles.dropdownOption,
                    filtroStatus === 'Não Tomou' &&
                      styles.dropdownOptionSelected,
                  ]}
                  accessibilityRole="menuitem"
                  accessibilityLabel="Ver apenas doses que não tomou"
                  accessibilityState={{
                    selected: filtroStatus === 'Não Tomou',
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      { color: colors.status.perigo },
                    ]}
                  >
                    Não Tomou
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        {/* Extrato de medicamentos agrupado por data (node-id: 107:5) */}
        <View style={styles.extractListContainer}>
          {gruposPorData.length === 0 ? (
            <View
              style={styles.emptyStateCard}
              accessible={true}
              accessibilityRole="text"
              accessibilityLabel="Nenhum registro encontrado para os filtros selecionados."
            >
              <Text style={styles.emptyStateText}>
                Nenhum registro encontrado para os filtros selecionados.
              </Text>
            </View>
          ) : (
            gruposPorData.map((grupo) => (
              <View
                key={grupo.dataIso}
                style={styles.dayGroupContainer}
                accessibilityRole="summary"
                accessibilityLabel={`Registros de ${grupo.tituloData}`}
              >
                <Text
                  style={styles.dayGroupTitle}
                  accessibilityRole="header"
                  accessibilityLabel={grupo.tituloData}
                >
                  {grupo.tituloData}
                </Text>

                <View style={styles.dayExtractCard}>
                  {grupo.registros.map((registro, idx) => {
                    const isLast = idx === grupo.registros.length - 1;
                    const linhaTipoUso = obterLinhaTipoUso(registro);
                    const infoStatus = obterInfoStatus(registro);

                    return (
                      <View
                        key={registro.id}
                        style={styles.recordRow}
                        accessible={true}
                        accessibilityRole="text"
                        accessibilityLabel={`${grupo.tituloData}: ${registro.nomeMedicamentoSnapshot}, ${registro.dosagemSnapshot}. ${linhaTipoUso}. Status: ${infoStatus.descricaoAcessivel}.`}
                      >
                        <View style={styles.recordLeftColumn}>
                          <View style={styles.nameAndDosageRow}>
                            <Text style={styles.recordMedName}>
                              {registro.nomeMedicamentoSnapshot}
                            </Text>
                            <View style={styles.dosagePill}>
                              <Text style={styles.dosagePillText}>
                                {registro.dosagemSnapshot}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.recordUsageText}>
                            {linhaTipoUso}
                          </Text>
                        </View>

                        <Text
                          style={[
                            styles.recordStatusText,
                            { color: infoStatus.cor },
                          ]}
                        >
                          {infoStatus.texto}
                        </Text>

                        {!isLast ? <View style={styles.rowDivider} /> : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            ))
          )}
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
    paddingTop: 56,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.listBottomPadding,
  },
  headerBlock: {
    width: '100%',
    marginBottom: 18,
    gap: spacing.xs,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    color: '#000000',
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  filtersSection: {
    width: '100%',
    gap: spacing.smPlus,
    marginBottom: spacing.xxl,
  },
  searchBox: {
    width: '100%',
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    borderWidth: borders.width.thin,
    borderColor: '#d1ded1',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
  },
  leftIconWrapper: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  filterGroupWrapper: {
    width: '100%',
  },
  filterButton: {
    width: '100%',
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    borderWidth: borders.width.thin,
    borderColor: '#d1ded1',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
  },
  filterLabelWithIcon: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  filterLabel: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  filterRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
  },
  filterSelectedValueText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
    textAlign: 'right',
  },
  chevronWrapper: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownMenuCard: {
    marginTop: spacing.xs,
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    borderWidth: borders.width.thin,
    borderColor: '#d1ded1',
    overflow: 'hidden',
  },
  dropdownOption: {
    width: '100%',
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.base,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#d1ded1',
  },
  dropdownOptionSelected: {
    backgroundColor: colors.surface.suave,
  },
  dropdownOptionText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  dropdownOptionTextBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
  },
  extractListContainer: {
    width: '100%',
    gap: spacing.xl,
  },
  dayGroupContainer: {
    width: '100%',
    gap: spacing.md,
  },
  dayGroupTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: '#000000',
  },
  dayExtractCard: {
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    overflow: 'hidden',
  },
  recordRow: {
    width: '100%',
    minHeight: 64,
    paddingHorizontal: spacing.smPlus,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    position: 'relative',
  },
  recordLeftColumn: {
    flex: 1,
    gap: 2,
  },
  nameAndDosageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  recordMedName: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: '#000000',
  },
  dosagePill: {
    backgroundColor: colors.surface.controle,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
    borderRadius: borders.radius.pill,
  },
  dosagePillText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.badge,
    color: colors.text.secundario,
  },
  recordUsageText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.text.secundario,
  },
  recordStatusText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.md,
    textAlign: 'right',
    minWidth: 112,
  },
  rowDivider: {
    position: 'absolute',
    left: spacing.smPlus,
    right: spacing.smPlus,
    bottom: 0,
    height: 1,
    backgroundColor: colors.surface.controle,
  },
  emptyStateCard: {
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secundario,
    textAlign: 'center',
  },
});
