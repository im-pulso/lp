# Pulso

Página estática de download, suporte e privacidade. O GitHub Pages publica apenas os arquivos de `public/` no caminho [im-pulso.github.io/lp/](https://im-pulso.github.io/lp/).

## Publicação

Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**. O fluxo [Pulso Pages](.github/workflows/pages.yml) valida cada pull request e publica a cada atualização da `main` com os testes aprovados. É possível executar o fluxo manualmente na mesma branch.

| Página | URL |
| --- | --- |
| Início | [im-pulso.github.io/lp/](https://im-pulso.github.io/lp/) |
| Suporte | [im-pulso.github.io/lp/support/](https://im-pulso.github.io/lp/support/) |
| Privacidade | [im-pulso.github.io/lp/privacy/](https://im-pulso.github.io/lp/privacy/) |

A preferência de idioma vem do navegador. Para compartilhar uma versão específica, acrescente `?lang=pt-BR`, `?lang=es` ou `?lang=en` ao endereço. O idioma padrão é o português do Brasil.

## Ativar os downloads

Edite somente o `href` do link correspondente em [public/index.html](public/index.html). Enquanto o endereço for [treb.la](https://treb.la/), o botão informa que o lançamento será em breve.

- `id="ios"` recebe a URL oficial do app em `apps.apple.com`, com o ID numérico.
- `id="android"` recebe `https://play.google.com/store/apps/details?id=trebla.pulso` quando a ficha estiver publicada.

Cada URL de loja ativa seu próprio selo localizado. Os arquivos em [assets](public/assets/) vêm do [App Store Marketing Tools](https://toolbox.marketingtools.apple.com/app-store/) e do [Google Play](https://partnermarketinghub.withgoogle.com/brands/google-play/google-play/lockups-icons-badges/). Preserve proporções e margens originais. Confira cada endereço na loja antes de publicar.

## Desenvolvimento

Use Node.js 24 para os testes. A página não precisa de compilação.

```sh
node --test
python3 -m http.server 4173 --bind 127.0.0.1 --directory public
```

Abra [localhost](http://127.0.0.1:4173/). Revise os textos de suporte e privacidade ao alterar a coleta de dados, o suporte ou os provedores de conteúdo do aplicativo.
