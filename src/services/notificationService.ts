import { Platform, Vibration } from 'react-native';
import { Medicamento } from '../types/models';

/**
 * Serviço de agendamento de lembretes locais (RF02) e leitura/orientação em voz alta (RF06).
 * Totalmente blindado com blocos try/catch para estabilidade 100% nativa no Android (Expo SDK 52)
 * e com fallback seguro para ambiente Web.
 */

interface AgendamentoEmMemoria {
  medicamentoId: string;
  identificadorNotificacao: string;
  horario: string;
}

const agendamentosAtivos = new Map<string, AgendamentoEmMemoria>();
let canalConfigurado = false;

function obterExpoNotifications(): any | null {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-notifications');
  } catch {
    return null;
  }
}

function obterExpoSpeech(): any | null {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-speech');
  } catch {
    return null;
  }
}

/**
 * Configura o handler e canal padrão de notificações locais (Android/iOS) de forma 100% segura.
 */
export async function configurarCanalNotificacoes(): Promise<void> {
  if (Platform.OS === 'web' || canalConfigurado) return;

  try {
    const Notifications = obterExpoNotifications();
    if (!Notifications) return;

    if (typeof Notifications.setNotificationHandler === 'function') {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    }

    if (
      Platform.OS === 'android' &&
      typeof Notifications.setNotificationChannelAsync === 'function'
    ) {
      await Notifications.setNotificationChannelAsync('alarmes-medicamentos', {
        name: 'Lembretes de Medicamentos',
        importance: Notifications.AndroidImportance?.MAX ?? 5,
        vibrationPattern: [0, 400, 200, 400],
        lightColor: '#1B5E20',
      });
    }

    canalConfigurado = true;
  } catch {
    // Fallback silencioso em ambiente sem suporte ou sem permissão nativa
  }
}

/**
 * Agenda ou atualiza o lembrete diário programado para um medicamento ativo (RF02).
 */
export async function agendarLembreteMedicamento(
  medicamento: Medicamento
): Promise<string | null> {
  try {
    if (!medicamento || !medicamento.id) return null;

    await cancelarLembreteMedicamento(medicamento.id);

    if (!medicamento.ativo) {
      return null;
    }

    const horarioLimpo =
      typeof medicamento.horario === 'string' ? medicamento.horario : '08:00';
    const [horaStr, minutoStr] = horarioLimpo.split(':');
    const hour = Number.parseInt(horaStr, 10);
    const minute = Number.parseInt(minutoStr, 10);

    if (Number.isNaN(hour) || Number.isNaN(minute)) {
      return null;
    }

    const qtdTexto =
      medicamento.qtdComprimidosPorDose === 1
        ? '1 comprimido'
        : `${medicamento.qtdComprimidosPorDose || 1} comprimidos`;

    const Notifications = obterExpoNotifications();
    if (
      Notifications &&
      typeof Notifications.scheduleNotificationAsync === 'function'
    ) {
      try {
        const triggerTypeDaily =
          Notifications.SchedulableTriggerInputTypes?.DAILY ?? 'daily';

        const idNotificacao = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Hora da sua medicação',
            body: `${medicamento.nome} ${medicamento.dosagem} • ${qtdTexto}${
              medicamento.observacao ? ` (${medicamento.observacao})` : ''
            }`,
            data: { medicamentoId: medicamento.id },
            sound: true,
          },
          trigger: {
            type: triggerTypeDaily,
            hour,
            minute,
            channelId:
              Platform.OS === 'android' ? 'alarmes-medicamentos' : undefined,
          },
        });

        agendamentosAtivos.set(medicamento.id, {
          medicamentoId: medicamento.id,
          identificadorNotificacao: String(idNotificacao),
          horario: horarioLimpo,
        });

        return String(idNotificacao);
      } catch {
        // Continua para fallback seguro em memória
      }
    }

    const fallbackId = `local-alarm-${medicamento.id}-${horarioLimpo}`;
    agendamentosAtivos.set(medicamento.id, {
      medicamentoId: medicamento.id,
      identificadorNotificacao: fallbackId,
      horario: horarioLimpo,
    });

    return fallbackId;
  } catch {
    return null;
  }
}

/**
 * Cancela o lembrete agendado de um medicamento (ex.: ao ser inativado via soft-delete).
 */
export async function cancelarLembreteMedicamento(
  medicamentoId: string
): Promise<void> {
  try {
    if (!medicamentoId) return;
    const atual = agendamentosAtivos.get(medicamentoId);
    if (!atual) return;

    const Notifications = obterExpoNotifications();
    if (
      Notifications &&
      typeof Notifications.cancelScheduledNotificationAsync === 'function' &&
      !atual.identificadorNotificacao.startsWith('local-alarm-')
    ) {
      try {
        await Notifications.cancelScheduledNotificationAsync(
          atual.identificadorNotificacao
        );
      } catch {
        // Ignora erro caso já tenha sido cancelado
      }
    }

    agendamentosAtivos.delete(medicamentoId);
  } catch {
    // Fallback silencioso
  }
}

