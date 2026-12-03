import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DoseDiariaItem,
  Medicamento,
  PeriodoDia,
  RegistroHistoricoDose,
  StatusDose,
  TipoUso,
} from '../types/models';
import {
  HISTORICO_DOSES_INICIAL,
  MEDICAMENTOS_INICIAIS,
  obterDataLocalIso,
  obterHorarioAtualFormatado,
} from '../data/initialData';
import {
  agendarLembreteMedicamento,
  cancelarLembreteMedicamento,
  sincronizarTodosLembretesAtivos,
} from '../services/notificationService';

const STORAGE_KEY_MEDICAMENTOS = '@app_ihc:medicamentos_v4';
const STORAGE_KEY_HISTORICO = '@app_ihc:historico_doses_v4';

export type PeriodoFiltro = Extract<PeriodoDia, 'Manhã' | 'Tarde' | 'Noite'>;

/**
 * Registros históricos anteriores do protótipo no Figma (frame 107:2 - "Histórico - Lembrete de Medicamentos")
 * para garantir histórico cronológico completo (RF03, RF05) junto às doses do dia atual ("Hoje").
 */
export const REGISTROS_HISTORICO_DIAS_ANTERIORES: RegistroHistoricoDose[] = [
  // 3 de novembro (Ontem / data anterior do protótipo)
  {
    id: 'hist-2025-11-03-losartana',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '25 mg',
    data: '2025-11-03',
    horarioProgramado: '07:30',
    status: 'tomada',
    horarioTomado: '7:32',
  },
  {
    id: 'hist-2025-11-03-hidroclorotiazida',
    medicamentoId: 'med-hidroclorotiazida',
    nomeMedicamentoSnapshot: 'Hidroclorotiazida',
    dosagemSnapshot: '25 mg',
    data: '2025-11-03',
    horarioProgramado: '08:00',
    status: 'pendente',
  },
  // 2 de novembro
  {
    id: 'hist-2025-11-02-losartana',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '25 mg',
    data: '2025-11-02',
    horarioProgramado: '07:30',
    status: 'tomada',
    horarioTomado: '7:30',
  },
  {
    id: 'hist-2025-11-02-hidroclorotiazida',
    medicamentoId: 'med-hidroclorotiazida',
    nomeMedicamentoSnapshot: 'Hidroclorotiazida',
    dosagemSnapshot: '25 mg',
    data: '2025-11-02',
    horarioProgramado: '08:00',
    status: 'tomada',
    horarioTomado: '8:05',
  },
  // 1 de novembro
  {
    id: 'hist-2025-11-01-losartana',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '50 mg',
    data: '2025-11-01',
    horarioProgramado: '07:30',
    status: 'tomada',
    horarioTomado: '07:30',
  },
  {
    id: 'hist-2025-11-01-hidroclorotiazida',
    medicamentoId: 'med-hidroclorotiazida',
    nomeMedicamentoSnapshot: 'Hidroclorotiazida',
    dosagemSnapshot: '25 mg',
    data: '2025-11-01',
    horarioProgramado: '08:00',
    status: 'tomada',
    horarioTomado: '08:05',
  },
  {
    id: 'hist-2025-11-01-metformina',
    medicamentoId: 'med-metformina',
    nomeMedicamentoSnapshot: 'Metformina',
    dosagemSnapshot: '850 mg',
    data: '2025-11-01',
    horarioProgramado: '12:30',
    status: 'tomada',
    horarioTomado: '12:35',
  },
  // 31 de outubro
  {
    id: 'hist-2025-10-31-omeprazol',
    medicamentoId: 'med-omeprazol',
    nomeMedicamentoSnapshot: 'Omeprazol',
    dosagemSnapshot: '20 mg',
    data: '2025-10-31',
    horarioProgramado: '06:30',
    status: 'tomada',
    horarioTomado: '06:35',
  },
  {
    id: 'hist-2025-10-31-metformina',
    medicamentoId: 'med-metformina',
    nomeMedicamentoSnapshot: 'Metformina',
    dosagemSnapshot: '850 mg',
    data: '2025-10-31',
    horarioProgramado: '12:30',
    status: 'tomada',
    horarioTomado: '12:30',
  },
  {
    id: 'hist-2025-10-31-sinvastatina',
    medicamentoId: 'med-sinvastatina',
    nomeMedicamentoSnapshot: 'Sinvastatina',
    dosagemSnapshot: '20 mg',
    data: '2025-10-31',
    horarioProgramado: '20:00',
    status: 'tomada',
    horarioTomado: '20:10',
  },
  // 30 de outubro
  {
    id: 'hist-2025-10-30-losartana',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '25 mg',
    data: '2025-10-30',
    horarioProgramado: '07:30',
    status: 'tomada',
    horarioTomado: '07:35',
  },
  {
    id: 'hist-2025-10-30-hidroclorotiazida',
    medicamentoId: 'med-hidroclorotiazida',
    nomeMedicamentoSnapshot: 'Hidroclorotiazida',
    dosagemSnapshot: '25 mg',
    data: '2025-10-30',
    horarioProgramado: '08:00',
    status: 'pendente',
  },
  {
    id: 'hist-2025-10-30-metformina',
    medicamentoId: 'med-metformina',
    nomeMedicamentoSnapshot: 'Metformina',
    dosagemSnapshot: '850 mg',
    data: '2025-10-30',
    horarioProgramado: '12:30',
    status: 'tomada',
    horarioTomado: '12:40',
  },
  // 29 de outubro
  {
    id: 'hist-2025-10-29-omeprazol',
    medicamentoId: 'med-omeprazol',
    nomeMedicamentoSnapshot: 'Omeprazol',
    dosagemSnapshot: '20 mg',
    data: '2025-10-29',
    horarioProgramado: '06:30',
    status: 'tomada',
    horarioTomado: '06:40',
  },
  {
    id: 'hist-2025-10-29-losartana',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '25 mg',
    data: '2025-10-29',
    horarioProgramado: '07:30',
    status: 'tomada',
    horarioTomado: '07:30',
  },
  {
    id: 'hist-2025-10-29-sinvastatina',
    medicamentoId: 'med-sinvastatina',
    nomeMedicamentoSnapshot: 'Sinvastatina',
    dosagemSnapshot: '20 mg',
    data: '2025-10-29',
    horarioProgramado: '20:00',
    status: 'tomada',
    horarioTomado: '20:00',
  },
];

