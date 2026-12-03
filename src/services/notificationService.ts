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
const alarmesWeb = new Map<string, ReturnType<typeof setTimeout>>();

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
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility?.PRIVATE ?? 2,
        sound: 'default',
        enableVibrate: true,
      });
    }

    canalConfigurado = true;
  } catch {
    // Fallback silencioso em ambiente sem suporte ou sem permissão nativa
  }
}

export async function solicitarPermissaoNotificacoes(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      const notificacoesWeb = (globalThis as any).Notification;
      if (!notificacoesWeb) return false;
      if (notificacoesWeb.permission === 'granted') return true;
      return (
        (await notificacoesWeb.requestPermission()) === 'granted'
      );
    }

    const Notifications = obterExpoNotifications();
    if (
      !Notifications ||
      typeof Notifications.getPermissionsAsync !== 'function' ||
      typeof Notifications.requestPermissionsAsync !== 'function'
    ) {
      return false;
    }

    const permissaoAtual = await Notifications.getPermissionsAsync();
    if (permissaoAtual.granted) return true;
    const permissaoSolicitada = await Notifications.requestPermissionsAsync();
    return Boolean(permissaoSolicitada.granted);
  } catch (error) {
    console.error('Não foi possível solicitar permissão para notificações:', error);
    return false;
  }
}

function dispararAlarmeWeb(medicamento: Medicamento): void {
  const win = (globalThis as any).window;
  if (!win) return;

  win.dispatchEvent(
    new win.CustomEvent('ihc:medication-alarm', {
      detail: { medicamentoId: medicamento.id },
    })
  );

  const NotificationWeb = win.Notification;
  if (NotificationWeb?.permission !== 'granted') return;

  try {
    const notification = new NotificationWeb('Hora da sua medicação', {
      body: 'Toque para abrir o alarme e conferir os detalhes.',
      tag: `medicamento-${medicamento.id}`,
      requireInteraction: true,
    });
    notification.onclick = () => {
      win.focus();
      win.dispatchEvent(
        new win.CustomEvent('ihc:medication-alarm', {
          detail: { medicamentoId: medicamento.id },
        })
      );
      notification.close();
    };
  } catch (error) {
    console.error('Não foi possível exibir a notificação web:', error);
  }
}

function agendarProximoAlarmeWeb(medicamento: Medicamento): void {
  const correspondencia = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
    medicamento.horario
  );
  if (!correspondencia) return;

  const proximoAlarme = new Date();
  proximoAlarme.setHours(
    Number(correspondencia[1]),
    Number(correspondencia[2]),
    0,
    0
  );
  if (proximoAlarme.getTime() <= Date.now()) {
    proximoAlarme.setDate(proximoAlarme.getDate() + 1);
  }

  const timer = setTimeout(() => {
    alarmesWeb.delete(medicamento.id);
    dispararAlarmeWeb(medicamento);
    agendarProximoAlarmeWeb(medicamento);
  }, proximoAlarme.getTime() - Date.now());
  alarmesWeb.set(medicamento.id, timer);
}

function sincronizarAlarmesWeb(medicamentos: Medicamento[]): void {
  for (const timer of alarmesWeb.values()) {
    clearTimeout(timer);
  }
  alarmesWeb.clear();

  for (const medicamento of medicamentos) {
    if (!medicamento.ativo) continue;
    agendarProximoAlarmeWeb(medicamento);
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
            body: 'Toque para abrir o alarme e conferir os detalhes.',
            data: {
              medicamentoId: medicamento.id,
              tipoNotificacao: 'rotina',
            },
            sound: true,
            priority:
              Platform.OS === 'android'
                ? Notifications.AndroidNotificationPriority?.MAX
                : undefined,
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
  medicamentoId: string,
  incluirSonecas = false
): Promise<void> {
  try {
    if (!medicamentoId) return;
    const atual = agendamentosAtivos.get(medicamentoId);
    const Notifications = obterExpoNotifications();
    if (
      Notifications &&
      typeof Notifications.cancelScheduledNotificationAsync === 'function'
    ) {
      try {
        if (typeof Notifications.getAllScheduledNotificationsAsync === 'function') {
          const notificacoes =
            await Notifications.getAllScheduledNotificationsAsync();
          const ids = notificacoes
            .filter(
              (notificacao: any) =>
                notificacao.content?.data?.medicamentoId === medicamentoId &&
                (incluirSonecas ||
                  notificacao.content?.data?.tipoNotificacao !== 'soneca')
            )
            .map((notificacao: any) => notificacao.identifier);
          await Promise.all(
            ids.map((id: string) =>
              Notifications.cancelScheduledNotificationAsync(id)
            )
          );
        } else if (
          atual &&
          !atual.identificadorNotificacao.startsWith('local-alarm-')
        ) {
          await Notifications.cancelScheduledNotificationAsync(
            atual.identificadorNotificacao
          );
        }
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
    if (Platform.OS === 'web') {
      sincronizarAlarmesWeb(medicamentos);
      return;
    }
    if (!(await solicitarPermissaoNotificacoes())) {
      console.warn('Os alarmes estão desativados: permissão de notificações negada.');
      return;
    }
    await configurarCanalNotificacoes();
    for (const med of medicamentos) {
      if (!med || !med.id) continue;
      if (med.ativo) {
        await agendarLembreteMedicamento(med);
      } else {
        await cancelarLembreteMedicamento(med.id, true);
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
            body: 'Toque para abrir o alarme e conferir os detalhes.',
            data: {
              medicamentoId: medicamento.id,
              tipoNotificacao: 'soneca',
            },
            sound: true,
            priority:
              Platform.OS === 'android'
                ? Notifications.AndroidNotificationPriority?.MAX
                : undefined,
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
