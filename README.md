# Push box · Uma página escrita para você

HTML, CSS e JavaScript puro. Abra com `python3 -m http.server 8000` e acesse `http://localhost:8000/`.

Sem `u=admin`, a página pública exibe a contagem até 31/12/2026 às 10h30 (horário de Brasília), com uma pomba levando uma carta. Ao chegar a data, os links com `?id=` e um token individual abrem as histórias. Para revisar antes da abertura, use `?u=admin&id=TOKEN`.

## Links

Cada destinatário tem um token aleatório associado no `app.js`. Use o token correspondente no parâmetro `id`; nomes e o formato antigo `to=` não selecionam mais uma história. Sem um token válido, a página solicita o link correto.

## Conteúdo

Edite `stories.js` para as histórias gerais. Os textos desse arquivo são provisórios. A história do Murilo tem sua própria configuração, descrita adiante.

- `drawing`: caminho do desenho feito à mão, por exemplo `assets/images/ana.png`. A imagem é revelada de cima para baixo após o play. Para simular o traço real da caneta, precisamos preparar os caminhos do desenho em SVG; a revelação da imagem atual não reproduz a ordem dos traços.
- `music`: arquivo em `assets/audio/`. Sem arquivo, uma melodia provisória é sintetizada.
- `greetingAudio`: gravação da frase de abertura. Sem gravação, o botão “Ouvir boas-vindas” fica oculto. A voz automática foi removida. Grave a frase em um ambiente silencioso e salve o arquivo em assets/audio/; configure esse caminho em greetingAudio.
- `chapters`: trechos com `text`, `image` opcional e `imageAlt`.
- `wish`: mensagem final.

Abertura branca com play grande → música e desenho → texto surgindo letra por letra, acrescentado à mesma página a cada passo → sete estrelas, Feliz 2027 e fogos. Preferência por movimento reduzido é respeitada.

O áudio de boas-vindas exige um toque em “Ouvir boas-vindas”; o play inicia diretamente a música e a história. Navegadores de celular podem bloquear áudio antes de uma interação.

## GitHub Pages

Envie os arquivos e assets ao repositório. Em Settings → Pages, escolha Deploy from a branch, main e /(root). Cada QR code deve usar a URL definitiva com o token da pessoa, por exemplo `https://USUARIO.github.io/REPOSITORIO/?id=TOKEN`.

Os tokens escondem o nome no link e são difíceis de adivinhar. Como este site estático envia o código e as histórias ao navegador, eles não restringem de verdade o acesso ao conteúdo publicado; para isso, seria necessário autenticar as pessoas com um servidor.

## Direção visual

Textura de papel local em SVG, tipografia manuscrita Caveat (licença em assets/fonts/OFL-Caveat.txt), controles com contornos sobrepostos e hachuras de grafite. A textura e a fonte são carregadas do próprio projeto.

## História do Murilo

O QR Code do Murilo usa o token dele no parâmetro `id`. A história segue o
[roteiro da tia Le](assets/roteiro/Roteiro-Murilo-Natal-2026.txt). Edite o
texto em `murilo-scenes.js` e configure os caminhos em `murilo-assets.js`.
O áudio de boas-vindas usa `assets/audio/abertura-murilo.m4a`.

A folha original está em `assets/images/Murilo-Assets.png`. Para regenerar
os 15 PNGs e suas âncoras em `assets/images/murilo/`, execute
`python3 scripts/extrair_murilo.py` com Pillow instalado. As células 12
e 15 da versão recebida contêm notas musicais e um ventilador.

### Arquivos que podem ser adicionados

Em `murilo-assets.js`, associe cada chave ao caminho relativo do arquivo.
As extensões abaixo são sugestões. As entradas vazias usam o visual
provisório ou deixam oculto o controle de áudio correspondente.

| Tipo | Pasta | Nomes sugeridos |
| --- | --- | --- |
| Fotos da família | `assets/images/murilo/fotos/` | `pais.jpg`, `tia-rafa.jpg`, `tio-genilson.jpg`, `prima-cecilia.jpg` |
| Fotos dos acontecimentos | `assets/images/murilo/fotos/` | `terapias.jpg`, `dormir-na-escola.jpg`, `aniversario.jpg` (Tio Rex) |
| Desenhos da fazenda | `assets/images/murilo/ilustracoes/` | `fazendeiro.png`, `vaca.png`, `pato.png`, `galinha.png` |
| Objetos e livros | `assets/images/murilo/ilustracoes/` | `violao.png`, `calendario.png`, `presentes.png`, `livro-2026.png`, `livro-2027.png` |
| GIFs opcionais | `assets/images/murilo/ilustracoes/` | `adivinhe.gif` (cumprimento), `novo-capitulo.gif` (sorriso) |
| Música | `assets/audio/murilo/` | `seu-lobato.m4a` (chave `fazenda` em `audio`) |
| Efeitos opcionais | `assets/audio/murilo/` | `vaca.m4a`, `pato.m4a`, `galinha.m4a`, `pop.m4a`, `plop.m4a` |
| Narrações opcionais | `assets/audio/murilo/` | Um arquivo por cena, como `era-uma-vez.m4a`, associado ao ID em `narration` |

A página já usa as fotos identificadas da vovó, do Lucas, da Letícia e da
escola, além das imagens fornecidas da Galinha Pintadinha, do Talking Tom
e da Outfit7.

Balões, estrelas, confetes e fogos são gerados pela página. O calendário, a caixa
e os livros também têm versões provisórias em CSS. Mantenha as fotos e
gravações pessoais em um ambiente privado até autorizar a publicação.