const HISTORICO_COMPLETO_INICIAL: RegistroHistoricoDose[] = [
  ...HISTORICO_DOSES_INICIAL,
  ...REGISTROS_HISTORICO_DIAS_ANTERIORES,
];

/**
 * Determina em qual aba de período da Home uma medicação deve ser listada.
 * Caso o usuário tenha deixado o período como "Não selecionado", infere pelo horário (HH:mm).
 */
export function obterPeriodoExibicao(
  periodo: PeriodoDia,
  horario: string
): PeriodoFiltro {
  if (periodo === 'Manhã' || periodo === 'Tarde' || periodo === 'Noite') {
    return periodo;
  }
  const [horaStr] = horario.split(':');
  const hora = Number.parseInt(horaStr, 10);
  if (!Number.isNaN(hora)) {
    if (hora >= 5 && hora < 12) return 'Manhã';
    if (hora >= 12 && hora < 18) return 'Tarde';
    return 'Noite';
  }
  return 'Manhã';
}

function obterMinutosDoDia(horario: string): number | null {
  const correspondencia = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(horario);
  if (!correspondencia) return null;
  return Number(correspondencia[1]) * 60 + Number(correspondencia[2]);
}

function obterStatusDosePorHorario(horario: string, agora: Date): StatusDose {
  const minutosProgramados = obterMinutosDoDia(horario);
  if (minutosProgramados === null) return 'pendente';

  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  const diferenca = minutosProgramados - minutosAgora;
  if (diferenca < 0) return 'atrasada';
  if (diferenca <= 30) return 'proxima';
  return 'pendente';
}

