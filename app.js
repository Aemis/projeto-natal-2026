(() => {
'use strict';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const id = params.get('id') || '';
const adminMode = params.get('u') === 'admin';
const story = Object.hasOwn(recipients, id) ? recipients[id] : null;
const revealAt = new Date('2026-12-31T10:30:00-03:00');
if (!story) {
  $('landing-page').hidden = false;
  document.title = 'Projeto Natal';
  return;
}
if (!adminMode && Date.now() < revealAt.getTime()) {
  const page = $('countdown-page');
  page.hidden = false;
  document.title = 'Boas festas! — Uma mensagem está a caminho';
  $('recipient-name').textContent = story.name;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const units = [
    [$('days'), 'dias'], [$('hours'), 'horas'],
    [$('minutes'), 'minutos'], [$('seconds'), 'segundos']
  ];
  const targetMs = revealAt.getTime();
  function updateCountdown() {
    const remaining = targetMs - Date.now();
    if (remaining <= 0) { location.reload(); return; }
    const total = Math.ceil(remaining / 1000);
    const values = [Math.floor(total / 86400), Math.floor(total / 3600) % 24,
      Math.floor(total / 60) % 60, total % 60];
    units.forEach(([element, label], index) => {
      const value = String(values[index]).padStart(2, '0');
      if (element.textContent === value && element.parentElement.hasAttribute('aria-label')) return;
      element.textContent = value;
      element.parentElement.setAttribute('aria-label', values[index] + ' ' + label);
      if (element.id === 'seconds' && !reducedMotion.matches) {
        element.animate?.([
          {transform: 'translateY(-28%)', opacity: 0},
          {transform: 'translateY(0)', opacity: 1}
        ], {duration: 270, easing: 'ease-out'});
      }
    });
    window.setTimeout(updateCountdown, remaining % 1000 || 1000);
  }
  updateCountdown();

  const holidayVideo = $('holiday-video');
  const setVideoSpeed = () => { holidayVideo.playbackRate = 0.5; };
  holidayVideo.loop = true;
  holidayVideo.addEventListener('loadedmetadata', setVideoSpeed, { once: true });
  setVideoSpeed();
  if (reducedMotion.matches) {
    holidayVideo.pause();
    holidayVideo.removeAttribute('autoplay');
  } else {
    holidayVideo.play().catch(() => {
      // O poster continua visível se o navegador bloquear a reprodução automática.
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) holidayVideo.pause();
      else holidayVideo.play().catch(() => {});
    });
  }
  return;
}

const openingEndpoint = 'https://natal-2026-avisos.aemith.workers.dev/abertura';
const notifyOpening = !adminMode && location.origin === 'https://aemis.github.io';
const music = $('music');
const musicLevel = 0.3;
let audioContext;
try {
  music.volume = musicLevel;
} catch {
  // Alguns navegadores deixam o volume sob controle exclusivo do aparelho.
}
const viewer = $('viewer');
const folder = story.folder || story.name;
document.querySelector('.paper').hidden = false;
document.title = `Uma carta para ${story.name}`;
$('dedication').textContent = `Olá, ${story.name}!`;

function photo(file, description, style) {
  const button = document.createElement('button');
  button.className = style;
  button.setAttribute('aria-label', 'Ampliar foto — ' + description);
  const image = new Image();
  image.loading = 'lazy';
  image.alt = description;
  image.src = 'assets/photos/' + file;
  button.append(image);
  button.onclick = () => {
    $('full-photo').src = image.src;
    $('full-photo').alt = description;
    viewer.showModal();
  };
  return button;
}

function chapter(text, first, year, title) {
  const section = document.createElement('section');
  if (year) {
    const heading = document.createElement('h2');
    heading.textContent = title;
    section.append(heading);
  }
  const pair = document.createElement('div');
  pair.className = 'pair';
  for (const n of [first, first + 1]) {
    const ext = n === 6 && story.lastExtension || 'jpeg';
    pair.append(photo(`${folder}/IMG0${n}.${ext}`, `Álbum de ${story.name}, foto ${n}`, 'polaroid'));
  }
  if (first === 1) {
    const hint = document.createElement('span');
    hint.id = 'photo-hint';
    const label = document.createElement('span');
    label.textContent = 'Clica aqui pra ver maior';
    hint.append(label);
    pair.firstElementChild.setAttribute('aria-describedby', hint.id);
    pair.append(hint);
  }
  section.append(pair);
  for (const paragraph of text.split(/\r?\n\s*\r?\n/)) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    section.append(p);
  }
  if (year) {
    const ext = year === 2026 ? 'png' : 'jpeg';
    section.append(photo(`family_portrait_${year}.${ext}`, 'Família em ' + year, 'portrait'));
  }
  return section;
}

