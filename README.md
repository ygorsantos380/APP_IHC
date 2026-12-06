# Hora Certa — Lembrete de Medicamentos

> *Ajudar a lembrar, sem pressionar: um aplicativo de medicamentos acessível e ético.*

**Aplicativo publicado (versão web):** [Abrir o Hora Certa no GitHub Pages](https://ygorsantos380.github.io/APP_IHC/)

Projeto desenvolvido na disciplina de **Interação Humano-Computador (IHC)** da **Universidade Federal do ABC (UFABC)** pelo **Grupo 16**, sob orientação da **Profa. Dra. Juliana Cristina Braga**.

---

## Sobre o projeto

O **Hora Certa** é um aplicativo móvel e web voltado a **pessoas idosas (60+)** que fazem uso contínuo de medicamentos — com ou sem o apoio de cuidadores —, contemplando também pessoas com baixa visão, daltonismo ou baixo letramento digital.

A baixa adesão ao tratamento medicamentoso tem o esquecimento e a dificuldade de organização como principais barreiras; entre pessoas idosas, cerca de **50,5%** apresentam média ou baixa adesão (Dalla Corte et al., 2020). Para enfrentar esse problema de forma respeitosa e acessível, o aplicativo foi projetado com base em quatro princípios:

- **Design Centrado no Usuário:** decisões guiadas por entrevistas com idosos e questionários com cuidadores.
- **Design Participativo:** evolução iterativa do protótipo com validação de uso e simplificação de telas.
- **Design Universal e Acessibilidade:** referência nas diretrizes **WCAG 2.2 (nível AA)** e na Lei Brasileira de Inclusão.
- **Design Ético e Privacidade (LGPD):** arquitetura *local-first* sem login, sem anúncios e sem padrões enganosos (*dark patterns*).

---

## Funcionalidades

- **Rotina diária por período (Início):** organização das doses em **Manhã**, **Tarde** e **Noite**, com status sempre indicado por ícone e texto (tomada, próxima ou atrasada), sem depender apenas da cor.
- **Cadastro manual e por foto da receita:** cadastro de medicações de uso contínuo ou agudo com dosagem, quantidade por dose, estoque e horário, além do fluxo **Escanear receita** com conferência da foto e revisão obrigatória de todos os itens antes de salvar.
- **Alarme e confirmação simplificada:** tela de alerta em alto destaque (`21:1`) com opção de **Ouvir em voz alta**, adiamento configurável, botão **Já tomei a dose** e modo simplificado de confirmação com botões ampliados (**SIM** / **NÃO**).
- **Gestão de remédios e estoque:** edição de dados, controle de comprimidos restantes com **aviso de reposição** e exclusão segura com modal de confirmação e temporizador (preservando o histórico).
- **Histórico de adesão:** consulta das doses tomadas e não tomadas por dia, com busca por medicamento e filtros por data e situação.
- **Personalização global de acessibilidade (Configurações):** ajuste de tamanho de texto (**Padrão**, **Grande** e **Extra**), **alto contraste**, perfis para **daltonismo** (protanopia, deuteranopia e tritanopia), controle de sons/vibração/adiamento e suporte ao **VLibras** na versão web.

> **Nota sobre o escopo do protótipo:** a lista de medicamentos cadastráveis utiliza uma base reduzida para demonstração (em vez da base completa da ANVISA), a confirmação por voz utiliza leitura em áudio com resposta por toque (sem reconhecimento de comandos de voz) e o widget VLibras está disponível apenas na versão web.

---

## Tecnologias utilizadas

- **React Native** (`0.76`) e **Expo** (`52`) com **TypeScript**
- **React Navigation** (Bottom Tabs + Native Stack)
- **AsyncStorage** para persistência local no dispositivo
- **expo-notifications** (lembretes locais), **expo-speech** (leitura em voz alta), **expo-camera**, **expo-image-picker** e **@react-native-community/datetimepicker**
- **GitHub Actions + GitHub Pages** para build e publicação contínua da versão web

---

## Estrutura do repositório

```text
.
├── App.tsx                       # Entrada principal da aplicação, navegação e tema global
├── index.ts                      # Registro do app no Expo
├── app.json / app.config.js      # Configurações do Expo e baseUrl para GitHub Pages
├── eas.json                      # Perfis de build com EAS
├── package.json                  # Dependências e scripts de execução
├── requisitos.md                 # Documento de requisitos de referência
├── .github/workflows/deploy.yml  # Workflow de publicação automática no GitHub Pages
└── src/
    ├── assets/                   # Ícones SVG do projeto
    ├── components/               # Componentes reutilizáveis (DoseCard, TimePickerField, VLibrasWidget, modais)
    ├── context/                  # Contextos globais (MedicationsContext e SettingsContext)
    ├── data/                     # Dados iniciais de demonstração e utilitários de data/horário
    ├── navigation/               # Navegação por abas inferiores e pilha de telas
    ├── screens/                  # Telas do aplicativo (Início, Remédios, Histórico, Configurações, Alarme, Receita)
    ├── services/                 # Serviços de notificações/alarme e leitura de receita por IA
    ├── theme/                    # Tokens visuais, tema dinâmico (contraste/daltonismo) e wrappers temáticos
    └── types/                    # Tipagens TypeScript do domínio
```

---

## Como executar localmente

### Pré-requisitos

- **Node.js** (versão 20 ou superior recomendada)
- **npm** (instalado junto com o Node.js)
- *Opcional (para testar no celular):* aplicativo **Expo Go** (Android ou iOS) ou emulador Android/iOS configurado

### Passo a passo

1. Clone o repositório e acesse a pasta do projeto:

```sh
git clone https://github.com/ygorsantos380/APP_IHC.git
cd APP_IHC
```

2. Instale as dependências:

```sh
npm install
```

3. Inicie o aplicativo no ambiente desejado (por exemplo, na web):

```sh
npm run web
```

### Comandos disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm install` *(ou `npm ci`)* | Instala as dependências do projeto |
| `npm start` | Inicia o servidor Expo (permite abrir no celular via Expo Go ou em emulador) |
| `npm run web` | Executa a versão web localmente no navegador |
| `npm run android` | Abre o aplicativo no emulador ou dispositivo Android conectado |
| `npm run ios` | Abre o aplicativo no simulador iOS (macOS) |
| `npm run build:web` | Gera os arquivos estáticos da versão web na pasta `dist/` |
| `npm run typecheck` | Executa a verificação de tipos TypeScript (`tsc --noEmit`) |

> **Leitura de receita por IA (opcional):** o fluxo **Escanear receita** pode utilizar a API do Google Gemini (`gemini-2.5-flash`) caso a variável de ambiente `EXPO_PUBLIC_GEMINI_API_KEY` esteja definida. Sem essa chave, o aplicativo funciona normalmente utilizando uma receita demonstrativa embutida para testes.

---

## Publicar no GitHub Pages

O workflow em `.github/workflows/deploy.yml` compila a versão web do aplicativo e a publica no GitHub Pages ao enviar alterações para `main` ou `master`. Também é possível iniciar a publicação manualmente pela aba **Actions**.

Na primeira publicação, habilite o GitHub Pages em **Settings > Pages** e selecione **GitHub Actions** como origem. O endereço publicado aparecerá na execução concluída do workflow.

Para gerar localmente os mesmos arquivos estáticos:

```sh
npm ci
npm run build:web
```

O resultado fica na pasta `dist/`. A configuração em `app.config.js` adapta automaticamente os caminhos de recursos ao nome do repositório, inclusive para sites de usuário ou organização (`*.github.io`).

---

## Dados, privacidade e horários

Os medicamentos, o histórico de doses e as preferências são armazenados **localmente no dispositivo** (`AsyncStorage`), sem necessidade de conta ou login. Na primeira execução, o aplicativo carrega uma lista de medicamentos de teste; as adições, edições e remoções seguintes permanecem salvas entre as execuções. Os lembretes usam o horário local configurado no dispositivo e são sincronizados quando o aplicativo é aberto ou volta ao primeiro plano.

Os horários são escolhidos pelo seletor nativo do celular e por um campo `time` do navegador na web. O nome do usuário é editado pelo campo de texto e teclado padrão do dispositivo.

No celular, o sistema exibe o alerta mesmo com o app em segundo plano — utilizando texto genérico na notificação para preservar a privacidade na tela bloqueada —, e tocar na notificação abre a tela de alarme do aplicativo. A exibição e o som na tela bloqueada ainda dependem das permissões e dos ajustes do sistema. Na web, permita notificações em **Configurações > Sons e alertas** e mantenha a página aberta: navegadores não executam alarmes locais confiáveis depois que a página é fechada. Por segurança, Android e iOS não permitem que o app force a abertura da tela sobre o bloqueio; use a notificação do sistema para entrar no alarme.

---

## Acessibilidade e cores

As opções de tamanho de texto, alto contraste e perfil de cores (protanopia, deuteranopia e tritanopia) são aplicadas globalmente, incluindo telas, controles, ícones e navegação. Os controles mantêm rótulos, papéis e estados acessíveis para leitores de tela do sistema, como **VoiceOver** e **TalkBack**; a leitura em voz alta do aplicativo complementa esses recursos, mas não os substitui.

Na versão web, o [widget oficial do VLibras](https://www.vlibras.gov.br/doc/widget/) permite traduzir conteúdos da página para Libras. O widget é carregado do serviço oficial e precisa de conexão com a internet. Essa integração não se aplica ao aplicativo nativo para Android e iOS.

---

## Equipe — Grupo 16 (UFABC)

- **Giovanna Custódio dos Santos**
- **Igor Marinho de Siqueira**
- **Julia Keiko Tanaka da Silva**
- **Ygor dos Santos Silva**

**Disciplina:** Interação Humano-Computador (IHC) — **Docente:** Profa. Dra. Juliana Cristina Braga  
**Instituição:** Universidade Federal do ABC (UFABC) — Santo André, dezembro de 2026
