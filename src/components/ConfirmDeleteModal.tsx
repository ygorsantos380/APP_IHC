import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from '../theme/themedComponents';
import { Medicamento } from '../types/models';
import {
  accessibility,
  borders,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';
import { ModalTrashBgIcon, ModalTrashIcon } from './icons/FigmaIcons';

interface ConfirmDeleteModalProps {
  visible: boolean;
  medicamento: Medicamento | null;
  onCancel: () => void;
  onConfirmDelete: (medicamentoId: string) => void;
}

/**
 * Modal de Exclusão Segura com trava de contagem regressiva de 3 segundos:
 * 3s (frame 138:2) -> 2s (frame 234:2) -> 1s (frame 234:107) -> Liberado (frame 234:212).
 */
export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  visible,
  medicamento,
  onCancel,
  onConfirmDelete,
}) => {
  const [segundosRestantes, setSegundosRestantes] = useState<number>(3);

  useEffect(() => {
    if (!visible || !medicamento) {
      setSegundosRestantes(3);
      return;
    }

    setSegundosRestantes(3);

    const interval = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          try {
            AccessibilityInfo.announceForAccessibility(
              'Você já pode confirmar a exclusão.'
            );
          } catch {
            // Ignorar erro em plataforma sem leitor ativo
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [visible, medicamento]);

  if (!visible || !medicamento) return null;

  const bloqueado = segundosRestantes > 0;
  const rotuloMedicamento = `${medicamento.nome} ${medicamento.dosagem}`;

  const textoInstrucao = bloqueado
    ? segundosRestantes === 1
      ? 'Aguarde 1 segundo para excluir.'
      : `Aguarde ${segundosRestantes} segundos para excluir.`
    : 'Você já pode confirmar a exclusão.';

  const textoBotaoExcluir = bloqueado
    ? `Excluir (${segundosRestantes}s)`
    : 'Excluir';

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View
        style={styles.overlay}
        accessibilityViewIsModal={true}
        accessibilityRole="alert"
        accessibilityLabel={`Excluir medicamento? ${rotuloMedicamento}. Tem certeza que deseja excluir este medicamento da sua lista? ${textoInstrucao}`}
      >
        <View style={styles.dialogCard}>
          {/* Ícone circular de lixeira (56x56 bg + 32x32 lixeira) */}
          <View
            style={styles.iconWrapper}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <ModalTrashBgIcon fill={colors.surface.perigo} />
            <View style={styles.trashIconOverlay}>
              <ModalTrashIcon color={colors.status.perigo} />
            </View>
          </View>

          {/* Título */}
          <Text style={styles.title} accessibilityRole="header">
            Excluir medicamento?
          </Text>

          {/* Nome e dosagem do medicamento selecionado */}
          <Text style={styles.medicationName}>{rotuloMedicamento}</Text>

          {/* Pergunta de confirmação */}
          <Text style={styles.questionText}>
            Tem certeza que deseja excluir este medicamento da sua lista?
          </Text>

          {/* Contador / Status em região viva */}
          <Text
            style={styles.countdownText}
            accessibilityLiveRegion="polite"
            accessibilityRole="text"
            accessibilityLabel={textoInstrucao}
          >
            {textoInstrucao}
          </Text>

          {/* Botões Cancelar e Excluir */}
          <View style={styles.buttonsRow}>
            <Pressable
              onPress={onCancel}
              style={styles.cancelButton}
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
              accessibilityHint="Fecha a confirmação sem excluir o medicamento"
              accessibilityState={{ disabled: false }}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>

            <Pressable
              disabled={bloqueado}
              onPress={() => {
                if (!bloqueado) {
                  onConfirmDelete(medicamento.id);
                }
              }}
              style={[
                styles.deleteButton,
                bloqueado
                  ? styles.deleteButtonDisabled
                  : styles.deleteButtonEnabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                bloqueado
                  ? `${textoBotaoExcluir}, botão bloqueado. ${textoInstrucao}`
                  : `Excluir ${rotuloMedicamento}`
              }
              accessibilityHint={
                bloqueado
                  ? 'Aguarde o término da contagem de segurança de 3 segundos'
                  : 'Remove o medicamento da sua lista ativa mantendo o histórico'
              }
              accessibilityState={{
                disabled: bloqueado,
                busy: bloqueado,
              }}
            >
              <Text
                style={[
                  styles.deleteButtonText,
                  bloqueado
                    ? styles.deleteButtonTextDisabled
                    : styles.deleteButtonTextEnabled,
                ]}
              >
                {textoBotaoExcluir}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.complementar.verde25,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 364,
    minHeight: 388,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.modal,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.modal,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashIconOverlay: {
    position: 'absolute',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.xxl,
    lineHeight: typography.lineHeight.xxl,
    color: colors.text.principal,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  medicationName: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.lg,
    color: colors.text.secundario,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  questionText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    color: colors.text.secundario,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  countdownText: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secundario,
    textAlign: 'center',
    marginTop: spacing.smPlus,
    marginBottom: spacing.md,
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.smPlus,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    backgroundColor: colors.surface.card,
    borderRadius: borders.radius.card,
    borderWidth: borders.width.error,
    borderColor: colors.complementar.verde16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    color: colors.complementar.verde16,
    textAlign: 'center',
  },
  deleteButton: {
    flex: 1,
    height: 56,
    minWidth: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonDisabled: {
    backgroundColor: colors.surface.desativada,
  },
  deleteButtonEnabled: {
    backgroundColor: colors.status.perigo,
  },
  deleteButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    textAlign: 'center',
  },
  deleteButtonTextDisabled: {
    color: colors.text.desativado,
  },
  deleteButtonTextEnabled: {
    color: colors.surface.card,
  },
});