function calcularMinutosAtraso(horario: string, agora: Date): number {
  const minutosProgramados = obterMinutosDoDia(horario);
  if (minutosProgramados === null) return 0;
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  return Math.max(1, minutosAgora - minutosProgramados);
}

export interface NovoMedicamentoInput {
  nome: string;
  dosagem: string;
  qtdComprimidosPorDose: number;
  estoqueAtual?: number;
  estoqueMinimoAlerta?: number;
  horario: string;
  periodo: PeriodoDia;
  tipoUso: TipoUso;
  observacao?: string;
}

export interface NotificacaoFeedback {
  visivel: boolean;
  titulo: string;
  mensagem: string;
}

interface MedicationsContextData {
  medicamentos: Medicamento[];
  historicoDoses: RegistroHistoricoDose[];
  dosesDiarias: DoseDiariaItem[];
  dataAtual: Date;
  carregando: boolean;
  periodoAtivoHome: PeriodoFiltro;
  setPeriodoAtivoHome: (periodo: PeriodoFiltro) => void;
  notificacaoSalvaVisivel: boolean;
  mensagemNotificacaoSalva: string;
  fecharNotificacaoSalva: () => void;
  notificacaoRemedio: NotificacaoFeedback | null;
  fecharNotificacaoRemedio: () => void;
  alternarConfirmacaoDose: (registroId: string) => void;
  confirmarDosePorAlarme: (medicamentoId: string, registroId?: string) => void;
  adicionarMedicamento: (input: NovoMedicamentoInput) => Medicamento;
  adicionarMultiplosMedicamentos: (
    inputs: NovoMedicamentoInput[]
  ) => Medicamento[];
  editarMedicamento: (id: string, input: NovoMedicamentoInput) => void;
  excluirMedicamento: (id: string) => void;
}

const MedicationsContext = createContext<MedicationsContextData | undefined>(
  undefined
);