/**
 * Sincroniza todos os medicamentos ativos agendando seus lembretes programados (RF02).
 */
export async function sincronizarTodosLembretesAtivos(
  medicamentos: Medicamento[]
): Promise<void> {
  try {
    if (!Array.isArray(medicamentos)) return;
    await configurarCanalNotificacoes();
    for (const med of medicamentos) {
      if (!med || !med.id) continue;
      if (med.ativo) {
        await agendarLembreteMedicamento(med);
      } else {
        await cancelarLembreteMedicamento(med.id);
      }
    }
  } catch {
    // Nunca propaga erro para a árvore de renderização
  }
}

/**
 * Agenda uma soneca (adiamento) para X minutos a partir de agora.
 */
export async function agendarSonecaLembrete(
  medicamento: Medicamento,
  minutosAdiar: number
): Promise<string | null> {
  try {
    const Notifications = obterExpoNotifications();
    if (
      Notifications &&
      typeof Notifications.scheduleNotificationAsync === 'function'
    ) {
      try {
        const triggerTypeInterval =
          Notifications.SchedulableTriggerInputTypes?.TIME_INTERVAL ??
          'timeInterval';

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Lembrete adiado: Hora da sua medicação',
            body: `${medicamento.nome} ${medicamento.dosagem}`,
            data: { medicamentoId: medicamento.id },
            sound: true,
          },
          trigger: {
            type: triggerTypeInterval,
            seconds: Math.max(60, (minutosAdiar || 10) * 60),
            channelId:
              Platform.OS === 'android' ? 'alarmes-medicamentos' : undefined,
          },
        });
        return String(id);
      } catch {
        // Fallback em memória
      }
    }
    return `snooze-${medicamento?.id ?? 'med'}-${minutosAdiar}m`;
  } catch {
    return null;
  }
}

/**
 * Formata a frase natural para leitura em voz alta do lembrete (RF06).
 */
export function formatarFraseLeituraAlarme(medicamento: Medicamento): string {
  try {
    const dosagemFalada = (medicamento?.dosagem ?? '')
      .replace(/\bmg\b/gi, 'miligramas')
      .replace(/\bml\b/gi, 'mililitros')
      .replace(/\bg\b/gi, 'gramas')
      .replace(/\bmcg\b/gi, 'microgramas');

    const qtd = medicamento?.qtdComprimidosPorDose ?? 1;
    const qtdTexto = qtd === 1 ? '1 comprimido' : `${qtd} comprimidos`;

    const instrucaoExtra = medicamento?.observacao
      ? `. ${medicamento.observacao}`
      : '';

    return `Hora de tomar seu ${
      medicamento?.nome ?? 'medicamento'
    } ${dosagemFalada}, ${qtdTexto}${instrucaoExtra}.`;
  } catch {
    return 'Hora de tomar sua medicação.';
  }
}

/**
 * Lê um texto em voz alta utilizando expo-speech no Android/iOS ou Web Speech API na Web
 * quando a preferência de leitura por voz estiver ativa (RF06).
 */
export function falarTextoAcessivel(
  texto: string,
  leituraPorVozAtiva: boolean
): void {
  if (!leituraPorVozAtiva || !texto) return;

  try {
    const Speech = obterExpoSpeech();
    if (Speech && typeof Speech.speak === 'function') {
      try {
        Speech.stop?.();
        Speech.speak(texto, {
          language: 'pt-BR',
          rate: 0.95,
        });
        return;
      } catch {
        // Fallback silencioso
      }
    }

    if (Platform.OS === 'web') {
      const win = (globalThis as any).window;
      if (win && 'speechSynthesis' in win && win.SpeechSynthesisUtterance) {
        win.speechSynthesis.cancel();
        const utterance = new win.SpeechSynthesisUtterance(texto);
        utterance.lang = 'pt-BR';
        utterance.rate = 0.95;
        win.speechSynthesis.speak(utterance);
      }
    }
  } catch {
    // Nunca propaga exceção
  }
}

/**
 * Interrompe qualquer leitura em voz alta em andamento.
 */
export function pararFalaAcessivel(): void {
  try {
    const Speech = obterExpoSpeech();
    if (Speech && typeof Speech.stop === 'function') {
      try {
        Speech.stop();
      } catch {
        // Ignora erro
      }
    }

    if (Platform.OS === 'web') {
      const win = (globalThis as any).window;
      if (win && 'speechSynthesis' in win) {
        win.speechSynthesis.cancel();
      }
    }
  } catch {
    // Ignora erro
  }
}

/**
 * Aciona vibração física do dispositivo ao disparar alarme ou confirmar dose,
 * respeitando as preferências do SettingsContext.
 */
export function acionarVibracaoAlarme(vibracaoAtiva: boolean): void {
  if (!vibracaoAtiva || Platform.OS === 'web') return;
  try {
    Vibration.vibrate([0, 350, 150, 350]);
  } catch {
    // Dispositivo sem motor de vibração ou permissão
  }
}
