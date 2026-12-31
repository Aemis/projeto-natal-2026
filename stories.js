// Os tokens já estão nos QR codes impressos.
const recipients = {
  'im2i23PBd62WCpZkcpnp9Q': {name: 'Luzia'},
  '8JYf4utNwV3tVsW0RXp25w': {name: 'Ana Flávia', folder: 'Ana_Flavia'},
  'zNCTY8foOsX4EwKRnRa6-A': {name: 'Lucas', lastExtension: 'jpg'},
  'kBfVXeXo2gwOFmlu36o9Jg': {name: 'Murilo'},
  'Flc_cUkivRxr6G5U6CiMHg': {name: 'Rafaele'},
  '-QqEuSCcnDtH8sod8eI7BQ': {name: 'Genilson'},
  'uwJENzo7_53qTTOfOnGdkg': {name: 'Cecília', folder: 'Cecilia', text: 'Cecília'}
};

async function readLetter(recipient) {
  const file = recipient.text || recipient.folder || recipient.name;
  const response = await fetch(`assets/texts/${file}.md`, {cache: 'no-cache'});
  if (!response.ok) throw new Error('Carta indisponível');
  const parts = (await response.text()).replaceAll('&#x20;', ' ').split(/^\[([A-Z_0-9]+)\]\s*$/gm);
  const fields = {};
  for (let i = 1; i < parts.length; i += 2) fields[parts[i]] = parts[i + 1].trim();
  const required = ['NOME','MUSICA','SAUDACAO','SOBRE','TITULO_2026','TEXTO_2026',
                    'TITULO_2027','TEXTO_2027','MENSAGEM_FINAL','DESPEDIDA','ASSINATURA'];
  if (required.some(key => !fields[key])) throw new Error('Carta incompleta');
  return fields;
}