export const MedicationsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [medicamentos, setMedicamentos] = useState<Medicamento[]>(
    MEDICAMENTOS_INICIAIS
  );
  const [historicoDoses, setHistoricoDoses] = useState<RegistroHistoricoDose[]>(
    HISTORICO_COMPLETO_INICIAL
  );
  const [carregando, setCarregando] = useState<boolean>(true);
  const [dataAtual, setDataAtual] = useState<Date>(() => new Date());
  const [periodoAtivoHome, setPeriodoAtivoHome] =
    useState<PeriodoFiltro>(() =>
      obterPeriodoExibicao('Não selecionado', obterHorarioAtualFormatado())
    );
  const [notificacaoSalvaVisivel, setNotificacaoSalvaVisivel] =
    useState<boolean>(false);
  const [mensagemNotificacaoSalva, setMensagemNotificacaoSalva] =
    useState<string>('Medicação salva com sucesso');
  const [notificacaoRemedio, setNotificacaoRemedio] =
    useState<NotificacaoFeedback | null>(null);

  useEffect(() => {
    let ativo = true;
    async function carregarDadosLocais() {
      try {
        const [medsSalvos, histSalvo] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_MEDICAMENTOS),
          AsyncStorage.getItem(STORAGE_KEY_HISTORICO),
        ]);

        if (!ativo) return;

        if (medsSalvos !== null) {
          const parsedMeds: unknown = JSON.parse(medsSalvos);
          if (Array.isArray(parsedMeds)) {
            setMedicamentos(parsedMeds as Medicamento[]);
          } else {
            console.error('A lista local de medicamentos está inválida.');
          }
        }
        if (histSalvo !== null) {
          const parsedHist: unknown = JSON.parse(histSalvo);
          if (Array.isArray(parsedHist)) {
            setHistoricoDoses(parsedHist as RegistroHistoricoDose[]);
          } else {
            console.error('O histórico local de doses está inválido.');
          }
        }
      } catch (error) {
        console.error('Não foi possível carregar os dados locais:', error);
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDadosLocais();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    const atualizarRelogio = () => setDataAtual(new Date());
    const intervalo = setInterval(atualizarRelogio, 60_000);
    const inscricao = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') {
        atualizarRelogio();
        if (!carregando && Platform.OS !== 'web') {
          sincronizarTodosLembretesAtivos(medicamentos).catch((error) => {
            console.error('Não foi possível sincronizar os lembretes:', error);
          });
        }
      }
    });

    return () => {
      clearInterval(intervalo);
      inscricao.remove();
    };
  }, [carregando, medicamentos]);

  // RF02: Sincroniza os lembretes agendados sempre que a lista de medicamentos ativos é carregada/atualizada
  useEffect(() => {
    if (!carregando) {
      try {
        sincronizarTodosLembretesAtivos(medicamentos).catch(() => {
          // Ignora falha assíncrona de notificação nativa
        });
      } catch {
        // Ignora falha síncrona de notificação nativa
      }
    }
  }, [carregando, medicamentos]);

  const persistirDados = useCallback(
    async (novosMeds: Medicamento[], novoHist: RegistroHistoricoDose[]) => {
      try {
        await Promise.all([
          AsyncStorage.setItem(
            STORAGE_KEY_MEDICAMENTOS,
            JSON.stringify(novosMeds)
          ),
          AsyncStorage.setItem(STORAGE_KEY_HISTORICO, JSON.stringify(novoHist)),
        ]);
      } catch (error) {
        console.error('Não foi possível salvar os dados locais:', error);
      }
    },
    []
  );

  useEffect(() => {
    if (carregando) return;

    const dataHoje = obterDataLocalIso(dataAtual);
    const idsDeHoje = new Set(
      historicoDoses
        .filter((registro) => registro.data === dataHoje)
        .map((registro) => registro.medicamentoId)
    );
    const novosRegistros = medicamentos
      .filter(
        (medicamento) => medicamento.ativo && !idsDeHoje.has(medicamento.id)
      )
      .map<RegistroHistoricoDose>((medicamento) => ({
        id: `dose-${medicamento.id}-${dataHoje}`,
        medicamentoId: medicamento.id,
        nomeMedicamentoSnapshot: medicamento.nome,
        dosagemSnapshot: medicamento.dosagem,
        data: dataHoje,
        horarioProgramado: medicamento.horario,
        status: 'pendente',
      }));

    if (novosRegistros.length === 0) return;
    const novoHistorico = [...novosRegistros, ...historicoDoses];
    setHistoricoDoses(novoHistorico);
    persistirDados(medicamentos, novoHistorico);
  }, [
    carregando,
    dataAtual,
    historicoDoses,
    medicamentos,
    persistirDados,
  ]);

  const fecharNotificacaoSalva = useCallback(() => {
    setNotificacaoSalvaVisivel(false);
  }, []);

  const fecharNotificacaoRemedio = useCallback(() => {
    setNotificacaoRemedio(null);
  }, []);

  /**
   * RF04 & RF07:
   * Ao marcar/desmarcar o checkbox de uma dose:
   * - Atualiza o status para 'tomada' ou restaura o status pendente
   * - Registra o horário exato da tomada (HH:mm) ou limpa ao desmarcar
   * - Atualiza o estoqueAtual do medicamento (decrementa ao tomar, restaura ao desmarcar), se cadastrado.
   */
  const alternarConfirmacaoDose = useCallback(
    (registroId: string) => {
      const registroAlvo = historicoDoses.find((item) => item.id === registroId);
      if (!registroAlvo) return;

      const estavaTomada = registroAlvo.status === 'tomada';
      const statusRestaurado =
        registroAlvo.data === obterDataLocalIso(dataAtual)
          ? obterStatusDosePorHorario(registroAlvo.horarioProgramado, dataAtual)
          : 'pendente';
      const novoStatus: StatusDose = estavaTomada ? statusRestaurado : 'tomada';
      const horarioAgora = obterHorarioAtualFormatado();

      const novoHistorico = historicoDoses.map((registro) => {
        if (registro.id !== registroId) return registro;
        return {
          ...registro,
          status: novoStatus,
          horarioTomado: estavaTomada ? undefined : horarioAgora,
        };
      });

      const agoraIso = new Date().toISOString();
      const novosMedicamentos = medicamentos.map((med) => {
        if (med.id !== registroAlvo.medicamentoId) return med;
        if (typeof med.estoqueAtual !== 'number') return med;

        const delta = med.qtdComprimidosPorDose || 1;
        const novoEstoque = estavaTomada
          ? med.estoqueAtual + delta
          : Math.max(0, med.estoqueAtual - delta);

        return {
          ...med,
          estoqueAtual: novoEstoque,
          atualizadoEm: agoraIso,
        };
      });

      setHistoricoDoses(novoHistorico);
      setMedicamentos(novosMedicamentos);
      persistirDados(novosMedicamentos, novoHistorico);
    },
    [dataAtual, historicoDoses, medicamentos, persistirDados]
  );

  /**
   * RF04 + RF06 + RF07:
   * Confirma uma dose a partir da Tela de Alarme / Voz, registrando o horário atual,
   * atualizando o histórico e descontando a quantidade do estoqueAtual.
   */
  const confirmarDosePorAlarme = useCallback(
    (medicamentoId: string, registroId?: string) => {
      const registroAlvo =
        (registroId
          ? historicoDoses.find((r) => r.id === registroId)
          : undefined) ??
        historicoDoses.find(
          (r) =>
            r.medicamentoId === medicamentoId &&
            r.data === obterDataLocalIso(dataAtual)
        );

      const medAlvo = medicamentos.find((m) => m.id === medicamentoId);
      if (!medAlvo) return;

      const horarioAgora = obterHorarioAtualFormatado();
      const agoraIso = new Date().toISOString();
      const jaEstavaTomada = registroAlvo?.status === 'tomada';

      let novoHistorico: RegistroHistoricoDose[];
      if (registroAlvo) {
        novoHistorico = historicoDoses.map((reg) => {
          if (reg.id !== registroAlvo.id) return reg;
          return {
            ...reg,
            status: 'tomada',
            horarioTomado: reg.horarioTomado ?? horarioAgora,
          };
        });
      } else {
        const novoReg: RegistroHistoricoDose = {
          id: `dose-${medicamentoId}-${obterDataLocalIso(dataAtual)}-${Date.now()}`,
          medicamentoId: medAlvo.id,
          nomeMedicamentoSnapshot: medAlvo.nome,
          dosagemSnapshot: medAlvo.dosagem,
          data: obterDataLocalIso(dataAtual),
          horarioProgramado: medAlvo.horario,
          status: 'tomada',
          horarioTomado: horarioAgora,
        };
        novoHistorico = [novoReg, ...historicoDoses];
      }

      const novosMedicamentos = medicamentos.map((med) => {
        if (med.id !== medicamentoId) return med;
        if (typeof med.estoqueAtual !== 'number' || jaEstavaTomada) return med;
        const delta = med.qtdComprimidosPorDose || 1;
        return {
          ...med,
          estoqueAtual: Math.max(0, med.estoqueAtual - delta),
          atualizadoEm: agoraIso,
        };
      });

      setHistoricoDoses(novoHistorico);
      setMedicamentos(novosMedicamentos);
      persistirDados(novosMedicamentos, novoHistorico);
    },
    [dataAtual, historicoDoses, medicamentos, persistirDados]
  );

  /**
   * RF01 & RF07:
   * Salva nova medicação no armazenamento local, adiciona à rotina diária da Home,
   * seleciona o período correspondente e dispara a notificação acessível de sucesso.
   */
  const adicionarMedicamento = useCallback(
    (input: NovoMedicamentoInput): Medicamento => {
      const agoraIso = new Date().toISOString();
      const idMed = `med-${Date.now()}`;
      const novoMed: Medicamento = {
        id: idMed,
        nome: input.nome.trim(),
        dosagem: input.dosagem.trim(),
        qtdComprimidosPorDose: input.qtdComprimidosPorDose || 1,
        estoqueAtual: input.estoqueAtual,
        estoqueMinimoAlerta:
          typeof input.estoqueAtual === 'number'
            ? input.estoqueMinimoAlerta ?? 5
            : undefined,
        horario: input.horario.trim(),
        periodo: input.periodo,
        tipoUso: input.tipoUso,
        observacao: input.observacao?.trim() || undefined,
        ativo: true,
        criadoEm: agoraIso,
        atualizadoEm: agoraIso,
      };

      const novoRegistro: RegistroHistoricoDose = {
        id: `dose-${idMed}-${obterDataLocalIso(dataAtual)}`,
        medicamentoId: idMed,
        nomeMedicamentoSnapshot: novoMed.nome,
        dosagemSnapshot: novoMed.dosagem,
        data: obterDataLocalIso(dataAtual),
        horarioProgramado: novoMed.horario,
        status: 'pendente',
      };

      const novosMeds = [...medicamentos, novoMed];
      const novoHist = [novoRegistro, ...historicoDoses];

      setMedicamentos(novosMeds);
      setHistoricoDoses(novoHist);
      persistirDados(novosMeds, novoHist);
      try {
        agendarLembreteMedicamento(novoMed).catch(() => {});
      } catch {
        // Ignora falha nativa
      }

      const periodoExibicao = obterPeriodoExibicao(
        novoMed.periodo,
        novoMed.horario
      );
      setPeriodoAtivoHome(periodoExibicao);
      setMensagemNotificacaoSalva('Medicação salva com sucesso');
      setNotificacaoSalvaVisivel(true);

      try {
        AccessibilityInfo.announceForAccessibility(
          'Cadastro concluído. Medicação salva com sucesso.'
        );
      } catch {
        // Ignorar caso leitor de tela não suporte anúncio na plataforma web
      }

      return novoMed;
    },
    [dataAtual, historicoDoses, medicamentos, persistirDados]
  );

  /**
   * RF01, RF02 & RF07:
   * Salva múltiplos medicamentos extraídos do escaneamento de receita em lote no AsyncStorage,
   * agenda lembretes para cada item e exibe o banner "Notificação · Medicação salva com sucesso" (267:4).
   */
  const adicionarMultiplosMedicamentos = useCallback(
    (inputs: NovoMedicamentoInput[]): Medicamento[] => {
      if (!inputs || inputs.length === 0) return [];

      const agoraIso = new Date().toISOString();
      const baseTimestamp = Date.now();

      const novosCriados: Medicamento[] = [];
      const novosRegistros: RegistroHistoricoDose[] = [];

      inputs.forEach((input, idx) => {
        const idMed = `med-${baseTimestamp}-${idx}`;
        const novoMed: Medicamento = {
          id: idMed,
          nome: input.nome.trim(),
          dosagem: input.dosagem.trim(),
          qtdComprimidosPorDose: input.qtdComprimidosPorDose || 1,
          estoqueAtual: input.estoqueAtual,
          estoqueMinimoAlerta:
            typeof input.estoqueAtual === 'number'
              ? input.estoqueMinimoAlerta ?? 5
              : undefined,
          horario: input.horario.trim(),
          periodo: input.periodo,
          tipoUso: input.tipoUso,
          observacao: input.observacao?.trim() || undefined,
          ativo: true,
          criadoEm: agoraIso,
          atualizadoEm: agoraIso,
        };

        const novoReg: RegistroHistoricoDose = {
          id: `dose-${idMed}-${obterDataLocalIso(dataAtual)}`,
          medicamentoId: idMed,
          nomeMedicamentoSnapshot: novoMed.nome,
          dosagemSnapshot: novoMed.dosagem,
          data: obterDataLocalIso(dataAtual),
          horarioProgramado: novoMed.horario,
          status: 'pendente',
        };

        novosCriados.push(novoMed);
        novosRegistros.push(novoReg);
      });

      const novosMeds = [...medicamentos, ...novosCriados];
      const novoHist = [...novosRegistros, ...historicoDoses];

      setMedicamentos(novosMeds);
      setHistoricoDoses(novoHist);
      persistirDados(novosMeds, novoHist);

      novosCriados.forEach((med) => {
        try {
          agendarLembreteMedicamento(med).catch(() => {});
        } catch {
          // Ignora falha nativa
        }
      });

      const primeiro = novosCriados[0];
      if (primeiro) {
        const periodoExibicao = obterPeriodoExibicao(
          primeiro.periodo,
          primeiro.horario
        );
        setPeriodoAtivoHome(periodoExibicao);
      }

      const msgBanner =
        novosCriados.length === 1
          ? 'Medicação salva com sucesso'
          : `${novosCriados.length} novos lembretes foram adicionados à sua rotina.`;

      setMensagemNotificacaoSalva(msgBanner);
      setNotificacaoSalvaVisivel(true);
      setNotificacaoRemedio({
        visivel: true,
        titulo: 'Cadastro concluído',
        mensagem: msgBanner,
      });

      try {
        AccessibilityInfo.announceForAccessibility(
          `Cadastro concluído. ${msgBanner}`
        );
      } catch {
        // Ignorar caso leitor de tela não suporte anúncio na plataforma web
      }

      return novosCriados;
    },
    [dataAtual, historicoDoses, medicamentos, persistirDados]
  );

  /**
   * RF05 & RF07:
   * Atualiza os dados do medicamento selecionado sem apagar ou corromper os registros
   * passados em RegistroHistoricoDose (preservando os snapshots originais intactos)
   * e exibe a confirmação visual "Medicamento editado".
   */
  const editarMedicamento = useCallback(
    (id: string, input: NovoMedicamentoInput) => {
      const agoraIso = new Date().toISOString();
      const novosMeds = medicamentos.map((med) => {
        if (med.id !== id) return med;
        return {
          ...med,
          nome: input.nome.trim(),
          dosagem: input.dosagem.trim(),
          qtdComprimidosPorDose: input.qtdComprimidosPorDose || 1,
          estoqueAtual: input.estoqueAtual,
          estoqueMinimoAlerta:
            typeof input.estoqueAtual === 'number'
              ? input.estoqueMinimoAlerta ?? med.estoqueMinimoAlerta ?? 5
              : med.estoqueMinimoAlerta,
          horario: input.horario.trim(),
          periodo: input.periodo,
          tipoUso: input.tipoUso,
          observacao:
            input.observacao !== undefined
              ? input.observacao.trim() || undefined
              : med.observacao,
          atualizadoEm: agoraIso,
        };
      });

      const medEditado = novosMeds.find((m) => m.id === id);
      const novoHistorico = historicoDoses.map((registro) =>
        registro.medicamentoId === id &&
        registro.data === obterDataLocalIso(dataAtual) &&
        medEditado
          ? { ...registro, horarioProgramado: medEditado.horario }
          : registro
      );

      setMedicamentos(novosMeds);
      setHistoricoDoses(novoHistorico);
      persistirDados(novosMeds, novoHistorico);
      if (medEditado) {
        try {
          agendarLembreteMedicamento(medEditado).catch(() => {});
        } catch {
          // Ignora falha nativa
        }
      }

      const titulo = 'Medicamento editado';
      const mensagem = 'Este medicamento foi editado com sucesso.';
      setNotificacaoRemedio({
        visivel: true,
        titulo,
        mensagem,
      });

      try {
        AccessibilityInfo.announceForAccessibility(`${titulo}. ${mensagem}`);
      } catch {
        // Ignorar caso leitor de tela não suporte anúncio na plataforma web
      }
    },
    [dataAtual, historicoDoses, medicamentos, persistirDados]
  );

  /**
   * RF05:
   * Realiza o soft-delete do medicamento (ativo: false), preservando o histórico de doses
   * intacto e exibindo o banner acessível "Intera 2.0 · Medicação excluída".
   */
  const excluirMedicamento = useCallback(
    (id: string) => {
      const medAlvo = medicamentos.find((med) => med.id === id);
      if (!medAlvo) return;

      const agoraIso = new Date().toISOString();
      const novosMeds = medicamentos.map((med) => {
        if (med.id !== id) return med;
        return {
          ...med,
          ativo: false,
          atualizadoEm: agoraIso,
        };
      });

      setMedicamentos(novosMeds);
      persistirDados(novosMeds, historicoDoses);
      const medEditado = novosMeds.find((m) => m.id === id);
      if (medEditado) {
        try {
          agendarLembreteMedicamento(medEditado).catch(() => {});
        } catch {
          // Ignora falha nativa
        }
      }

      const titulo = 'Medicamento excluído';
      const mensagem = `${medAlvo.nome} ${medAlvo.dosagem} foi removido da sua lista.`;
      try {
        cancelarLembreteMedicamento(id, true).catch(() => {});
      } catch {
        // Ignora falha nativa
      }
      setNotificacaoRemedio({
        visivel: true,
        titulo,
        mensagem,
      });

      try {
        AccessibilityInfo.announceForAccessibility(`${titulo}. ${mensagem}`);
      } catch {
        // Ignorar caso leitor de tela não suporte anúncio na plataforma web
      }
    },
    [historicoDoses, medicamentos, persistirDados]
  );

  const dosesDiarias = useMemo<DoseDiariaItem[]>(() => {
    const mapaMeds = new Map<string, Medicamento>();
    for (const med of medicamentos) {
      if (med.ativo) {
        mapaMeds.set(med.id, med);
      }
    }

    const itens: DoseDiariaItem[] = [];
    for (const registro of historicoDoses) {
      if (registro.data !== obterDataLocalIso(dataAtual)) continue;
      const medicamento = mapaMeds.get(registro.medicamentoId);
      if (!medicamento) continue;
      const registroAtual = {
        ...registro,
        horarioProgramado: medicamento.horario,
        status:
          registro.status === 'tomada'
            ? 'tomada'
            : obterStatusDosePorHorario(medicamento.horario, dataAtual),
      };
      itens.push({
        registro: registroAtual,
        medicamento,
        minutosAtraso:
          registroAtual.status === 'atrasada'
            ? calcularMinutosAtraso(medicamento.horario, dataAtual)
            : undefined,
      });
    }

    return itens;
  }, [dataAtual, historicoDoses, medicamentos]);

  const value = useMemo(
    () => ({
      medicamentos,
      historicoDoses,
      dosesDiarias,
      dataAtual,
      carregando,
      periodoAtivoHome,
      setPeriodoAtivoHome,
      notificacaoSalvaVisivel,
      mensagemNotificacaoSalva,
      fecharNotificacaoSalva,
      notificacaoRemedio,
      fecharNotificacaoRemedio,
      alternarConfirmacaoDose,
      confirmarDosePorAlarme,
      adicionarMedicamento,
      adicionarMultiplosMedicamentos,
      editarMedicamento,
      excluirMedicamento,
    }),
    [
      medicamentos,
      historicoDoses,
      dosesDiarias,
      dataAtual,
      carregando,
      periodoAtivoHome,
      notificacaoSalvaVisivel,
      mensagemNotificacaoSalva,
      fecharNotificacaoSalva,
      notificacaoRemedio,
      fecharNotificacaoRemedio,
      alternarConfirmacaoDose,
      confirmarDosePorAlarme,
      adicionarMedicamento,
      adicionarMultiplosMedicamentos,
      editarMedicamento,
      excluirMedicamento,
    ]
  );

  return (
    <MedicationsContext.Provider value={value}>
      {children}
    </MedicationsContext.Provider>
  );
};

export function useMedications(): MedicationsContextData {
  const context = useContext(MedicationsContext);
  if (!context) {
    throw new Error(
      'useMedications deve ser utilizado dentro de um MedicationsProvider'
    );
  }
  return context;
}
