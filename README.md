# Push box · Uma página escrita para você

HTML, CSS e JavaScript puro. Abra com `python3 -m http.server 8000` e acesse `http://localhost:8000/?protagonista=ana`.

## Links

Use `?protagonista=` com: `luzia`, `ana` (Ana Flávia), `lucas`, `murilo`, `rafaele`, `genilson`, `cecilia`, `raphael`, `louise`, `heitor`, `alea`. Também são aceitos `ana-flavia` e nomes com acentos. Sem protagonista ou com valor desconhecido, a página solicita o link correto.

## Conteúdo

Edite `stories.js`. Todos os textos são provisórios, aguardando as histórias da autora.

- `drawing`: caminho do desenho feito à mão, por exemplo `assets/images/ana.png`. A imagem é revelada de cima para baixo após o play. Para simular o traço real da caneta, precisamos preparar os caminhos do desenho em SVG; a revelação da imagem atual não reproduz a ordem dos traços.
- `music`: arquivo em `assets/audio/`. Sem arquivo, uma melodia provisória é sintetizada.
- `greetingAudio`: gravação da frase de abertura. Sem gravação, o botão “Ouvir boas-vindas” fica oculto. A voz automática foi removida. Grave a frase em um ambiente silencioso e salve o arquivo em assets/audio/; configure esse caminho em greetingAudio.
- `chapters`: trechos com `text`, `image` opcional e `imageAlt`.
- `wish`: mensagem final.

Abertura branca com play grande → música e desenho → texto surgindo letra por letra, acrescentado à mesma página a cada passo → sete estrelas, Feliz 2027 e fogos. Preferência por movimento reduzido é respeitada.

O áudio de boas-vindas exige um toque em “Ouvir boas-vindas”; o play inicia diretamente a música e a história. Navegadores de celular podem bloquear áudio antes de uma interação.

## GitHub Pages

Envie os arquivos e assets ao repositório. Em Settings → Pages, escolha Deploy from a branch, main e /(root). Cada QR code deve usar a URL definitiva, por exemplo `https://USUARIO.github.io/REPOSITORIO/?protagonista=ana`.

Links personalizados selecionam histórias, mas não restringem acesso ao conteúdo publicado.

## Direção visual

Textura de papel local em SVG, tipografia manuscrita Caveat (licença em assets/fonts/OFL-Caveat.txt), controles com contornos sobrepostos e hachuras de grafite. A textura e a fonte são carregadas do próprio projeto.
