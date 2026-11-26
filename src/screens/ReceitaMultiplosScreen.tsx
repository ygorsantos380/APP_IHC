import React, { useState } from 'react';
import {
  AccessibilityInfo,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMedications } from '../context/MedicationsContext';
import { PeriodoDia, RootStackParamList, TipoUso } from '../types/models';
import {
  converterExtraidoParaInput,
  MEDICAMENTOS_PADRAO_RECEITA_FIGMA,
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
import {
  ChevronDownIcon,
  NavConfiguracoesIcon,
  NavHistoricoIcon,
  NavInicioIcon,
  NavRemediosIcon,
  RadioSelectedIcon,
  RadioUnselectedIcon,
  RelogioIcon,
  SetaVoltarIcon,
  TrashIcon,
} from '../components/icons/FigmaIcons';

type ScanStackParamList = RootStackParamList & {
  ReceitaMultiplos:
    | {
        medicamentosExtraidos?: MedicamentoExtraidoReceita[];
        origemExtracao?: 'gemini' | 'fallback_prototipo';
      }
    | undefined;
};

/**
 * Base ANVISA expandida com os fármacos da receita demonstrativa do Figma (node-id: 132:2).
 */
const MEDICAMENTOS_ANVISA_RECEITA = [
  'Losartana',
  'Losartana potássica',
  'Clortalidona',
  'Anlodipino',
  'Espironolactona',
  'Hidroclorotiazida',
  'Omeprazol',
  'Metformina',
  'Sinvastatina',
  'Atenolol',
  'Paracetamol',
  'Dipirona monoidratada',
  'Amoxicilina',
  'Ibuprofeno',
];

const HORARIOS_SUGERIDOS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '22:00',
];

const GRADE_PERIODOS: [PeriodoDia, PeriodoDia][] = [
  ['Manhã', 'Tarde'],
  ['Noite', 'Não selecionado'],
];

const OPCOES_TIPO_USO: { label: string; value: TipoUso }[] = [
  { label: 'Uso contínuo', value: 'Uso contínuo' },
  { label: 'Uso Agudo', value: 'Uso agudo' },
];

interface ItemEditavelState extends MedicamentoExtraidoReceita {
  qtdTexto: string;
  estoqueTexto: string;
}

/**
 * Tela "Adicionar medicação - Receita com 4 medicamentos" fiel ao frame 132:2 do Figma (RF01, RF02, RF07).
 * Exibe os medicamentos extraídos pela IA em cards editáveis pré-preenchidos, permitindo ajustar
 * qualquer campo, informar o estoque opcional (RF07) ou remover itens antes de salvar em lote.
 */
