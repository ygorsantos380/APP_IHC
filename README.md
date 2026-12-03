# Lembrete de Medicamentos

## Aplicativo publicado

[Abrir o aplicativo no GitHub Pages](https://ygorsantos380.github.io/APP_IHC/)

## Publicar no GitHub Pages

O workflow em `.github/workflows/deploy.yml` compila a versão web do aplicativo e
a publica no GitHub Pages ao enviar alterações para `main` ou `master`. Também é
possível iniciar a publicação manualmente pela aba **Actions**.

Na primeira publicação, habilite o GitHub Pages em **Settings > Pages** e
selecione **GitHub Actions** como origem. O endereço publicado aparecerá na
execução concluída do workflow.

Para gerar localmente os mesmos arquivos estáticos:

```sh
npm ci
npm run build:web
```

O resultado fica na pasta `dist/`. A configuração adapta automaticamente os
caminhos de recursos ao nome do repositório, inclusive para sites de usuário ou
organização (`*.github.io`).

## Dados e horários

Os medicamentos e o histórico são armazenados localmente no dispositivo. Na
primeira execução, o aplicativo carrega uma lista de medicamentos de teste; as
adições, edições e remoções seguintes permanecem salvas entre as execuções. Os
lembretes usam o horário local configurado no dispositivo e são sincronizados
quando o aplicativo é aberto ou volta ao primeiro plano.

Os horários são escolhidos pelo seletor nativo do celular e por um campo
`time` do navegador na web. O nome do usuário é editado pelo campo de texto e
teclado padrão do dispositivo.

No celular, o sistema exibe o alerta mesmo com o app em segundo plano; tocar na
notificação abre a mesma tela de alarme do aplicativo. A exibição e o som na
tela bloqueada ainda dependem das permissões e dos ajustes do sistema. Na web,
permita notificações em **Configurações > Sons e alertas** e mantenha a página
aberta: navegadores não executam alarmes locais confiáveis depois que a página é
fechada. Por segurança, Android e iOS não permitem que o app force a abertura
da tela sobre o bloqueio; use a notificação do sistema para entrar no alarme.

## Acessibilidade e cores

As opções de alto contraste e de perfil de cores são aplicadas globalmente,
incluindo telas, controles, ícones e navegação. Os controles mantêm rótulos,
papéis e estados acessíveis para leitores de tela do sistema, como VoiceOver e
TalkBack; a fala automática do aplicativo não substitui esses recursos.

Na versão web, o [widget oficial do VLibras](https://www.vlibras.gov.br/doc/widget/)
permite traduzir conteúdos da página para Libras. O widget é carregado do
serviço oficial e precisa de conexão com a internet. Essa integração não se
aplica ao aplicativo nativo para Android e iOS.
