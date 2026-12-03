import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from '../theme/themedComponents';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMedications } from '../context/MedicationsContext';
import { formatarDataCabecalho } from '../data/initialData';
import { Medicamento, RootStackParamList } from '../types/models';
import { AddMedicationMenu } from '../components/AddMedicationMenu';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import {
  CalendarIcon,
  LapisIcon,
  NotifDeleteConfirmIcon,
  TrashIcon,
} from '../components/icons/FigmaIcons';
import {
  accessibility,
  borders,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';

/**
 * Tela Principal da Aba Remédios fiel ao frame "Remédios - Lembrete de Medicamentos" (node-id: 27:309),
 * integrada com:
 * - Banner de confirmação de edição (node-id: 267:76) e exclusão "Intera 2.0 · Medicação excluída" (node-id: 267:52)
 * - Controle de estoque e aviso visual de reposição (RF07)
 * - Edição (EditarMedicamentoScreen) e Exclusão Segura com trava de 3s (ConfirmDeleteModal - RF05)
 * - Botão flutuante "+ Adicionar remédio" com menu expansível (node-id: 325:31)
 */
export const RemediosScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    medicamentos,
    dataAtual,
    excluirMedicamento,
    notificacaoRemedio,
    fecharNotificacaoRemedio,
  } = useMedications();

  const [medicamentoParaExcluir, setMedicamentoParaExcluir] =
    useState<Medicamento | null>(null);

  const dataFormatada = useMemo(
    () => formatarDataCabecalho(dataAtual),
    [dataAtual]
  );
  const ativos = useMemo(
    () => medicamentos.filter((m) => m.ativo),
    [medicamentos]
  );

  const textoContador =
    ativos.length === 1 ? '1 cadastrado' : `${ativos.length} cadastrados`;

  const handleConfirmarExclusao = (id: string) => {
    setMedicamentoParaExcluir(null);
    excluirMedicamento(id);
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Notificação de Edição (267:76) ou Exclusão "Intera 2.0 · Medicação excluída" (267:52) */}
        {notificacaoRemedio?.visivel ? (
          <View
            style={styles.notificationWrapper}
            accessible={true}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            accessibilityLabel={`${notificacaoRemedio.titulo}. ${notificacaoRemedio.mensagem}`}
          >
            <View style={styles.notificationCard}>
              <View style={styles.notificationTopRow}>
                <View
                  style={styles.notificationIconBox}
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                >
                  <NotifDeleteConfirmIcon />
                </View>
                <View style={styles.notificationTextColumn}>
                  <Text
                    style={styles.notificationTitle}
                    accessibilityRole="header"
                  >
                    {notificacaoRemedio.titulo}
                  </Text>
                  <Text style={styles.notificationDescription}>
                    {notificacaoRemedio.mensagem}
                  </Text>
                </View>
              </View>

              <View style={styles.notificationBottomRow}>
                <Pressable
                  onPress={fecharNotificacaoRemedio}
                  style={styles.notificationCloseButton}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar notificação"
                  accessibilityHint="Fecha o aviso e devolve o foco para a lista de remédios"
                  accessibilityState={{ disabled: false }}
                >
                  <Text style={styles.notificationCloseText}>Fechar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {/* Cabeçalho (node-id: 27:311) */}
        <View
          style={styles.headerSection}
          accessible={true}
          accessibilityRole="header"
          accessibilityLabel={`${dataFormatada}. Remédios. Gerencie seus medicamentos cadastrados.`}
        >
          <View style={styles.dateRow}>
            <View style={styles.calendarIconWrapper}>
              <CalendarIcon color={colors.action.primaria} />
            </View>
            <Text style={styles.dateText}>{dataFormatada}</Text>
          </View>

          <View style={styles.presentationBlock}>
            <Text style={styles.pageTitle}>Remédios</Text>
            <Text style={styles.pageSubtitle}>
              Gerencie seus medicamentos cadastrados.
            </Text>
          </View>
        </View>

        {/* Seção: Medicamentos cadastrados (node-id: 27:318) */}
        <View style={styles.listSection}>
          <View style={styles.summaryRow}>
            <Text
              style={styles.summaryTitle}
              accessibilityRole="header"
            >
              Seus remédios
            </Text>
            <Text
              style={styles.summaryCount}
              accessibilityLiveRegion="polite"
              accessibilityLabel={`${textoContador} na sua lista`}
            >
              {textoContador}
            </Text>
          </View>

          <View style={styles.cardsContainer}>
            {ativos.map((item) => {
              const limiarAlerta = item.estoqueMinimoAlerta ?? 5;
              const temEstoque = typeof item.estoqueAtual === 'number';
              const estoqueBaixo =
                temEstoque && (item.estoqueAtual as number) <= limiarAlerta;

              const qtdDoseTexto =
                item.qtdComprimidosPorDose === 1
                  ? '1 comp.'
                  : `${item.qtdComprimidosPorDose} comp.`;

              return (
                <View
                  key={item.id}
                  style={styles.medicationCard}
                  accessible={false}
                >
                  {/* Coluna de Informações (node-id: 27:324) */}
                  <View
                    style={styles.infoColumn}
                    accessible={true}
                    accessibilityRole="text"
                    accessibilityLabel={`${item.nome}, dosagem ${item.dosagem}. ${item.tipoUso}, horário ${item.horario}, período ${item.periodo}.${
                      temEstoque
                        ? ` Estoque atual: ${item.estoqueAtual} comprimidos.${
                            estoqueBaixo
                              ? ' Aviso de reposição: estoque baixo.'
                              : ''
                          }`
                        : ''
                    }`}
                  >
                    <View style={styles.nameAndDoseRow}>
                      <Text style={styles.medicationName}>{item.nome}</Text>
                      <View style={styles.dosageBadge}>
                        <Text style={styles.dosageBadgeText}>
                          {item.dosagem}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.scheduleMetaText}>
                      {item.tipoUso} • {item.horario} ({item.periodo}) •{' '}
                      {qtdDoseTexto}
                    </Text>

                    {temEstoque ? (
                      estoqueBaixo ? (
                        <View
                          style={styles.lowStockBadge}
                          accessibilityRole="alert"
                          accessibilityLiveRegion="polite"
                        >
                          <Text style={styles.lowStockBadgeText}>
                            Aviso de reposição: {item.estoqueAtual}{' '}
                            {item.estoqueAtual === 1
                              ? 'comprimido restante'
                              : 'comprimidos restantes'}
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.stockNormalText}>
                          Estoque: {item.estoqueAtual} comprimidos
                        </Text>
                      )
                    ) : null}
                  </View>

                  {/* Ações: Editar (lápis) e Excluir (lixeira) com alvo de toque >= 48x48dp (node-id: 27:328) */}
                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('EditarMedicamento', {
                          medicamentoId: item.id,
                        })
                      }
                      style={styles.actionTouchTarget}
                      accessibilityRole="button"
                      accessibilityLabel={`Editar medicamento ${item.nome} ${item.dosagem}`}
                      accessibilityHint="Abre a tela para alterar dosagem, estoque, horário ou período"
                      accessibilityState={{ disabled: false }}
                    >
                      <View style={styles.editCircle}>
                        <LapisIcon color={colors.action.primaria} />
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => setMedicamentoParaExcluir(item)}
                      style={styles.actionTouchTarget}
                      accessibilityRole="button"
                      accessibilityLabel={`Excluir medicamento ${item.nome} ${item.dosagem}`}
                      accessibilityHint="Abre a confirmação de exclusão com trava de segurança de 3 segundos"
                      accessibilityState={{ disabled: false }}
                    >
                      <View style={styles.deleteCircle}>
                        <TrashIcon color={colors.status.perigo} />
                      </View>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Menu Pop-up · Adicionar remédio · Remédios (node-id: 325:31) */}
      <AddMedicationMenu
        onSelectManual={() => navigation.navigate('AdicionarMedicamento')}
        onSelectScan={() =>
          navigation.navigate('SaibaMaisEscanear', { origem: 'menu' })
        }
      />

      {/* Modal de Exclusão Segura com trava regressiva (3s -> 2s -> 1s -> Liberado) */}
      <ConfirmDeleteModal
        visible={medicamentoParaExcluir !== null}
        medicamento={medicamentoParaExcluir}
        onCancel={() => setMedicamentoParaExcluir(null)}
        onConfirmDelete={handleConfirmarExclusao}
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
    paddingTop: 56,
    paddingHorizontal: spacing.lg,
    paddingBottom: 112,
    gap: spacing.xxl,
  },
  notificationWrapper: {
    width: '100%',
  },
  notificationCard: {
    width: '100%',
    minHeight: 196,
    backgroundColor: colors.complementar.verde16,
    borderRadius: borders.radius.panel,
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
    paddingBottom: spacing.lg,
    justifyContent: 'space-between',
    ...shadows.notification,
  },
  notificationTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  notificationIconBox: {
    width: 36,
    height: 36,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationTextColumn: {
    flex: 1,
    gap: spacing.sm,
  },
  notificationTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    color: colors.surface.card,
  },
  notificationDescription: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.surface.card,
  },
  notificationBottomRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.lg,
  },
  notificationCloseButton: {
    width: 96,
    height: accessibility.minTouchTarget,
    minWidth: 96,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.timeBlock,
    borderWidth: borders.width.thin,
    borderColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCloseText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.surface.card,
    textAlign: 'center',
  },
  headerSection: {
    width: '100%',
    gap: spacing.md,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    textTransform: 'uppercase',
  },
  presentationBlock: {
    width: '100%',
  },
  pageTitle: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    color: colors.text.principal,
  },
  pageSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    color: colors.text.secundario,
  },
  listSection: {
    width: '100%',
    gap: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    width: '100%',
  },
  summaryTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
  },
  summaryCount: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
    color: colors.complementar.verde23,
  },
  cardsContainer: {
    width: '100%',
    gap: spacing.lg,
  },
  medicationCard: {
    width: '100%',
    minHeight: 88,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
    ...shadows.card,
  },
  infoColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  nameAndDoseRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  medicationName: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.principal,
  },
  dosageBadge: {
    backgroundColor: colors.surface.controle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: borders.radius.pill,
  },
  dosageBadgeText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.badge,
    color: colors.text.secundario,
  },
  scheduleMetaText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.text.secundario,
  },
  stockNormalText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.complementar.verde23,
  },
  lowStockBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface.perigo,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: borders.radius.pill,
    marginTop: 2,
  },
  lowStockBadgeText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.status.perigo,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionTouchTarget: {
    width: accessibility.minTouchTarget,
    height: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editCircle: {
    width: 40,
    height: 40,
    borderRadius: borders.radius.pill,
    backgroundColor: colors.surface.controle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteCircle: {
    width: 40,
    height: 40,
    borderRadius: borders.radius.pill,
    backgroundColor: colors.surface.perigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