export const ReceitaMultiplosScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ScanStackParamList>>();
  const route = useRoute<RouteProp<ScanStackParamList, 'ReceitaMultiplos'>>();
  const { adicionarMultiplosMedicamentos } = useMedications();

  const listaInicial =
    route.params?.medicamentosExtraidos &&
    route.params.medicamentosExtraidos.length > 0
      ? route.params.medicamentosExtraidos
      : MEDICAMENTOS_PADRAO_RECEITA_FIGMA;

  const [itens, setItens] = useState<ItemEditavelState[]>(() =>
    listaInicial.map((med) => ({
      ...med,
      qtdTexto: String(med.qtdComprimidosPorDose || 1),
      estoqueTexto:
        typeof med.estoqueAtual === 'number' ? String(med.estoqueAtual) : '',
    }))
  );

  const [dropdownNomeAbertoId, setDropdownNomeAbertoId] = useState<
    string | null
  >(null);
  const [seletorHorarioAbertoId, setSeletorHorarioAbertoId] = useState<
    string | null
  >(null);
  const [horarioCustomizadoPorId, setHorarioCustomizadoPorId] = useState<
    Record<string, string>
  >({});

  const atualizarItem = (
    idTemp: string,
    patch: Partial<ItemEditavelState>
  ) => {
    setItens((prev) =>
      prev.map((item) => (item.idTemp === idTemp ? { ...item, ...patch } : item))
    );
  };

  const handleRemoverItem = (idTemp: string, nomeMed: string) => {
    setItens((prev) => {
      const novaLista = prev.filter((item) => item.idTemp !== idTemp);
      try {
        AccessibilityInfo.announceForAccessibility(
          `${nomeMed} removido da lista. ${novaLista.length} ${
            novaLista.length === 1
              ? 'medicação restante'
              : 'medicações restantes'
          }.`
        );
      } catch {
        // Ignorado se não suportado
      }
      return novaLista;
    });
  };

  const handleSalvarLote = () => {
    if (itens.length === 0) {
      navigation.navigate('MainTabs');
      return;
    }

    const inputs = itens.map((item, idx) => {
      const qtdParsed = Number.parseInt(item.qtdTexto.trim(), 10);
      const qtdFinal =
        !Number.isNaN(qtdParsed) && qtdParsed > 0 ? qtdParsed : 1;

      const estoqueParsed = item.estoqueTexto.trim()
        ? Number.parseInt(item.estoqueTexto.trim(), 10)
        : undefined;
      const estoqueFinal =
        estoqueParsed !== undefined &&
        !Number.isNaN(estoqueParsed) &&
        estoqueParsed >= 0
          ? estoqueParsed
          : undefined;

      return converterExtraidoParaInput(
        {
          ...item,
          qtdComprimidosPorDose: qtdFinal,
          estoqueAtual: estoqueFinal,
        },
        idx
      );
    });

    adicionarMultiplosMedicamentos(inputs);
    navigation.navigate('MainTabs');
  };

  const textoContadorDetectadas =
    itens.length === 1
      ? '1 medicação detectada'
      : `${itens.length} medicações detectadas`;

  const textoBotaoSalvar =
    itens.length === 1
      ? 'Salvar 1 medicação'
      : `Salvar ${itens.length} medicações`;

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho de cadastro (node-id: 132:3) */}
        <View style={styles.headerSection}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityHint="Retorna para a tela de revisão da foto da receita"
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
            accessibilityLabel="Adicionar medicação"
          >
            Adicionar medicação
          </Text>

          <View style={styles.subtitleBlock}>
            <Text style={styles.subtitleText}>
              Confira os dados extraídos da receita.
            </Text>
            <Text style={styles.subtitleText}>
              Os nomes vêm direto da base da ANVISA.
            </Text>
          </View>
        </View>

        {/* Contador de medicações detectadas e legenda (node-id: 132:54, 267:86) */}
        <View style={styles.sectionHeaderBlock}>
          <Text
            style={styles.detectedCountText}
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
          >
            {textoContadorDetectadas}
          </Text>
          <Text style={styles.mandatoryLegend}>
            Campos com <Text style={styles.asterisk}>*</Text> são obrigatórios.
          </Text>
        </View>

        {/* Lista dos medicamentos extraídos (node-id: 132:56) */}
        <View style={styles.cardsList}>
          {itens.map((item, index) => {
            const dropdownAberto = dropdownNomeAbertoId === item.idTemp;
            const horarioAberto = seletorHorarioAbertoId === item.idTemp;
            const horarioCustom =
              horarioCustomizadoPorId[item.idTemp] ?? item.horario;

            return (
              <View
                key={item.idTemp}
                style={styles.medicationCard}
                accessible={false}
              >
                {/* Linha superior do card: Label Nome da medicação * + Botão Lixeira (node-id: 132:58, 132:61) */}
                <View style={styles.cardTopHeaderRow}>
                  <Text style={styles.fieldLabelTop}>
                    Nome da medicação{' '}
                    {index === 0 ? (
                      <Text style={styles.asterisk}>*</Text>
                    ) : null}
                  </Text>

                  <Pressable
                    onPress={() => handleRemoverItem(item.idTemp, item.nome)}
                    style={styles.trashButton}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${item.nome}`}
                    accessibilityHint="Remove este medicamento da lista extraída da receita antes de salvar"
                    accessibilityState={{ disabled: false }}
                  >
                    <TrashIcon color={colors.status.perigo} />
                  </Pressable>
                </View>

                {/* Seletor · Nome da medicação · Base ANVISA (node-id: 132:62) */}
                <View style={styles.fieldGroup}>
                  <Pressable
                    onPress={() =>
                      setDropdownNomeAbertoId((prev) =>
                        prev === item.idTemp ? null : item.idTemp
                      )
                    }
                    style={styles.selectorButton}
                    accessibilityRole="combobox"
                    accessibilityLabel={`Nome da medicação ${index + 1}: ${item.nome}`}
                    accessibilityState={{
                      expanded: dropdownAberto,
                      disabled: false,
                    }}
                  >
                    <Text
                      style={[styles.selectorText, styles.inputTextFilled]}
                      numberOfLines={1}
                    >
                      {item.nome || 'Selecione uma medicação'}
                    </Text>
                    <View style={styles.rightIconBox}>
                      <ChevronDownIcon color={colors.action.primaria} />
                    </View>
                  </Pressable>

                  {dropdownAberto ? (
                    <View
                      style={styles.dropdownList}
                      accessibilityRole="menu"
                      accessibilityLabel={`Lista ANVISA para medicação ${index + 1}`}
                    >
                      {MEDICAMENTOS_ANVISA_RECEITA.map((nomeAnvisa) => {
                        const selecionado = item.nome === nomeAnvisa;
                        return (
                          <Pressable
                            key={nomeAnvisa}
                            onPress={() => {
                              atualizarItem(item.idTemp, { nome: nomeAnvisa });
                              setDropdownNomeAbertoId(null);
                            }}
                            style={[
                              styles.dropdownItem,
                              selecionado && styles.dropdownItemSelected,
                            ]}
                            accessibilityRole="menuitem"
                            accessibilityLabel={nomeAnvisa}
                            accessibilityState={{ selected: selecionado }}
                          >
                            <Text
                              style={[
                                styles.dropdownItemText,
                                selecionado && styles.dropdownItemTextSelected,
                              ]}
                            >
                              {nomeAnvisa}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>

                {/* Dosagem * e Qtd. Comprimidos (node-id: 132:64..132:69) */}
                <View style={styles.twoColumnsRow}>
                  <View style={styles.columnHalf}>
                    <Text style={styles.fieldLabel}>
                      Dosagem{' '}
                      {index === 0 ? (
                        <Text style={styles.asterisk}>*</Text>
                      ) : null}
                    </Text>
                    <TextInput
                      value={item.dosagem}
                      onChangeText={(val) =>
                        atualizarItem(item.idTemp, { dosagem: val })
                      }
                      placeholder="Ex.: 25 mg"
                      placeholderTextColor={colors.complementar.verde19}
                      style={styles.textInput}
                      accessibilityLabel={`Dosagem de ${item.nome}`}
                    />
                  </View>

                  <View style={styles.columnHalf}>
                    <Text style={styles.fieldLabel}>Qtd. Comprimidos</Text>
                    <TextInput
                      value={item.qtdTexto}
                      onChangeText={(val) =>
                        atualizarItem(item.idTemp, { qtdTexto: val })
                      }
                      placeholder="Ex.: 1"
                      placeholderTextColor={colors.complementar.verde19}
                      keyboardType="numeric"
                      style={styles.textInput}
                      accessibilityLabel={`Quantidade de comprimidos de ${item.nome}`}
                    />
                  </View>
                </View>

                {/* Horário * (node-id: 132:70..132:73) */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Horário{' '}
                    {index === 0 ? (
                      <Text style={styles.asterisk}>*</Text>
                    ) : null}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setHorarioCustomizadoPorId((prev) => ({
                        ...prev,
                        [item.idTemp]: item.horario,
                      }));
                      setSeletorHorarioAbertoId((prev) =>
                        prev === item.idTemp ? null : item.idTemp
                      );
                    }}
                    style={styles.selectorButton}
                    accessibilityRole="button"
                    accessibilityLabel={`Horário de ${item.nome}: ${
                      item.horario || 'Não definido, toque para selecionar'
                    }`}
                    accessibilityState={{
                      expanded: horarioAberto,
                      disabled: false,
                    }}
                  >
                    <Text
                      style={[
                        styles.selectorText,
                        styles.inputTextFilled,
                      ]}
                    >
                      {item.horario || '--:--'}
                    </Text>
                    <View style={styles.rightIconBox}>
                      <RelogioIcon color={colors.action.primaria} />
                    </View>
                  </Pressable>

                  {horarioAberto ? (
                    <View style={styles.timePickerPanel}>
                      <View style={styles.customTimeRow}>
                        <TextInput
                          value={horarioCustom}
                          onChangeText={(val) =>
                            setHorarioCustomizadoPorId((prev) => ({
                              ...prev,
                              [item.idTemp]: val,
                            }))
                          }
                          placeholder="HH:mm (ex.: 08:00)"
                          placeholderTextColor={colors.complementar.verde19}
                          style={styles.customTimeInput}
                          accessibilityLabel={`Digitar horário para ${item.nome}`}
                        />
                        <Pressable
                          onPress={() => {
                            const limpo = (horarioCustom || '').trim();
                            if (/^\d{2}:\d{2}$/.test(limpo)) {
                              atualizarItem(item.idTemp, { horario: limpo });
                              setSeletorHorarioAbertoId(null);
                            }
                          }}
                          style={styles.customTimeApplyButton}
                          accessibilityRole="button"
                          accessibilityLabel="Confirmar horário digitado"
                        >
                          <Text style={styles.customTimeApplyText}>OK</Text>
                        </Pressable>
                      </View>

                      <View style={styles.timeChipsGrid}>
                        {HORARIOS_SUGERIDOS.map((horaSug) => {
                          const selecionado = item.horario === horaSug;
                          return (
                            <Pressable
                              key={horaSug}
                              onPress={() => {
                                atualizarItem(item.idTemp, {
                                  horario: horaSug,
                                });
                                setSeletorHorarioAbertoId(null);
                              }}
                              style={[
                                styles.timeChip,
                                selecionado && styles.timeChipSelected,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={`Selecionar horário ${horaSug} para ${item.nome}`}
                              accessibilityState={{ selected: selecionado }}
                            >
                              <Text
                                style={[
                                  styles.timeChipText,
                                  selecionado && styles.timeChipTextSelected,
                                ]}
                              >
                                {horaSug}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  ) : null}
                </View>

                {/* Período (Grade 2x2: Manhã, Tarde, Noite, Não selecionado - node-id: 209:16..209:29) */}
                <View style={styles.fieldGroup} accessibilityRole="radiogroup">
                  <Text style={styles.fieldLabel}>Período</Text>
                  <View style={styles.periodGrid}>
                    {GRADE_PERIODOS.map((linha, rowIdx) => (
                      <View key={`row-${rowIdx}`} style={styles.periodGridRow}>
                        {linha.map((opcaoPeriodo) => {
                          const selecionado = item.periodo === opcaoPeriodo;
                          return (
                            <Pressable
                              key={opcaoPeriodo}
                              onPress={() =>
                                atualizarItem(item.idTemp, {
                                  periodo: opcaoPeriodo,
                                })
                              }
                              style={[
                                styles.periodChoiceButton,
                                selecionado
                                  ? styles.choiceButtonSelected
                                  : styles.choiceButtonUnselected,
                              ]}
                              accessibilityRole="radio"
                              accessibilityLabel={`Período de ${item.nome}: ${opcaoPeriodo}`}
                              accessibilityState={{
                                selected: selecionado,
                                checked: selecionado,
                              }}
                            >
                              <View style={styles.radioIconWrapper}>
                                {selecionado ? (
                                  <RadioSelectedIcon
                                    color={colors.action.primaria}
                                  />
                                ) : (
                                  <RadioUnselectedIcon
                                    strokeColor={colors.border.seletor}
                                  />
                                )}
                              </View>
                              <Text
                                style={styles.periodChoiceText}
                                numberOfLines={1}
                              >
                                {opcaoPeriodo}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    ))}
                  </View>
                </View>

                {/* Tipo de uso * (Uso contínuo | Uso Agudo - node-id: 132:77..132:84) */}
                <View style={styles.fieldGroup} accessibilityRole="radiogroup">
                  <Text style={styles.fieldLabel}>
                    Tipo de uso{' '}
                    {index === 0 ? (
                      <Text style={styles.asterisk}>*</Text>
                    ) : null}
                  </Text>
                  <View style={styles.usageTypeRow}>
                    {OPCOES_TIPO_USO.map((opcao) => {
                      const selecionado = item.tipoUso === opcao.value;
                      return (
                        <Pressable
                          key={opcao.value}
                          onPress={() =>
                            atualizarItem(item.idTemp, {
                              tipoUso: opcao.value,
                            })
                          }
                          style={[
                            styles.usageChoiceButton,
                            selecionado
                              ? styles.choiceButtonSelected
                              : styles.choiceButtonUnselected,
                          ]}
                          accessibilityRole="radio"
                          accessibilityLabel={`Tipo de uso de ${item.nome}: ${opcao.label}`}
                          accessibilityState={{
                            selected: selecionado,
                            checked: selecionado,
                          }}
                        >
                          <View style={styles.radioIconWrapper}>
                            {selecionado ? (
                              <RadioSelectedIcon
                                color={colors.action.primaria}
                              />
                            ) : (
                              <RadioUnselectedIcon
                                strokeColor={colors.border.seletor}
                              />
                            )}
                          </View>
                          <Text
                            style={styles.usageChoiceText}
                            numberOfLines={1}
                          >
                            {opcao.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Campo opcional de estoque (RF07): Quantos comprimidos você tem? */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Quantos comprimidos você tem? (opcional)
                  </Text>
                  <TextInput
                    value={item.estoqueTexto}
                    onChangeText={(val) =>
                      atualizarItem(item.idTemp, { estoqueTexto: val })
                    }
                    placeholder="Ex.: 30"
                    placeholderTextColor={colors.complementar.verde19}
                    keyboardType="numeric"
                    style={styles.textInput}
                    accessibilityLabel={`Estoque opcional de comprimidos para ${item.nome}`}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Área fixa de salvamento (node-id: 132:169 / 132:38) */}
      <View style={styles.fixedSaveArea}>
        <Pressable
          onPress={handleSalvarLote}
          style={styles.saveAllButton}
          accessibilityRole="button"
          accessibilityLabel={textoBotaoSalvar}
          accessibilityHint="Salva todos os medicamentos da receita na sua rotina e agenda os lembretes"
          accessibilityState={{ disabled: false }}
        >
          <Text style={styles.saveAllButtonText}>{textoBotaoSalvar}</Text>
        </Pressable>
      </View>

      {/* Navegação inferior fiel ao frame 132:2 (node-id: 132:40) */}
      <View
        style={styles.bottomNav}
        accessibilityRole="tablist"
        accessibilityLabel="Navegação inferior"
      >
        <View style={styles.bottomNavContainer}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.navItem}
            accessibilityRole="tab"
            accessibilityLabel="Aba Início"
            accessibilityState={{ selected: true }}
          >
            <View style={styles.navIconBox}>
              <NavInicioIcon color={colors.action.destaque} />
            </View>
            <Text style={[styles.navLabel, { color: colors.action.destaque }]}>
              Início
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.navItem}
            accessibilityRole="tab"
            accessibilityLabel="Aba Remédios"
            accessibilityState={{ selected: false }}
          >
            <View style={styles.navIconBox}>
              <NavRemediosIcon color={colors.surface.suave} />
            </View>
            <Text style={[styles.navLabel, { color: colors.surface.suave }]}>
              Remédios
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.navItem}
            accessibilityRole="tab"
            accessibilityLabel="Aba Histórico"
            accessibilityState={{ selected: false }}
          >
            <View style={styles.navIconBox}>
              <NavHistoricoIcon color={colors.surface.suave} />
            </View>
            <Text style={[styles.navLabel, { color: colors.surface.suave }]}>
              Histórico
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.navItem}
            accessibilityRole="tab"
            accessibilityLabel="Aba Configurações"
            accessibilityState={{ selected: false }}
          >
            <View style={styles.navIconBox}>
              <NavConfiguracoesIcon color={colors.surface.suave} />
            </View>
            <Text style={[styles.navLabel, { color: colors.surface.suave }]}>
              Configurações
            </Text>
          </Pressable>
        </View>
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
    paddingBottom: 176,
  },
  headerSection: {
    width: '100%',
    marginBottom: spacing.sm,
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
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    color: colors.text.principal,
    marginTop: 2,
  },
  subtitleBlock: {
    marginTop: 4,
  },
  subtitleText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secundario,
  },
  sectionHeaderBlock: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    gap: 2,
  },
  detectedCountText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 20,
    color: colors.complementar.verde16,
  },
  mandatoryLegend: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.secundario,
  },
  asterisk: {
    color: colors.status.asterisco,
  },
  cardsList: {
    width: '100%',
    gap: spacing.lg,
  },
  medicationCard: {
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.panel,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 18,
    gap: 14,
  },
  cardTopHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabelTop: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.sm,
    lineHeight: 18,
    color: colors.text.secundario,
  },
  trashButton: {
    width: accessibility.minTouchTarget,
    height: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
  fieldGroup: {
    width: '100%',
  },
  fieldLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.sm,
    lineHeight: 18,
    color: colors.text.secundario,
    marginBottom: 6,
  },
  selectorButton: {
    width: '100%',
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorText: {
    flex: 1,
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
  },
  inputTextFilled: {
    color: colors.text.principal,
  },
  rightIconBox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  dropdownList: {
    marginTop: spacing.xs,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
    overflow: 'hidden',
  },
  dropdownItem: {
    width: '100%',
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.card,
  },
  dropdownItemSelected: {
    backgroundColor: colors.surface.suave,
  },
  dropdownItemText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
  },
  dropdownItemTextSelected: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    color: colors.action.primaria,
  },
  twoColumnsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  columnHalf: {
    flex: 1,
  },
  textInput: {
    width: '100%',
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: 11,
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
  },
  timePickerPanel: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface.fundo,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
    padding: spacing.md,
    gap: spacing.md,
  },
  customTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  customTimeInput: {
    flex: 1,
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: 11,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    color: colors.text.principal,
  },
  customTimeApplyButton: {
    minWidth: 56,
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.action.primaria,
    borderRadius: borders.radius.input,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customTimeApplyText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    color: colors.surface.card,
  },
  timeChipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  timeChip: {
    minWidth: 72,
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: borders.radius.timeBlock,
    backgroundColor: colors.surface.card,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeChipSelected: {
    backgroundColor: colors.action.primaria,
    borderColor: colors.action.primaria,
  },
  timeChipText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    color: colors.text.principal,
  },
  timeChipTextSelected: {
    color: colors.surface.card,
  },
  periodGrid: {
    width: '100%',
    gap: 8,
  },
  periodGridRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  periodChoiceButton: {
    flex: 1,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.card,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  usageTypeRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  usageChoiceButton: {
    flex: 1,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.card,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  choiceButtonSelected: {
    backgroundColor: colors.surface.suave,
    borderWidth: borders.width.thin,
    borderColor: colors.action.primaria,
  },
  choiceButtonUnselected: {
    backgroundColor: colors.surface.card,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
  },
  radioIconWrapper: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodChoiceText: {
    flex: 1,
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.principal,
  },
  usageChoiceText: {
    flex: 1,
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.principal,
  },
  fixedSaveArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 64,
    height: 88,
    backgroundColor: colors.surface.fundo,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  saveAllButton: {
    width: '100%',
    height: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.complementar.verde16,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveAllButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.surface.card,
    textAlign: 'center',
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.complementar.verde16,
    width: '100%',
    ...shadows.bottomNav,
  },
  bottomNavContainer: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    width: '100%',
  },
  navItem: {
    minWidth: 64,
    minHeight: accessibility.minTouchTarget,
    paddingVertical: 3,
    paddingHorizontal: spacing.xs,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  navIconBox: {
    minHeight: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
  },
});
