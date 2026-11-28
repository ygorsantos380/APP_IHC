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