async function prepare() {
  $('start').disabled = true;
  try {
    const letter = await readLetter(story);
    $('dedication').textContent = `Olá, ${letter.NOME}!`;
    $('intro').textContent = 'Clique no play para ver uma mensagem especial para você!';
    music.src = 'assets/audio/' + letter.MUSICA;
    $('start').onclick = () => {
      if (!$('chapters').childElementCount) {
        $('salutation').textContent = letter.SAUDACAO;
        $('hello').src = 'assets/gifs/leticia_chibi_bye.png';
        $('chapters').append(chapter(letter.SOBRE, 1),
          chapter(letter.TEXTO_2026, 3, 2026, letter.TITULO_2026),
          chapter(letter.TEXTO_2027, 5, 2027, letter.TITULO_2027));
        $('bye').src = 'assets/gifs/anime_chibi_2026_7.gif';
        $('wish').textContent = letter.MENSAGEM_FINAL;
        $('farewell').textContent = letter.DESPEDIDA;
        $('signature').textContent = letter.ASSINATURA;
      }
      $('welcome').hidden = true;
      $('letter').hidden = $('sound').hidden = false;
      $('salutation').focus({preventScroll:true});
      window.scrollTo(0, 0);
      $('photo-hint').hidden = false;
      window.addEventListener('scroll', dismissHint, {passive: true});
      playMusic();
      if (notifyOpening) {
        fetch(openingEndpoint, {
          method: 'POST', body: story.name, credentials: 'omit',
          referrerPolicy: 'no-referrer', keepalive: true
        }).catch(() => {}); // A leitura independe do envio.
      }
    };
  } catch (error) {
    console.error(error);
    $('intro').textContent = 'Não consegui abrir a carta. Toque para tentar novamente.';
    $('start').onclick = prepare;
  }
  $('start').disabled = false;
}
function dismissHint() {
  if (window.scrollY <= 0) return;
  $('photo-hint').hidden = true;
  window.removeEventListener('scroll', dismissHint);
}

function updateSoundButton(label) {
  const button = $('sound');
  button.textContent = music.paused ? '🔊' : '🔇';
  button.title = label;
  button.setAttribute('aria-label', label);
}
function playMusic() {
  // Crie o grafo no toque do usuário e somente se o volume nativo foi ignorado.
  if (!audioContext && Math.abs(music.volume - musicLevel) > 0.001) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (AudioEngine) {
      try {
        const context = new AudioEngine();
        const gain = context.createGain();
        gain.gain.value = musicLevel;
        gain.connect(context.destination);
        context.createMediaElementSource(music).connect(gain);
        audioContext = context;
      } catch {
        // Se o aparelho não permitir o ajuste, mantenha o controle de pausa.
      }
    }
  }
  if (audioContext) audioContext.resume().catch(() => {});
  music.play().catch(() => updateSoundButton('Tentar ligar som'));
}
music.onplay = music.onpause = () => {
  updateSoundButton(music.paused ? 'Ligar som' : 'Desligar som');
};
$('sound').onclick = () => music.paused ? playMusic() : music.pause();
$('close-photo').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
$('restart').onclick = () => {
  window.removeEventListener('scroll', dismissHint);
  music.pause();
  music.currentTime = 0;
  $('letter').hidden = $('sound').hidden = true;
  $('welcome').hidden = false;
  $('start').focus({preventScroll:true});
  window.scrollTo(0, 0);
};
document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); });
prepare();
})();
