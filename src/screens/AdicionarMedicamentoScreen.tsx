import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMedications } from '../context/MedicationsContext';
import { PeriodoDia, RootStackParamList, TipoUso } from '../types/models';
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
} from '../components/icons/FigmaIcons';

/**
 * Base de medicamentos ANVISA para o seletor de "Nome da medicação *" (RF01).
 */
const MEDICAMENTOS_ANVISA = [
  'Paracetamol',
  'Dipirona monoidratada',
  'Losartana potássica',
  'Hidroclorotiazida',
  'Omeprazol',
  'Amoxicilina',
  'Ibuprofeno',
  'Metformina',
  'Sinvastatina',
  'Atenolol',
];

/**
 * Opções de horário (HH:mm) para o seletor de "Horário *".
 */
const HORARIOS_SUGERIDOS = [
  '06:00',
  '06:30',
  '07:00',
  '07:30',
  '08:00',
  '09:00',
  '10:00',
  '12:00',
  '13:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '21:00',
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

/**
 * Tela "Adicionar medicação" fiel ao frame 52:2 do Figma (RF01, RF07).
 */
export const AdicionarMedicamentoScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { adicionarMedicamento } = useMedications();

  // Estado dos campos do formulário
  const [nome, setNome] = useState<string>('');
  const [dosagem, setDosagem] = useState<string>('');
  const [qtdComprimidos, setQtdComprimidos] = useState<string>('');
  const [estoqueAtual, setEstoqueAtual] = useState<string>('');
  const [horario, setHorario] = useState<string>('');
  const [periodo, setPeriodo] = useState<PeriodoDia>('Não selecionado');
  const [tipoUso, setTipoUso] = useState<TipoUso>('Uso contínuo');

  // Estado dos seletores modais/dropdowns
  const [modalMedicamentoAberto, setModalMedicamentoAberto] =
    useState<boolean>(false);
  const [modalHorarioAberto, setModalHorarioAberto] = useState<boolean>(false);
  const [horarioCustomizado, setHorarioCustomizado] = useState<string>('');

  // Estado de validação
  const [tentouSalvar, setTentouSalvar] = useState<boolean>(false);
  const [dosagemTocada, setDosagemTocada] = useState<boolean>(false);

  const erroNome = tentouSalvar && !nome.trim();
  const erroDosagem = (tentouSalvar || dosagemTocada) && !dosagem.trim();
  const erroHorario = tentouSalvar && !horario.trim();

  const handleSelecionarMedicamento = (nomeSelecionado: string) => {
    setNome(nomeSelecionado);
    setModalMedicamentoAberto(false);
  };

  const handleSelecionarHorario = (horarioEscolhido: string) => {
    setHorario(horarioEscolhido);
    setHorarioCustomizado(horarioEscolhido);
    setModalHorarioAberto(false);
  };

  const handleConfirmarHorarioCustomizado = () => {
    const limpo = horarioCustomizado.trim();
    if (/^\d{2}:\d{2}$/.test(limpo)) {
      setHorario(limpo);
      setModalHorarioAberto(false);
    }
  };

  const handleSalvar = () => {
    setTentouSalvar(true);
    setDosagemTocada(true);

    if (!nome.trim() || !dosagem.trim() || !horario.trim()) {
      return;
    }

    const qtdParsed = qtdComprimidos.trim()
      ? Number.parseInt(qtdComprimidos.trim(), 10)
      : 1;
    const qtdFinal =
      Number.isNaN(qtdParsed) || qtdParsed <= 0 ? 1 : qtdParsed;

    const estoqueParsed = estoqueAtual.trim()
      ? Number.parseInt(estoqueAtual.trim(), 10)
      : undefined;
    const estoqueFinal =
      estoqueParsed !== undefined &&
      !Number.isNaN(estoqueParsed) &&
      estoqueParsed >= 0
        ? estoqueParsed
        : undefined;

    adicionarMedicamento({
      nome: nome.trim(),
      dosagem: dosagem.trim(),
      qtdComprimidosPorDose: qtdFinal,
      estoqueAtual: estoqueFinal,
      estoqueMinimoAlerta: 5,
      horario: horario.trim(),
      periodo,
      tipoUso,
    });

    navigation.navigate('MainTabs');
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho de cadastro (node-id: 52:3) */}
        <View style={styles.headerSection}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityHint="Retorna para a tela anterior sem salvar"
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
              Selecione o remédio e preencha os dados.
            </Text>
            <Text style={styles.subtitleText}>
              Os nomes vêm direto da base da ANVISA.
            </Text>
          </View>
        </View>

        {/* Subtítulo da seção e legenda de obrigatoriedade (node-id: 137:2, 267:64) */}
        <View style={styles.sectionHeaderBlock}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            Dados da medicação
          </Text>
          <Text style={styles.mandatoryLegend}>
            Campos com <Text style={styles.asterisk}>*</Text> são obrigatórios.
          </Text>
        </View>

        {/* Card · Dados de uma medicação (node-id: 52:4) */}
        <View style={styles.formCard}>
          {/* 1. Nome da medicação * (node-id: 52:25) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              Nome da medicação <Text style={styles.asterisk}>*</Text>
            </Text>
            <Pressable
              onPress={() => setModalMedicamentoAberto((prev) => !prev)}
              style={[
                styles.selectorButton,
                erroNome && styles.inputBorderError,
              ]}
              accessibilityRole="combobox"
              accessibilityLabel={
                nome
                  ? `Nome da medicação selecionado: ${nome}`
                  : 'Nome da medicação obrigatório. Selecione uma medicação da base da ANVISA'
              }
              accessibilityState={{
                expanded: modalMedicamentoAberto,
                disabled: false,
              }}
            >
              <Text
                style={[
                  styles.selectorText,
                  nome ? styles.inputTextFilled : styles.inputTextPlaceholder,
                ]}
                numberOfLines={1}
              >
                {nome || 'Selecione uma medicação'}
              </Text>
              <View style={styles.rightIconBox}>
                <ChevronDownIcon color={colors.action.primaria} />
              </View>
            </Pressable>

            {erroNome ? (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                Erro: Selecione uma medicação
              </Text>
            ) : null}

            {/* Lista expansível de medicamentos da base ANVISA */}
            {modalMedicamentoAberto ? (
              <View
                style={styles.dropdownList}
                accessibilityRole="menu"
                accessibilityLabel="Lista de medicamentos da base ANVISA"
              >
                {MEDICAMENTOS_ANVISA.map((itemMed) => {
                  const selecionado = nome === itemMed;
                  return (
                    <Pressable
                      key={itemMed}
                      onPress={() => handleSelecionarMedicamento(itemMed)}
                      style={[
                        styles.dropdownItem,
                        selecionado && styles.dropdownItemSelected,
                      ]}
                      accessibilityRole="menuitem"
                      accessibilityLabel={itemMed}
                      accessibilityState={{ selected: selecionado }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          selecionado && styles.dropdownItemTextSelected,
                        ]}
                      >
                        {itemMed}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          {/* 2. Dosagem * e Qtd. Comprimidos (node-id: 52:29, 52:33) */}
          <View style={styles.twoColumnsRow}>
            {/* Coluna Esquerda: Dosagem * */}
            <View style={styles.columnHalf}>
              <Text style={styles.fieldLabel}>
                Dosagem <Text style={styles.asterisk}>*</Text>
              </Text>
              <TextInput
                value={dosagem}
                onChangeText={(val) => {
                  setDosagem(val);
                  if (!dosagemTocada) setDosagemTocada(true);
                }}
                onBlur={() => setDosagemTocada(true)}
                placeholder="Ex.: 25 mg"
                placeholderTextColor={colors.complementar.verde19}
                style={[
                  styles.textInput,
                  erroDosagem && styles.inputBorderError,
                ]}
                accessibilityLabel="Dosagem obrigatória, por exemplo 25 mg"
              />
              {erroDosagem ? (
                <Text
                  style={styles.errorText}
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  Erro: Informe a dose (ex.: 25 mg)
                </Text>
              ) : null}
            </View>

            {/* Coluna Direita: Qtd. Comprimidos */}
            <View style={styles.columnHalf}>
              <Text style={styles.fieldLabel}>Qtd. Comprimidos</Text>
              <TextInput
                value={qtdComprimidos}
                onChangeText={setQtdComprimidos}
                placeholder="Ex.: 1"
                placeholderTextColor={colors.complementar.verde19}
                keyboardType="numeric"
                style={styles.textInput}
                accessibilityLabel="Quantidade de comprimidos por dose, padrão 1"
              />
            </View>
          </View>

          {/* 3. Quantos comprimidos você tem? (Opcional - RF07, node-id: 380:14) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              Quantos comprimidos você tem?
            </Text>
            <TextInput
              value={estoqueAtual}
              onChangeText={setEstoqueAtual}
              placeholder="Ex.: 30"
              placeholderTextColor={colors.complementar.verde19}
              keyboardType="numeric"
              style={styles.textInput}
              accessibilityLabel="Quantos comprimidos você tem em estoque? Campo opcional"
            />
          </View>

          {/* 4. Horário * (node-id: 52:37) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              Horário <Text style={styles.asterisk}>*</Text>
            </Text>
            <Pressable
              onPress={() => {
                setHorarioCustomizado(horario);
                setModalHorarioAberto((prev) => !prev);
              }}
              style={[
                styles.selectorButton,
                erroHorario && styles.inputBorderError,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                horario
                  ? `Horário selecionado: ${horario}`
                  : 'Horário obrigatório. Toque para selecionar um horário em horas e minutos'
              }
              accessibilityState={{
                expanded: modalHorarioAberto,
                disabled: false,
              }}
            >
              <Text
                style={[
                  styles.selectorText,
                  horario
                    ? styles.inputTextFilled
                    : styles.inputTextPlaceholder,
                ]}
              >
                {horario || '--:--'}
              </Text>
              <View style={styles.rightIconBox}>
                <RelogioIcon color={colors.action.primaria} />
              </View>
            </Pressable>

            {erroHorario ? (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                Erro: Informe o horário (HH:mm)
              </Text>
            ) : null}

            {/* Seletor de Horário HH:mm expansível */}
            {modalHorarioAberto ? (
              <View
                style={styles.timePickerPanel}
                accessibilityLabel="Seletor de horário em formato horas e minutos"
              >
                <View style={styles.customTimeRow}>
                  <TextInput
                    value={horarioCustomizado}
                    onChangeText={setHorarioCustomizado}
                    placeholder="HH:mm (ex.: 08:00)"
                    placeholderTextColor={colors.complementar.verde19}
                    style={styles.customTimeInput}
                    accessibilityLabel="Digitar horário no formato HH:mm"
                  />
                  <Pressable
                    onPress={handleConfirmarHorarioCustomizado}
                    style={styles.customTimeApplyButton}
                    accessibilityRole="button"
                    accessibilityLabel="Aplicar horário digitado"
                  >
                    <Text style={styles.customTimeApplyText}>OK</Text>
                  </Pressable>
                </View>

                <View style={styles.timeChipsGrid}>
                  {HORARIOS_SUGERIDOS.map((itemHora) => {
                    const selecionado = horario === itemHora;
                    return (
                      <Pressable
                        key={itemHora}
                        onPress={() => handleSelecionarHorario(itemHora)}
                        style={[
                          styles.timeChip,
                          selecionado && styles.timeChipSelected,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Horário ${itemHora}`}
                        accessibilityState={{ selected: selecionado }}
                      >
                        <Text
                          style={[
                            styles.timeChipText,
                            selecionado && styles.timeChipTextSelected,
                          ]}
                        >
                          {itemHora}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>

          {/* 5. Período - Grade 2x2: Manhã, Tarde, Noite, Não selecionado (node-id: 209:2..209:15) */}
          <View style={styles.fieldGroup} accessibilityRole="radiogroup">
            <Text style={styles.fieldLabel}>Período</Text>
            <View style={styles.periodGrid}>
              {GRADE_PERIODOS.map((linha, rowIdx) => (
                <View key={`row-${rowIdx}`} style={styles.periodGridRow}>
                  {linha.map((opcaoPeriodo) => {
                    const selecionado = periodo === opcaoPeriodo;
                    return (
                      <Pressable
                        key={opcaoPeriodo}
                        onPress={() => setPeriodo(opcaoPeriodo)}
                        style={[
                          styles.periodChoiceButton,
                          selecionado
                            ? styles.choiceButtonSelected
                            : styles.choiceButtonUnselected,
                        ]}
                        accessibilityRole="radio"
                        accessibilityLabel={`Período: ${opcaoPeriodo}`}
                        accessibilityState={{
                          selected: selecionado,
                          checked: selecionado,
                        }}
                      >
                        <View style={styles.radioIconWrapper}>
                          {selecionado ? (
                            <RadioSelectedIcon color={colors.action.primaria} />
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

          {/* 6. Tipo de uso * - Uso contínuo | Uso Agudo (node-id: 52:44..52:51) */}
          <View style={styles.fieldGroup} accessibilityRole="radiogroup">
            <Text style={styles.fieldLabel}>
              Tipo de uso <Text style={styles.asterisk}>*</Text>
            </Text>
            <View style={styles.usageTypeRow}>
              {OPCOES_TIPO_USO.map((opcao) => {
                const selecionado = tipoUso === opcao.value;
                return (
                  <Pressable
                    key={opcao.value}
                    onPress={() => setTipoUso(opcao.value)}
                    style={[
                      styles.usageChoiceButton,
                      selecionado
                        ? styles.choiceButtonSelected
                        : styles.choiceButtonUnselected,
                    ]}
                    accessibilityRole="radio"
                    accessibilityLabel={`Tipo de uso: ${opcao.label}`}
                    accessibilityState={{
                      selected: selecionado,
                      checked: selecionado,
                    }}
                  >
                    <View style={styles.radioIconWrapper}>
                      {selecionado ? (
                        <RadioSelectedIcon color={colors.action.primaria} />
                      ) : (
                        <RadioUnselectedIcon
                          strokeColor={colors.border.seletor}
                        />
                      )}
                    </View>
                    <Text style={styles.usageChoiceText} numberOfLines={1}>
                      {opcao.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Botão Salvar medicação (node-id: 52:5) */}
        <Pressable
          onPress={handleSalvar}
          style={styles.saveButton}
          accessibilityRole="button"
          accessibilityLabel="Salvar medicação"
          accessibilityHint="Valida os campos obrigatórios e salva o medicamento na sua rotina"
          accessibilityState={{ disabled: false }}
        >
          <Text style={styles.saveButtonText}>Salvar medicação</Text>
        </Pressable>
      </ScrollView>

      {/* Barra de navegação inferior fiel ao frame 52:2 (node-id: 52:6) */}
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
            <Text
              style={[styles.navLabel, { color: colors.action.destaque }]}
            >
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
    paddingBottom: spacing.xxl,
  },
  headerSection: {
    width: '100%',
    marginBottom: spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minWidth: 88,
    minHeight: accessibility.minTouchTarget,
    gap: spacing.md,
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
    marginBottom: spacing.smPlus,
    gap: 2,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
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
  formCard: {
    width: '100%',
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.panel,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: 15,
    paddingVertical: 19,
    gap: spacing.lg,
  },
  fieldGroup: {
    width: '100%',
  },
  fieldLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.secundario,
    marginBottom: spacing.md,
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
    fontSize: typography.fontSize.xl,
    lineHeight: typography.lineHeight.input,
  },
  inputTextPlaceholder: {
    color: colors.complementar.verde19,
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
    fontSize: typography.fontSize.xl,
    lineHeight: typography.lineHeight.input,
    color: colors.text.principal,
  },
  inputBorderError: {
    borderWidth: borders.width.error,
    borderColor: colors.status.perigo,
  },
  errorText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.tight,
    color: colors.status.perigo,
    marginTop: 4,
  },
  twoColumnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.smPlus,
    width: '100%',
  },
  columnHalf: {
    flex: 1,
  },
  dropdownList: {
    marginTop: spacing.xs,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    backgroundColor: colors.surface.card,
    overflow: 'hidden',
  },
  dropdownItem: {
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.base,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.card,
  },
  dropdownItemSelected: {
    backgroundColor: colors.surface.suave,
  },
  dropdownItemText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.base,
    color: colors.text.principal,
  },
  dropdownItemTextSelected: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    color: colors.action.primaria,
  },
  timePickerPanel: {
    marginTop: spacing.sm,
    padding: spacing.smPlus,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    backgroundColor: colors.surface.fundo,
    gap: spacing.sm,
  },
  customTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  customTimeInput: {
    flex: 1,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.timeBlock,
    borderWidth: borders.width.thin,
    borderColor: colors.border.card,
    paddingHorizontal: spacing.smPlus,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    color: colors.text.principal,
  },
  customTimeApplyButton: {
    minWidth: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.action.primaria,
    borderRadius: borders.radius.timeBlock,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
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
    minWidth: 68,
    minHeight: accessibility.minTouchTarget,
    paddingHorizontal: spacing.smPlus,
    borderRadius: borders.radius.timeBlock,
    borderWidth: borders.width.thin,
    borderColor: colors.border.controle,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeChipSelected: {
    backgroundColor: colors.surface.suave,
    borderColor: colors.action.primaria,
  },
  timeChipText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    color: colors.text.principal,
  },
  timeChipTextSelected: {
    color: colors.action.primaria,
  },
  periodGrid: {
    gap: spacing.md,
    width: '100%',
  },
  periodGridRow: {
    flexDirection: 'row',
    gap: spacing.smPlus,
    width: '100%',
  },
  periodChoiceButton: {
    flex: 1,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.input,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  periodChoiceText: {
    flex: 1,
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.principal,
  },
  usageTypeRow: {
    flexDirection: 'row',
    gap: spacing.smPlus,
    width: '100%',
  },
  usageChoiceButton: {
    flex: 1,
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.input,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  usageChoiceText: {
    flex: 1,
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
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
  saveButton: {
    marginTop: spacing.lg,
    width: '100%',
    height: 56,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.complementar.verde16,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.surface.card,
    textAlign: 'center',
  },
  bottomNav: {
    backgroundColor: colors.complementar.verde16,
    width: '100%',
    ...shadows.bottomNav,
  },
  bottomNavContainer: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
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
