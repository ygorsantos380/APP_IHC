export type PeriodoDia = 'Manhã' | 'Tarde' | 'Noite' | 'Não selecionado';
export type TipoUso = 'Uso contínuo' | 'Uso agudo';
export type StatusDose = 'pendente' | 'proxima' | 'atrasada' | 'tomada';

export interface Medicamento {
  id: string;
  nome: string;                     // RF01 (base ANVISA ou seleção)
  dosagem: string;                  // Ex.: "25 mg"
  qtdComprimidosPorDose: number;    // Ex.: 1
  estoqueAtual?: number;            // RF07 - Campo opcional ("Quantos comprimidos você tem?")
  estoqueMinimoAlerta?: number;     // RF07 - Limiar para aviso de reposição (ex.: <= 5 comprimidos)
  horario: string;                  // Ex.: "08:00"
  periodo: PeriodoDia;              // Manhã | Tarde | Noite | Não selecionado
  tipoUso: TipoUso;                 // RF01 - Uso contínuo ou Uso agudo (tempo determinado)
  observacao?: string;              // Ex.: "Em jejum"
  ativo: boolean;                   // RF05 - false quando interrompido/excluído, mantendo histórico intacto
  criadoEm: string;                 // ISO Date
  atualizadoEm: string;             // ISO Date
}

export interface RegistroHistoricoDose {
  id: string;
  medicamentoId: string;
  nomeMedicamentoSnapshot: string;  // RF05 - Preserva nome/dose original mesmo se o remédio for editado depois
  dosagemSnapshot: string;
  data: string;                     // YYYY-MM-DD
  horarioProgramado: string;        // HH:mm
  status: StatusDose;
  horarioTomado?: string;           // RF04 - HH:mm em que o usuário confirmou a dose
}

/**
 * Representação combinada de uma dose diária exibida na tela Início (RF03, RF04, RF07).
 */
export interface DoseDiariaItem {
  registro: RegistroHistoricoDose;
  medicamento: Medicamento;
  minutosAtraso?: number;
  statusOriginalPendente?: Exclude<StatusDose, 'tomada'>;
}

export type RootTabParamList = {
  Inicio: undefined;
  Remedios: undefined;
  Historico: undefined;
  Configuracoes: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AdicionarMedicamento: { medicamentoId?: string } | undefined;
  EditarMedicamento: { medicamentoId: string };
  Alarme:
    | {
        medicamentoId?: string;
        registroId?: string;
        modoVozInicial?: boolean;
      }
    | undefined;
  SaibaMaisEscanear: { origem?: 'menu' | 'camera' } | undefined;
  EscanearMedicacao: undefined;
  RevisaoReceita:
    | {
        imageUri?: string;
        imageBase64?: string | null;
      }
    | undefined;
  ReceitaMultiplos:
    | {
        medicamentosExtraidos?: {
          idTemp: string;
          nome: string;
          dosagem: string;
          qtdComprimidosPorDose: number;
          estoqueAtual?: number;
          horario: string;
          periodo: PeriodoDia;
          tipoUso: TipoUso;
          observacao?: string;
        }[];
        origemExtracao?: 'gemini' | 'fallback_prototipo';
      }
    | undefined;
};
