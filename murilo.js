import { anchors } from './assets/images/murilo/ancoras.js';
import { scenes } from './murilo-scenes.js';
import { images, gifs, audio, narration, motion } from './murilo-assets.js';

const spritePath = name => `assets/images/murilo/${name}.png`;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(text, action, className = 'm-button') {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function illustration(src, alt) {
  const img = element('img');
  img.alt = alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  if (src) img.src = src;
  return img;
}

export function MuriloCharacter(face, pose) {
  const node = element('div', 'm-character');
  node.setAttribute('role', 'img');
  const body = element('img', 'm-body');
  const head = element('img', 'm-head');
  for (const layer of [body, head]) {
    layer.alt = '';
    layer.loading = 'lazy';
    layer.decoding = 'async';
  }
  node.append(body, head);
  // As duas camadas usam a mesma escala. A origem compartilhada é a gola.
  function layer(img, name) {
    const [width, height, x, y] = anchors[name];
    img.style.width = `${width / 6}%`;
    img.style.left = `${(300 - x) / 6}%`;
    img.style.top = `${(476 - y) / 930 * 100}%`;
    img.style.transformOrigin = `${x / width * 100}% ${y / height * 100}%`;
    img.width = width;
    img.height = height;
    img.src = spritePath(name);
  }
  function setFace(next) {
    layer(head, `murilo-rosto-${next}`);
    node.setAttribute('aria-label', `Desenho do Murilo, expressão: ${next}`);
  }
  function setPose(next) {
    layer(body, `murilo-corpo-${next}`);
    node.dataset.pose = next;
  }
  setFace(face);
  setPose(pose);
  return { node, setFace, setPose };
}

export function startMurilo(greeting) {
  const sheet = element('link');
  sheet.rel = 'stylesheet';
  sheet.href = 'murilo.css';
  document.head.append(sheet);
  document.title = scenes[0].text[0];
  document.body.classList.add('murilo-page');

  const main = element('main', 'm-book');
  const toolbar = element('div', 'm-toolbar');
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', 'Controles da história');
  const player = element('audio');
  player.preload = 'none';
  const status = element('p', 'm-status');
  status.setAttribute('role', 'status');
  document.body.replaceChildren(toolbar, main, player, status);

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let motionEnabled = !preference.matches;
  let soundEnabled = true;
  let activeTrack = null;
  let playback = 0;
  let guessTimer;
  let expressionTimer;
  let observer;
  const audioButtons = [];
  const optionalGifs = [];

  const soundButton = button('Som ligado', () => {
    soundEnabled = !soundEnabled;
    if (!soundEnabled) stopAudio();
    soundButton.textContent = soundEnabled ? 'Som ligado' : 'Som desligado';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
  });
  soundButton.setAttribute('aria-pressed', 'true');

  const motionButton = button('', () => {
    motionEnabled = !motionEnabled;
    syncMotion();
  });
  toolbar.append(soundButton, motionButton);

  function syncMotion() {
    document.body.classList.toggle('m-motion', motionEnabled);
    motionButton.textContent = motionEnabled ? 'Animação ligada' : 'Animação pausada';
    motionButton.setAttribute('aria-pressed', String(motionEnabled));
    optionalGifs.forEach(update => update());
    if (!motionEnabled) clearInterval(expressionTimer);
    else {
      const section = document.getElementById('risadas-e-lagrimas');
      if (section?.classList.contains('m-visible')) section.onVisibility?.(true);
    }
  }

  preference.addEventListener('change', event => {
    motionEnabled = !event.matches;
    syncMotion();
  });

  function syncAudio() {
    audioButtons.forEach(({ caption, src, label }) => {
      caption.textContent = activeTrack?.src === src && !player.paused ? 'Pausar ' + label : 'Ouvir ' + label;
    });
  }

  function stopAudio(reset = false) {
    playback++;
    player.pause();
    if (reset) {
      player.removeAttribute('src');
      player.load();
      activeTrack = null;
    }
    syncAudio();
  }

  async function playAudio(src, scope) {
    if (!src || !soundEnabled) {
      if (src && scope !== 'efeito') status.textContent = 'Ative o som para ouvir.';
      return;
    }
    if (scope === 'efeito' && !player.paused) return;
    status.textContent = '';
    if (activeTrack?.src === src && !player.paused) {
      stopAudio();
      return;
    }
    if (activeTrack?.src !== src) {
      stopAudio();
      player.src = src;
      activeTrack = { src, scope };
    }
    const attempt = ++playback;
    try {
      await player.play();
    } catch {
      if (attempt === playback && scope !== 'efeito') status.textContent = 'Não foi possível reproduzir o áudio.';
    }
  }

  ['play', 'pause', 'ended'].forEach(event => player.addEventListener(event, syncAudio));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAudio();
  });

  function audioControl(src, label, scope) {
    const control = button('', () => playAudio(src, scope));
    const caption = element('span', '', 'Ouvir ' + label);
    control.append(caption);
    audioButtons.push({ caption, src, label });
    return control;
  }

  function asset(key, label, fallback = element('span', 'm-placeholder', label), keepText = false) {
    const frame = element('div', 'm-art');
    frame.append(fallback);
    if (images[key]) {
      const img = illustration(images[key], label);
      img.hidden = true;
      img.addEventListener('load', () => { img.hidden = false; fallback.hidden = !keepText; });
      img.addEventListener('error', () => { img.hidden = true; fallback.hidden = false; });
      frame.append(img);
    }
    return frame;
  }

  function decoration(text, className = 'm-doodles') {
    const node = element('div', className, text);
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function balloon(label, words, number = false) {
    const control = button(label, () => {
      if (control.dataset.popped) return;
      control.dataset.popped = 'true';
      control.setAttribute('aria-disabled', 'true');
      control.firstElementChild.textContent = words;
      control.setAttribute('aria-label', words);
      playAudio(audio.pop, 'efeito');
    }, 'm-balloon');
    control.replaceChildren(element('span', '', label));
    if (number) control.classList.add('m-number');
    control.setAttribute('aria-label', 'Estourar balão ' + label);
    return control;
  }

  function character(scene, section) {
    const actor = MuriloCharacter(...scene.pose);
    const stage = element('div', 'm-stage');
    stage.append(actor.node);
    if (gifs[scene.gif]) {
      const img = illustration('', 'Desenho animado do Murilo');
      img.hidden = true;
      img.loading = 'eager';
      let loaded = false;
      function update() {
        const show = motionEnabled && section.classList.contains('m-visible') && !stage.hidden;
        if (show && !img.hasAttribute('src')) img.src = gifs[scene.gif];
        if (!show && img.hasAttribute('src')) {
          img.removeAttribute('src');
          loaded = false;
        }
        img.hidden = !(show && loaded);
        actor.node.classList.toggle('m-gif-active', !img.hidden);
      }
      img.addEventListener('load', () => { loaded = img.hasAttribute('src'); update(); });
      img.addEventListener('error', () => { loaded = false; img.hidden = true; actor.node.classList.remove('m-gif-active'); });
      stage.append(img);
      optionalGifs.push(update);
      section.onVisibility = update;
    }
    if (scene.id === 'adivinhe') {
      stage.hidden = true;
      const reveal = (manual = false) => {
        if (!stage.hidden) return;
        clearTimeout(guessTimer);
        stage.hidden = false;
        revealButton.hidden = true;
        stage.classList.add('m-plop');
        section.onVisibility?.(section.classList.contains('m-visible'));
        if (manual) playAudio(audio.plop, 'efeito');
      };
      const revealButton = button('Revelar agora', () => {
        reveal(true);
        actor.node.tabIndex = -1;
        actor.node.focus({ preventScroll: true });
      });
      const placeholder = element('div', 'm-guess');
      placeholder.append(revealButton, stage);
      section.append(placeholder);
      section.onFirstVisit = () => { guessTimer = setTimeout(reveal, motion.guessDelay); };
      return;
    }
    section.append(stage);
    if (scene.alternate) {
      section.onVisibility = visible => {
        clearInterval(expressionTimer);
        if (!visible || !motionEnabled) {
          actor.setFace(scene.pose[0]);
          return;
        }
        let alternate = false;
        expressionTimer = setInterval(() => {
          alternate = !alternate;
          actor.setFace(alternate ? scene.alternate : scene.pose[0]);
        }, motion.expressionInterval);
      };
    }
  }

  function farmLine(line, index) {
    const row = element('div', 'm-sequence');
    row.append(element('p', '', line));
    const animal = ['vaca', 'pato', 'galinha'][index];
    if (animal) {
      row.append(asset(animal, animal));
      if (audio[animal]) row.append(audioControl(audio[animal], `som de ${animal}`, 'fazenda'));
    }
    return row;
  }

  function farmMusic(section) {
    const label = 'Seu Lobato tinha um sítio';
    const control = audio.fazenda ? audioControl(audio.fazenda, label, 'fazenda') : button(label, () => {});
    const piano = spritePath('piano-infantil');
    const img = illustration(images.fazendeiro || piano, '');
    img.addEventListener('error', () => {
      if (img.getAttribute('src') !== piano) img.src = piano;
    });
    control.classList.add('m-music');
    control.prepend(img);
    control.disabled = !audio.fazenda;
    section.append(control);
    if (control.disabled) section.append(element('small', '', 'Música em preparação'));
  }

  function finale(section) {
    const sky = element('div', 'm-sky');
    sky.setAttribute('aria-hidden', 'true');
    for (const [x, y, delay] of [[16, 24, 0], [82, 23, -2], [74, 60, -4], [20, 74, -3]]) {
      const burst = element('div', 'm-burst');
      burst.style.cssText = `left:${x}%;top:${y}%;animation-delay:${delay}s`;
      for (let i = 0; i < 10; i++) {
        const spark = element('i');
        spark.style.setProperty('--angle', `${i * 36}deg`);
        burst.append(spark);
      }
      sky.append(burst);
    }
    for (const [x, y, tilt] of [[13, 36, 24], [10, 54, -32], [29, 13, 50], [66, 12, -18],
      [89, 38, 32], [85, 77, 16], [72, 87, -38], [25, 87, 26]]) {
      const confetti = element('i', 'm-confetti');
      confetti.style.cssText = `left:${x}%;top:${y}%;transform:rotate(${tilt}deg)`;
      sky.append(confetti);
    }
    section.prepend(sky);
    section.append(decoration('✦　★　✧　★　✦'), button('Voltar ao início', () => reset(true)));
  }

  function createScene(scene) {
    const section = element('section', 'm-scene');
    section.id = scene.id;
    const { id, text } = scene;
    if (scene.balloon) section.append(balloon(String(scene.balloon), text[0], true));
    else if (id === 'mumu') {
      const group = element('div', 'm-items');
      group.append(...['Isso mesmo!', 'Era o Murilo!', 'Também conhecido como MuMu!'].map(words => balloon(words, words)));
      section.append(group);
    } else if (id === 'aniversario') {
      section.append(element('p', '', text[0]));
      const answer = element('div', 'm-sequence');
      answer.append(element('p', 'm-answer', text[1]), element('p', '', text[2]));
      section.append(answer);
    } else if (scene.sequential) {
      text.forEach((line, index) => {
        if (id === 'fazenda') section.append(farmLine(line, index));
        else section.append(element('div', 'm-sequence', line));
      });
    } else {
      text.forEach((line, index) => {
        const title = id === 'abertura' || id === 'feliz-2027' || (id === 'capa-2027' && index === 1);
        const node = element(title ? (id === 'abertura' ? 'h1' : 'h2') : 'p', '', line);
        if (id === 'capa-2027' && index === 1) section.append(asset('livro-2027', '', node, true));
        else section.append(node);
      });
    }

    if (scene.art) {
      const label = scene.art === 'aniversario' ? 'Aniversário no Tio Rex' : scene.art.replaceAll('-', ' ');
      const photo = asset(scene.art, label);
      photo.classList.add('m-photo');
      section.append(photo);
    }
    if (scene.pose) character(scene, section);
    if (narration[id]) section.append(audioControl(narration[id], 'a narração', id));

    switch (id) {
      case 'abertura': {
        section.prepend(decoration('✧　✦　✧'));
        if (greeting) section.append(audioControl(greeting, 'as boas-vindas', id));
        const next = element('a', 'm-down', 'Role para ler ↓');
        next.href = '#era-uma-vez';
        section.append(next);
        break;
      }
      case 'diversao':
        section.append(illustration(spritePath('notas-musicais'), 'Notas musicais'));
        break;
      case 'musica':
        farmMusic(section);
        break;
      case 'personagens-favoritos':
        section.append(asset('galinha-pintadinha', 'Galinha Pintadinha'), asset('talking-tom', 'Talking Tom'), asset('outfit7', 'Outfit7'));
        break;
      case 'crescendo': {
        const items = element('div', 'm-items');
        for (const [name, label] of [['microfone-infantil', 'Microfone'], ['piano-infantil', 'Piano'], ['bola-azul', 'Bola azul']]) {
          items.append(illustration(spritePath(name), label));
        }
        items.append(asset('violao', 'Violão de brinquedo'));
        section.append(items);
        break;
      }
      case 'passagem-do-tempo':
        section.append(asset('calendario', 'Calendário', element('span', 'm-calendar', '2026')));
        break;
      case 'dezembro':
        section.append(asset('calendario', 'Calendário', element('span', 'm-calendar', '31 de dezembro')),
          asset('presentes', 'Caixa de presentes', decoration('✦', 'm-gift')));
        break;
      case 'ultima-pagina':
      case 'novo-livro':
        section.append(asset(id === 'ultima-pagina' ? 'livro-2026' : 'livro-2027', 'Livro aberto',
          element('span', 'm-pages', id === 'ultima-pagina' ? '2026' : '365')));
        break;
      case 'votos':
        section.append(decoration('✦　♡　✧'));
        break;
      case 'feliz-2027':
        finale(section);
        break;
    }
    return section;
  }

  function onIntersection(entries) {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('m-visible', isIntersecting);
      target.onVisibility?.(isIntersecting);
      if (isIntersecting && !target.classList.contains('m-seen')) {
        target.classList.add('m-seen');
        target.onFirstVisit?.();
      }
      if (target.classList.contains('m-farm') && !isIntersecting && activeTrack?.scope === 'fazenda') stopAudio();
    }
  }

  function reset(returnToTop = false) {
    stopAudio(true);
    status.textContent = '';
    clearTimeout(guessTimer);
    clearInterval(expressionTimer);
    observer?.disconnect();
    audioButtons.length = 0;
    optionalGifs.length = 0;
    main.replaceChildren();

    const farm = element('div', 'm-farm');
    for (const scene of scenes) {
      const section = createScene(scene);
      if (scene.id === 'musica' || scene.id === 'fazenda') {
        if (!farm.isConnected) main.append(farm);
        farm.append(section);
      } else main.append(section);
    }
    const targets = main.querySelectorAll('.m-scene, .m-sequence, .m-farm');
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(onIntersection);
      targets.forEach(target => observer.observe(target));
    }
    syncMotion();
    if (returnToTop) {
      history.replaceState(history.state, '', location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: 'instant' });
      const title = main.querySelector('h1');
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }

  reset();
}
