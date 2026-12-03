import { Medicamento, RegistroHistoricoDose } from '../types/models';

export const DATA_REFERENCIA_PROTOTIPO = '2025-10-24';

export function obterDataLocalIso(data: Date = new Date()): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

const DIAS_SEMANA = [
  'DOMINGO',
  'SEGUNDA-FEIRA',
  'TERÇA-FEIRA',
  'QUARTA-FEIRA',
  'QUINTA-FEIRA',
  'SEXTA-FEIRA',
  'SÁBADO',
];

const MESES = [
  'JANEIRO',
  'FEVEREIRO',
  'MARÇO',
  'ABRIL',
  'MAIO',
  'JUNHO',
  'JULHO',
  'AGOSTO',
  'SETEMBRO',
  'OUTUBRO',
  'NOVEMBRO',
  'DEZEMBRO',
];

/**
 * Formata uma data no padrão do cabeçalho do Figma: "SEXTA-FEIRA • 24 DE OUTUBRO"
 */
export function formatarDataCabecalho(data: Date = new Date()): string {
  const diaSemana = DIAS_SEMANA[data.getDay()];
  const diaMes = data.getDate();
  const mes = MESES[data.getMonth()];
  return `${diaSemana} • ${diaMes} DE ${mes}`;
}

/**
 * Formata o horário atual em HH:mm para registro de confirmação de dose (RF04).
 */
export function obterHorarioAtualFormatado(data: Date = new Date()): string {
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

export const MEDICAMENTOS_INICIAIS: Medicamento[] = [
  {
    id: 'med-omeprazol',
    nome: 'Omeprazol',
    dosagem: '20 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 28,
    estoqueMinimoAlerta: 5,
    horario: '06:30',
    periodo: 'Manhã',
    tipoUso: 'Uso contínuo',
    observacao: 'Em jejum',
    ativo: true,
    criadoEm: '2025-10-01T06:00:00.000Z',
    atualizadoEm: '2025-10-24T06:35:00.000Z',
  },
  {
    id: 'med-losartana',
    nome: 'Losartana potássica',
    dosagem: '50 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 15,
    estoqueMinimoAlerta: 5,
    horario: '07:15',
    periodo: 'Manhã',
    tipoUso: 'Uso contínuo',
    ativo: true,
    criadoEm: '2025-10-01T06:00:00.000Z',
    atualizadoEm: '2025-10-24T07:15:00.000Z',
  },
  {
    id: 'med-hidroclorotiazida',
    nome: 'Hidroclorotiazida',
    dosagem: '25 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 12,
    estoqueMinimoAlerta: 5,
    horario: '08:00',
    periodo: 'Manhã',
    tipoUso: 'Uso contínuo',
    ativo: true,
    criadoEm: '2025-10-01T06:00:00.000Z',
    atualizadoEm: '2025-10-24T07:38:00.000Z',
  },
  {
    id: 'med-paracetamol',
    nome: 'Paracetamol',
    dosagem: '500 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 4,
    estoqueMinimoAlerta: 5,
    horario: '10:00',
    periodo: 'Manhã',
    tipoUso: 'Uso agudo',
    ativo: true,
    criadoEm: '2025-10-20T10:00:00.000Z',
    atualizadoEm: '2025-10-24T07:38:00.000Z',
  },
  {
    id: 'med-metformina',
    nome: 'Metformina',
    dosagem: '850 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 30,
    estoqueMinimoAlerta: 5,
    horario: '13:00',
    periodo: 'Tarde',
    tipoUso: 'Uso contínuo',
    observacao: 'Após o almoço',
    ativo: true,
    criadoEm: '2025-10-01T06:00:00.000Z',
    atualizadoEm: '2025-10-24T07:38:00.000Z',
  },
  {
    id: 'med-sinvastatina',
    nome: 'Sinvastatina',
    dosagem: '20 mg',
    qtdComprimidosPorDose: 1,
    estoqueAtual: 20,
    estoqueMinimoAlerta: 5,
    horario: '21:00',
    periodo: 'Noite',
    tipoUso: 'Uso contínuo',
    observacao: 'Antes de dormir',
    ativo: true,
    criadoEm: '2025-10-01T06:00:00.000Z',
    atualizadoEm: '2025-10-24T07:38:00.000Z',
  },
];

export const HISTORICO_DOSES_INICIAL: RegistroHistoricoDose[] = [
  {
    id: 'dose-omeprazol-2025-10-24',
    medicamentoId: 'med-omeprazol',
    nomeMedicamentoSnapshot: 'Omeprazol',
    dosagemSnapshot: '20 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '06:30',
    status: 'tomada',
    horarioTomado: '06:35',
  },
  {
    id: 'dose-losartana-2025-10-24',
    medicamentoId: 'med-losartana',
    nomeMedicamentoSnapshot: 'Losartana potássica',
    dosagemSnapshot: '50 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '07:15',
    status: 'atrasada',
  },
  {
    id: 'dose-hidroclorotiazida-2025-10-24',
    medicamentoId: 'med-hidroclorotiazida',
    nomeMedicamentoSnapshot: 'Hidroclorotiazida',
    dosagemSnapshot: '25 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '08:00',
    status: 'proxima',
  },
  {
    id: 'dose-paracetamol-2025-10-24',
    medicamentoId: 'med-paracetamol',
    nomeMedicamentoSnapshot: 'Paracetamol',
    dosagemSnapshot: '500 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '10:00',
    status: 'pendente',
  },
  {
    id: 'dose-metformina-2025-10-24',
    medicamentoId: 'med-metformina',
    nomeMedicamentoSnapshot: 'Metformina',
    dosagemSnapshot: '850 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '13:00',
    status: 'pendente',
  },
  {
    id: 'dose-sinvastatina-2025-10-24',
    medicamentoId: 'med-sinvastatina',
    nomeMedicamentoSnapshot: 'Sinvastatina',
    dosagemSnapshot: '20 mg',
    data: DATA_REFERENCIA_PROTOTIPO,
    horarioProgramado: '21:00',
    status: 'pendente',
  },
];

export const ATRASO_MINUTOS_POR_DOSE: Record<string, number> = {
  'dose-losartana-2025-10-24': 23,
};

export const STATUS_PENDENTE_ORIGINAL_POR_DOSE: Record<
  string,
  'pendente' | 'proxima' | 'atrasada'
> = {
  'dose-omeprazol-2025-10-24': 'pendente',
  'dose-losartana-2025-10-24': 'atrasada',
  'dose-hidroclorotiazida-2025-10-24': 'proxima',
  'dose-paracetamol-2025-10-24': 'pendente',
};
