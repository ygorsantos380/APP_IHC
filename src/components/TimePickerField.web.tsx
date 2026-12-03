import React from 'react';
import {
  borders,
  colors,
  spacing,
  typography,
} from '../theme/tokens';

interface TimePickerFieldProps {
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
  hasError?: boolean;
}

export const TimePickerField: React.FC<TimePickerFieldProps> = ({
  value,
  onChange,
  accessibilityLabel,
  hasError = false,
}) =>
  React.createElement('input', {
    type: 'time',
    value,
    step: 60,
    'aria-label': accessibilityLabel,
    'aria-invalid': hasError,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      onChange(event.currentTarget.value),
    style: {
      width: '100%',
      height: 56,
      boxSizing: 'border-box',
      paddingLeft: spacing.md,
      paddingRight: spacing.md,
      borderRadius: borders.radius.input,
      borderWidth: borders.width.thin,
      borderStyle: 'solid',
      color: colors.text.principal,
      backgroundColor: colors.surface.card,
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.base,
      borderColor: hasError ? colors.status.perigo : colors.border.seletor,
    },
  });
