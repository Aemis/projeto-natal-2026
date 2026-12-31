# Projeto Natal 2026

Execute `python3 -m http.server 8000 --bind 127.0.0.1` na pasta do projeto e abra http://127.0.0.1:8000/. As cartas usam fetch e precisam de um servidor HTTP.

- Sem um token válido, o site exibe a página inicial.
- Com `?id=TOKEN`, a contagem permanece até 31/12/2026 às 10h30 de Brasília. A página recarrega ao chegar o horário.
- Para antecipar a leitura, use `?u=admin&id=TOKEN`. Preserve os tokens de `stories.js` usados nos QR Codes.

Edite os arquivos UTF-8 em `assets/texts`, mantendo os cabeçalhos entre colchetes. Separe parágrafos com linhas em branco. Em `[MUSICA]`, escreva o nome exato do MP3 de `assets/audio`. O play inicia a música e abre a carta.

Cada pasta pessoal de `assets/photos` contém seis fotos numeradas de IMG01 a IMG06, em pares para a apresentação, 2026 e 2027. A extensão padrão é .jpeg. As exceções de nomes estão em `stories.js`. Os retratos da família e os desenhos em `assets/gifs` são compartilhados.

O site estático usa o relógio do dispositivo. A contagem controla a interface. Os arquivos publicados e o parâmetro de prévia não têm autenticação.

A licença da fonte Caveat está em `assets/fonts/OFL-Caveat.txt`.
