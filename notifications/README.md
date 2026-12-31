# Avisos de abertura

Crie uma conta no Resend com o mesmo endereço de destino dos avisos, lecmsena@gmail.com. O remetente onboarding@resend.dev permite testes para a própria conta. Para outros destinos use um domínio verificado. Crie uma chave somente de envio. Não a grave no repositório.

Com uma conta Cloudflare e Node.js instalado, execute nesta pasta:

```sh
npx wrangler login
npx wrangler deploy
npx wrangler secret put RESEND_API_KEY
```

Cole a chave apenas no prompt de segredo do Wrangler. Use o endereço HTTPS do Worker seguido de `/abertura` em `openingEndpoint` no app.js e publique. Com o endereço vazio o recurso fica desligado. O serviço recusa requisições anteriores à liberação. O limite contra abuso é de 60 tentativas por IP por minuto e a entrega depende da cota do Resend.

Cada Play público dispara uma tentativa sem bloquear a carta. A prévia, a contagem e o controle de som não enviam avisos. O e-mail inclui nome da carta, horário de Brasília e IP da conexão. O serviço não grava banco de dados. O IP passa pela Cloudflare, pelo Resend e pela caixa de e-mail. Evite guardar os avisos após a revisão.

O evento pode ser bloqueado ou simulado. Não comprova a identidade do visitante nem detecta quem abriu o Markdown diretamente. Para desligar os envios, remova o segredo do Worker e esvazie a URL no site.
