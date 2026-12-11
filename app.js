(() => {
'use strict';
const $ = id => document.getElementById(id);
const recipientIds = {
  'im2i23PBd62WCpZkcpnp9Q': 'luzia',
  '8JYf4utNwV3tVsW0RXp25w': 'ana',
  'zNCTY8foOsX4EwKRnRa6-A': 'lucas',
  'kBfVXeXo2gwOFmlu36o9Jg': 'murilo',
  'Flc_cUkivRxr6G5U6CiMHg': 'rafaele',
  '-QqEuSCcnDtH8sod8eI7BQ': 'genilson',
  'uwJENzo7_53qTTOfOnGdkg': 'cecilia'
};
const params = new URLSearchParams(location.search);
const id = params.get('id') || '';
const adminMode = params.get('u') === 'admin';
const key = recipientIds[id] || '';
const story = Object.hasOwn(window.STORIES, key) ? window.STORIES[key] : null;
const revealAt = new Date('2026-12-31T10:30:00-03:00');
const hasRecipient = Boolean(key);
const publicCountdown = !adminMode && hasRecipient && Date.now() < revealAt.getTime();
const showLanding = !hasRecipient;
if (showLanding) {
  document.querySelector('.paper').hidden = true;
  $('landing-page').hidden = false;
  document.title = 'Projeto Natal';
  return;
}
if (publicCountdown) {
  const page = $('countdown-page');
  page.hidden = false;
  document.querySelector('.paper').hidden = true;
  document.title = 'Boas festas! — Uma mensagem está a caminho';
  $('recipient-name').textContent = story?.name || 'pessoa querida';
  const units = { days: $('days'), hours: $('hours'), minutes: $('minutes') };
  const targetMs = revealAt.getTime();
  const updateCountdown = () => {
    const remaining = targetMs - Date.now();
    if (remaining <= 0) { location.reload(); return; }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    units.days.textContent = String(days).padStart(2, '0');
    units.hours.textContent = String(hours).padStart(2, '0');
    units.minutes.textContent = String(minutes).padStart(2, '0');
    units.days.parentElement.setAttribute('aria-label', `${days} dias`);
    units.hours.parentElement.setAttribute('aria-label', `${hours} horas`);
    units.minutes.parentElement.setAttribute('aria-label', `${minutes} minutos`);
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const holidayVideo = $('holiday-video');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setVideoSpeed = () => { holidayVideo.playbackRate = 0.5; };
  holidayVideo.loop = true;
  holidayVideo.addEventListener('loadedmetadata', setVideoSpeed, { once: true });
  setVideoSpeed();
  if (reducedMotion) {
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
document.getElementById('countdown-page').hidden = true;
if (key === 'murilo' && story) {
  import('./murilo.js')
    .then(({ startMurilo }) => startMurilo(story.greetingAudio))
    .catch(error => {
      console.error(error);
      $('dedication').textContent = 'Não foi possível abrir a história do Murilo.';
      $('start').hidden = true;
      $('greeting').hidden = true;
    });
  return;
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const greetingText = 'Oi! Tenho uma mensagem para você, aperte no play para iniciar!';
let chapter = 0, context, timer, playing = false, frame = 0, writingTimer, drawingTimer, stopResize = () => {};
const music = $('music');
if (!story) {
 $('dedication').textContent = key ? 'Não encontramos esta história.' : 'Uma história para cada protagonista.';
 document.querySelector('h1').textContent = 'Abra o link do seu QR code para encontrar sua mensagem.';
 $('start').hidden = true; $('greeting').hidden = true; return;
}
$('dedication').textContent = `Para ${story.name}`;
if (story.music) music.src = story.music;
if (story.greetingAudio) $('greeting-audio').src = story.greetingAudio;
else $('greeting').hidden = true;
function stopVoice() { if ('speechSynthesis' in window) speechSynthesis.cancel(); $('greeting-audio').pause(); }
$('greeting').onclick = async () => {
 stopVoice();
 if (story.greetingAudio) {
   try { $('greeting-audio').currentTime = 0; await $('greeting-audio').play(); }
   catch { $('voice-status').textContent = 'Não foi possível tocar a narração.'; }
 } else $('voice-status').textContent = 'A gravação de boas-vindas será adicionada em breve.';
};
async function setSound(on) {
 try {
  if (on) {
   if (story.music) await music.play();
   else {
    context ||= new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    const notes = [261.63,329.63,392,523.25,392,329.63,293.66,392]; let note = 0;
    const play = () => {
     const oscillator = context.createOscillator(), gain = context.createGain();
     oscillator.frequency.value = notes[note++ % notes.length];
     gain.gain.setValueAtTime(0,context.currentTime); gain.gain.linearRampToValueAtTime(.035,context.currentTime+.04);
     gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+1.8);
     oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime+2);
    }; play(); timer = setInterval(play,850);
   }
  } else { music.pause(); clearInterval(timer); if(context) await context.suspend(); }
  playing = on; $('sound').textContent = on ? 'Desligar som' : 'Ligar som'; $('sound').setAttribute('aria-pressed',String(on));
 } catch { playing = false; clearInterval(timer); $('sound').textContent = 'Tentar ligar som'; $('sound').setAttribute('aria-pressed','false'); }
}
$('sound').onclick = () => setSound(!playing);
function show(id) { ['welcome','story','ending'].forEach(name => $(name).hidden = name !== id); }
function writeNext() {
 const item = story.chapters[chapter];
 const paragraph = document.createElement('p'); paragraph.className = 'written-part writing';
 $('written-pages').append(paragraph); $('next').disabled = true;
 // Keep the complete text accessible while revealing its visual copy.
 paragraph.setAttribute('aria-label', item.text);
 const ink = document.createElement('span'); ink.setAttribute('aria-hidden','true'); paragraph.append(ink);
 let position = 0; const letters = Array.from(item.text);
 function finish() {
  clearInterval(writingTimer); paragraph.classList.remove('writing'); $('next').disabled = false;
  if(item.image) { const image = document.createElement('img'); image.className = 'chapter-image'; image.src = item.image; image.alt = item.imageAlt || ''; $('written-pages').append(image); }
  $('next').textContent = chapter === story.chapters.length-1 ? 'Ver meu céu' : 'Continuar';
 }
 if(reduced) { ink.textContent = item.text; finish(); }
 else writingTimer = setInterval(() => { ink.textContent += letters[position++]; if(position >= letters.length) finish(); },45);
 paragraph.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
}
function begin() {
 stopVoice(); show('story'); $('sound').hidden = false;
 if(!playing) setSound(true);
 $('written-pages').replaceChildren(); chapter = 0; $('next').disabled = true;
 const portrait = $('portrait'); $('drawing-placeholder').textContent = '';
 portrait.hidden = !story.drawing;
 if(story.drawing) {
  portrait.onload = () => { $('drawing').classList.remove('revealing'); void portrait.offsetWidth; $('drawing').classList.add('revealing'); drawingTimer = setTimeout(writeNext,reduced?0:4200); };
  portrait.onerror = () => { portrait.hidden = true; $('drawing-placeholder').textContent = 'O desenho não pôde ser carregado.'; writeNext(); };
  portrait.alt = `Desenho de ${story.name}`; portrait.src = story.drawing;
 } else { $('drawing-placeholder').textContent = `O desenho de ${story.name} aparecerá aqui.`; writeNext(); }
}
$('start').onclick = begin;
$('next').onclick = () => {
 if(chapter < story.chapters.length-1) { chapter++; writeNext(); return; }
 show('ending'); $('ending-name').textContent = `Para ${story.name}, com carinho`; $('wish').textContent = story.wish;
 $('seven-stars').replaceChildren(...Array.from({length:7},(_,i) => { const star = document.createElement('span'); star.textContent = '✦'; star.style.animationDelay = `${i*.4}s`; return star; }));
 document.querySelector('.new-year').focus({preventScroll:true});
 if(!reduced) fireworks();
};
$('restart').onclick = () => { cancelAnimationFrame(frame); stopResize(); clearInterval(writingTimer); clearTimeout(drawingTimer); const canvas=$('fireworks'); canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height); begin(); };
  function fireworks() {
    const canvas = $('fireworks'), ctx = canvas.getContext('2d');
    let particles = [], last = 0, began = performance.now();
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    resize(); stopResize(); stopResize = () => window.removeEventListener('resize', resize); window.addEventListener('resize', resize, { passive: true });
    function draw(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (now - last > 1000 && now - began < 18000) {
        last = now; const x = canvas.width * (.15 + Math.random() * .7), y = canvas.height * (.15 + Math.random() * .5);
        for (let i = 0; i < 48; i++) { const angle = Math.random() * Math.PI * 2, speed = Math.random() * 2.5 + .5; particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,hue:0}); }
      }
      particles = particles.filter(p => p.life > 0);
      for (const p of particles) { p.x += p.vx; p.y += p.vy; p.vy += .012; p.life -= .012; ctx.fillStyle = `rgba(65,62,56,${p.life * .7})`; ctx.beginPath(); ctx.arc(p.x,p.y,1.6,0,Math.PI*2); ctx.fill(); }
      if (now - began < 20000) frame = requestAnimationFrame(draw);
      else { ctx.clearRect(0,0,canvas.width,canvas.height); window.removeEventListener('resize', resize); }
    }
    frame = requestAnimationFrame(draw);
  }
document.addEventListener('visibilitychange', () => { if(document.hidden) { stopVoice(); if(playing) setSound(false); } });
})();
