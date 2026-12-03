import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from '../theme/themedComponents';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import {
  borders,
  colors,
  spacing,
  typography,
} from '../theme/tokens';
import { RelogioIcon } from './icons/FigmaIcons';

interface TimePickerFieldProps {
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
  hasError?: boolean;
}

function converterHorarioParaData(horario: string): Date {
  const data = new Date();
  const correspondencia = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(horario);
  if (correspondencia) {
    data.setHours(
      Number(correspondencia[1]),
      Number(correspondencia[2]),
      0,
      0
    );
  } else {
    data.setSeconds(0, 0);
  }
  return data;
}

function converterDataParaHorario(data: Date): string {
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

export const TimePickerField: React.FC<TimePickerFieldProps> = ({
  value,
  onChange,
  accessibilityLabel,
  hasError = false,
}) => {
  const [modalAberto, setModalAberto] = useState(false);
  const [horarioRascunho, setHorarioRascunho] = useState<Date>(() =>
    converterHorarioParaData(value)
  );

  const abrirSeletor = () => {
    const dataInicial = converterHorarioParaData(value);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: dataInicial,
        mode: 'time',
        display: 'clock',
        is24Hour: true,
        onChange: (evento, dataSelecionada) => {
          if (evento.type === 'set' && dataSelecionada) {
            onChange(converterDataParaHorario(dataSelecionada));
          }
        },
      });
      return;
    }

    setHorarioRascunho(dataInicial);
    setModalAberto(true);
  };

  return (
    <>
      <Pressable
        onPress={abrirSeletor}
        style={[
          styles.campo,
          hasError && styles.campoComErro,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Text
          style={[
            styles.textoHorario,
            !value && styles.textoPlaceholder,
          ]}
        >
          {value || '--:--'}
        </Text>
        <RelogioIcon color={colors.action.primaria} />
      </Pressable>

      {Platform.OS === 'ios' ? (
        <Modal
          visible={modalAberto}
          transparent
          animationType="fade"
          onRequestClose={() => setModalAberto(false)}
        >
          <View style={styles.fundoModal}>
            <View style={styles.cartaoModal}>
              <Text style={styles.tituloModal}>Selecionar horário</Text>
              <DateTimePicker
                value={horarioRascunho}
                mode="time"
                display="spinner"
                locale="pt-BR"
                onChange={(_, dataSelecionada) => {
                  if (dataSelecionada) setHorarioRascunho(dataSelecionada);
                }}
              />
              <View style={styles.acoesModal}>
                <Pressable
                  onPress={() => setModalAberto(false)}
                  style={styles.botaoModal}
                  accessibilityRole="button"
                >
                  <Text style={styles.textoBotaoSecundario}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    onChange(converterDataParaHorario(horarioRascunho));
                    setModalAberto(false);
                  }}
                  style={[styles.botaoModal, styles.botaoConfirmar]}
                  accessibilityRole="button"
                >
                  <Text style={styles.textoBotaoConfirmar}>Confirmar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({
  campo: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: borders.radius.input,
    borderWidth: borders.width.thin,
    borderColor: colors.border.seletor,
    backgroundColor: colors.surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  campoComErro: {
    borderColor: colors.status.perigo,
  },
  textoHorario: {
    color: colors.text.principal,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.base,
  },
  textoPlaceholder: {
    color: colors.complementar.verde19,
  },
  fundoModal: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  cartaoModal: {
    alignItems: 'center',
    borderRadius: borders.radius.card,
    padding: spacing.lg,
    backgroundColor: colors.surface.card,
  },
  tituloModal: {
    marginBottom: spacing.sm,
    color: colors.text.principal,
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
  },
  acoesModal: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  botaoModal: {
    minHeight: 48,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borders.radius.input,
    paddingHorizontal: spacing.md,
  },
  botaoConfirmar: {
    backgroundColor: colors.action.primaria,
  },
  textoBotaoSecundario: {
    color: colors.action.primaria,
    fontFamily: typography.fontFamily.semiBold,
  },
  textoBotaoConfirmar: {
    color: colors.surface.card,
    fontFamily: typography.fontFamily.semiBold,
  },
});
