import React from 'react';
import { Pressable, StyleSheet, Text, View } from '../theme/themedComponents';
import {
  accessibility,
  borders,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';
import { NotifCheckIcon, NotifCircleIcon } from './icons/FigmaIcons';

interface SavedMedicationNotificationProps {
  visible: boolean;
  message?: string;
  onDismiss: () => void;
}

/**
 * Componente de feedback visual fiel ao frame "Notificação · Única Medicação salva" (node-id: 267:4).
 * Contém anúncio acessível (alert / liveRegion) e botão "Fechar" com alvo de toque 96x48dp.
 */
export const SavedMedicationNotification: React.FC<SavedMedicationNotificationProps> = ({
  visible,
  message = 'Medicação salva com sucesso',
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <View
      style={styles.wrapper}
      accessible={true}
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      accessibilityLabel={`Cadastro concluído. ${message}`}
    >
      <View style={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.iconContainer}>
            <NotifCircleIcon fill={colors.complementar.verde17} />
            <View style={styles.checkOverlay}>
              <NotifCheckIcon color={colors.complementar.verde16} />
            </View>
          </View>

          <View style={styles.textColumn}>
            <Text style={styles.title}>Cadastro concluído</Text>
            <Text style={styles.description}>{message}</Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <Pressable
            onPress={onDismiss}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Fechar notificação de cadastro concluído"
            accessibilityHint="Fecha o aviso de medicação salva com sucesso"
            accessibilityState={{ disabled: false }}
          >
            <Text style={styles.closeButtonText}>Fechar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingTop: spacing.lg,
  },
  container: {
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  iconContainer: {
    width: 36,
    height: 36,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOverlay: {
    position: 'absolute',
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
    gap: spacing.sm,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.subtitle,
    color: colors.surface.card,
  },
  description: {
    fontFamily: typography.fontFamily.regular,
    fontWeight: '400',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.surface.card,
  },
  bottomRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.lg,
  },
  closeButton: {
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
  closeButtonText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
    color: colors.surface.card,
    textAlign: 'center',
  },
});
