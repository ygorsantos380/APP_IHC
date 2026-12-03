import React from 'react';
import { Pressable, StyleSheet, Text, View } from '../theme/themedComponents';
import { DoseDiariaItem } from '../types/models';
import { obterPeriodoExibicao } from '../context/MedicationsContext';
import { borders, colors, accessibility, shadows, spacing, typography } from '../theme/tokens';
import { CheckIcon } from './icons/FigmaIcons';

interface DoseCardProps {
  item: DoseDiariaItem;
  onToggleDose: (registroId: string) => void;
}

/**
 * Componente de Card de Dose com suporte fiel aos 4 estados visuais do Figma:
 * - 'tomada' (Omeprazol)
 * - 'atrasada' (Losartana potássica)
 * - 'proxima' (Hidroclorotiazida)
 * - 'pendente' (Paracetamol)
 */
export const DoseCard: React.FC<DoseCardProps> = ({ item, onToggleDose }) => {
  const { registro, medicamento, minutosAtraso = 23 } = item;
  const { status } = registro;
  const theme = colors.doseAppearance[status];

  const isTomada = status === 'tomada';
  const isAtrasada = status === 'atrasada';
  const isProxima = status === 'proxima';
  const periodoBadge = obterPeriodoExibicao(
    medicamento.periodo,
    registro.horarioProgramado
  );

  const qtdTexto =
    medicamento.qtdComprimidosPorDose === 1
      ? '1 comprimido'
      : `${medicamento.qtdComprimidosPorDose} comprimidos`;
  const linhaUso = `${medicamento.tipoUso} • ${qtdTexto}`;

  const textoAtraso = `Atrasado em ${minutosAtraso} minutos`;
  const textoStatus = isTomada
    ? `Tomado às ${registro.horarioTomado ?? registro.horarioProgramado}`
    : isAtrasada
    ? textoAtraso
    : isProxima
    ? 'Próxima dose'
    : undefined;

  const estoqueBaixo =
    typeof medicamento.estoqueAtual === 'number' &&
    typeof medicamento.estoqueMinimoAlerta === 'number' &&
    medicamento.estoqueAtual <= medicamento.estoqueMinimoAlerta;

  const descricaoStatusAcessibilidade = isTomada
    ? `Tomado às ${registro.horarioTomado ?? registro.horarioProgramado}`
    : isAtrasada
    ? textoAtraso
    : isProxima
    ? 'Próxima dose programada'
    : 'Pendente';

  const labelCheckbox = isTomada
    ? `Desmarcar dose de ${registro.nomeMedicamentoSnapshot} ${registro.dosagemSnapshot}`
    : `Confirmar dose de ${registro.nomeMedicamentoSnapshot} ${registro.dosagemSnapshot}`;

  const labelCard = `${registro.nomeMedicamentoSnapshot}, ${registro.dosagemSnapshot}. Horário ${registro.horarioProgramado} da ${medicamento.periodo}. ${linhaUso}. Status: ${descricaoStatusAcessibilidade}.${
    medicamento.observacao ? ` Observação: ${medicamento.observacao}.` : ''
  }`;

  return (
    <View style={styles.cardWrapper}>
      <View
        style={[styles.card, { backgroundColor: theme.cardBackground }]}
        accessible={false}
        accessibilityLabel={labelCard}
      >
        {/* Bloco de Horário / Badge Esquerdo */}
        <View
          style={[
            styles.timestampBlock,
            { backgroundColor: theme.timeBackground },
            isAtrasada && styles.timestampBlockAtrasada,
          ]}
          accessible={true}
          accessibilityRole="text"
          accessibilityLabel={
            isAtrasada
              ? `${textoAtraso}, período da ${medicamento.periodo}`
              : `Horário ${registro.horarioProgramado}, período da ${medicamento.periodo}`
          }
        >
          <Text
            style={[
              isAtrasada ? styles.timePrimaryTextAtrasada : styles.timePrimaryText,
              { color: theme.timePrimaryText },
            ]}
          >
            {isAtrasada ? textoAtraso : registro.horarioProgramado}
          </Text>
          <Text style={[styles.timePeriodText, { color: theme.timePeriodText }]}>
            {periodoBadge}
          </Text>
        </View>

        {/* Detalhes do Medicamento */}
        <View style={styles.detailsContainer}>
          <View style={styles.titleRow}>
            <Text
              style={[
                styles.medicationName,
                {
                  color: theme.nameText,
                  opacity: theme.nameOpacity,
                },
                isTomada && styles.medicationNameStrikethrough,
              ]}
            >
              {registro.nomeMedicamentoSnapshot}
            </Text>
            <View style={[styles.dosageBadge, { backgroundColor: theme.dosageBackground }]}>
              <Text
                style={[
                  isTomada ? styles.dosageTextRegular : styles.dosageTextMedium,
                  { color: theme.dosageText },
                ]}
              >
                {registro.dosagemSnapshot}
              </Text>
            </View>
          </View>

          <Text style={styles.usageText}>{linhaUso}</Text>

          {textoStatus ? (
            <Text style={[styles.statusText, { color: theme.statusText }]}>{textoStatus}</Text>
          ) : null}

          {medicamento.observacao ? (
            <Text style={styles.observacaoText}>{medicamento.observacao}</Text>
          ) : null}

          {estoqueBaixo ? (
            <Text
              style={styles.lowStockText}
              accessibilityRole="alert"
              accessibilityLabel={`Estoque baixo: restam ${medicamento.estoqueAtual} comprimidos`}
            >
              Estoque baixo ({medicamento.estoqueAtual} restantes)
            </Text>
          ) : null}
        </View>

        {/* Checkbox com área de toque mínima garantida de 48x48dp (WCAG 2.2 / MobileDU) */}
        <Pressable
          onPress={() => onToggleDose(registro.id)}
          style={styles.checkboxTouchArea}
          hitSlop={4}
          accessibilityRole="checkbox"
          accessibilityLabel={labelCheckbox}
          accessibilityHint={
            isTomada
              ? 'Toque duas vezes para voltar a dose para pendente e restaurar o estoque'
              : 'Toque duas vezes para confirmar que tomou a dose agora e atualizar o estoque'
          }
          accessibilityState={{ checked: isTomada }}
        >
          <View
            style={[
              styles.checkboxBox,
              {
                backgroundColor: theme.checkboxBackground,
                borderColor: theme.checkboxBorder,
              },
            ]}
          >
            {isTomada ? <CheckIcon color={colors.text.inverso} /> : null}
          </View>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: '100%',
    paddingVertical: spacing.md,
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borders.radius.card,
    gap: spacing.lg,
    ...shadows.card,
  },
  timestampBlock: {
    minWidth: 54,
    padding: spacing.xs,
    borderRadius: borders.radius.timeBlock,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timestampBlockAtrasada: {
    width: 78,
  },
  timePrimaryText: {
    fontFamily: typography.fontFamily.extraBold,
    fontWeight: '800',
    fontSize: typography.fontSize.xl,
    lineHeight: typography.lineHeight.xl,
    textAlign: 'center',
  },
  timePrimaryTextAtrasada: {
    fontFamily: typography.fontFamily.extraBold,
    fontWeight: '800',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
    textAlign: 'center',
  },
  timePeriodText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.badge,
    textAlign: 'center',
  },
  detailsContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  medicationName: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
  },
  medicationNameStrikethrough: {
    textDecorationLine: 'line-through',
  },
  dosageBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: borders.radius.pill,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  dosageTextRegular: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.badge,
  },
  dosageTextMedium: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.badge,
  },
  usageText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.text.secundario,
    letterSpacing: typography.letterSpacing.caption,
  },
  statusText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
    letterSpacing: typography.letterSpacing.caption,
  },
  observacaoText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.text.secundario,
    letterSpacing: typography.letterSpacing.caption,
  },
  lowStockText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.alerta.vermelhoPrimario,
    letterSpacing: typography.letterSpacing.caption,
  },
  checkboxTouchArea: {
    width: accessibility.minTouchTarget,
    height: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: borders.radius.checkbox,
    borderWidth: borders.width.checkbox,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
