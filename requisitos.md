# Especificação de Requisitos e Arquitetura — App de Lembrete de Medicamentos

Este documento serve como referência única para o desenvolvimento do aplicativo em **React Native (TypeScript)**, conectando os requisitos levantados nas entrevistas com o protótipo no Figma.

---

## 1. Stack e Diretrizes Técnicas
* **Framework:** React Native (TypeScript)
* **Persistência Local:** AsyncStorage ou SQLite (dados salvos localmente no dispositivo, com suporte offline)
* **Notificações & Voz:** `expo-notifications` (ou `@notifee/react-native`) para alarmes locais e `expo-speech` / reconhecimento de voz para leitura e confirmação falada
* **Acessibilidade (WCAG 2.2 & MobileDU):**
  * Área de toque mínima de `48x48dp` em todos os controles interativos.
  * Todos os componentes devem conter `accessibilityRole`, `accessibilityLabel` e `accessibilityState` claros para leitores de tela (TalkBack / VoiceOver).
  * Alto contraste entre texto e fundo e suporte ao modo simplificado.

---

## 2. Requisitos Funcionais (RF)

| ID | Descrição | Prioridade | Origem | Impacto no Código / Telas |
| :--- | :--- | :---: | :--- | :--- |
| **RF01** | O sistema deve permitir cadastrar medicações de uso contínuo ou por tempo determinado (uso agudo). | **Must** | Entrevistas P1, P2, P3 | Telas *Adicionar medicação* (manual e via receita) e *Editar medicação*. |
| **RF02** | O sistema deve disparar lembretes nos horários programados para cada medicação. | **Must** | Entrevistas P1, P2, P3 | Agendamento de notificações locais e tela de *Alarme / Notificação*. |
| **RF03** | O sistema deve exibir uma visualização diária simples das medicações previstas, já tomadas e pendentes ao longo do dia. | **Must** | Entrevistas P1, P2, P3 | Tela *Início (Home)* filtrável por período (*Manhã*, *Tarde*, *Noite*) com status visuais distintos (*Tomado*, *Atrasado*, *Próxima dose*, *Pendente*). |
| **RF04** | O sistema deve permitir registrar a confirmação de que a dose foi tomada. | **Must** | Entrevistas P2, P4 | Checkbox na *Home*, banner de *Dose confirmada* e gravação do horário exato da tomada. |
| **RF05** | O sistema deve permitir registrar alterações ou interrupções de tratamento, mantendo o histórico organizado sem apagar o cadastro anterior. | **Should** | Entrevistas P1, P2, P4 | Soft-delete / inativação (`ativo: false` ou versionamento de edição) para preservar registros antigos na aba *Histórico*. |
| **RF06** | O sistema deve oferecer um modo simplificado de confirmação com opção de interação por voz ou leitura em voz alta do lembrete e da confirmação. | **Could** | Entrevista P2 | Fluxos *Confirmação por voz*, *Leitura em voz alta* e *Configurações simplificadas*. |
| **RF07** | O sistema deve permitir o controle da quantidade/estoque de cada medicação e emitir aviso de reposição antes de acabar. | **Should** | Entrevistas P1, P2, P3 | Campo opcional *"Quantos comprimidos você tem?"* no cadastro/edição, decremento automático a cada dose confirmada (`RF04`) e alerta visual na aba *Remédios* / *Home* quando o estoque estiver baixo. |

---

## 3. Modelo de Dados (Entidades Base)

Para garantir consistência entre a *Home*, *Remédios*, *Adicionar/Editar* e *Histórico*, utilize as seguintes interfaces TypeScript:

```typescript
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