// Title screen, HUD (zone chip + buttons), zone banner, interaction prompt, rest scene, help.
import { $ } from './dom.js';

export function createHud(D, state, music, settings, layers) {
  const S = D.story.ui;
  let bannerT = null;

  // ---- title texts from data/story.json
  const T = D.story.title;
  $('.t-kicker').textContent = T.kicker;
  $('#title h1').textContent = T.title;
  $('.t-lede').innerHTML = '';
  $('.t-lede').append(T.lede, document.createElement('br'), Object.assign(document.createElement('em'), { textContent: T.ledeEm }));

  function zone(id) {
    const z = D.zoneById[id];
    if (!z) return;
    const b = $('#banner');
    b.querySelector('.b-sub').textContent = z.sub;
    b.querySelector('.b-title').textContent = z.title;
    b.querySelector('.b-line').textContent = z.line;
    b.classList.add('show');
    clearTimeout(bannerT);
    bannerT = setTimeout(() => b.classList.remove('show'), 3600);
    $('#zone-name').textContent = z.title;
    $('#zone-sub').textContent = z.period.label;
    document.body.dataset.zone = id;
    document.body.dataset.vignette = z.vignette || 'warm';
    document.documentElement.style.setProperty('--zone-tint', z.tint);
    music.setZone(z.music);
  }

  function prompt(text, x, y) {
    const p = $('#prompt');
    if (!text || layers.current()) { p.hidden = true; return; }
    p.hidden = false;
    $('#prompt-text').textContent = text;
    p.style.left = x + 'px'; p.style.top = y + 'px';
  }

  let restLeave = null;
  function rest(onDone) {
    layers.open('rest');
    document.body.classList.add('resting');
    const box = $('#rest-lines');
    box.innerHTML = '';
    $('#rest').hidden = false;
    const lines = D.story.restPoem;
    lines.forEach((l, i) => {
      const d = document.createElement('div');
      d.textContent = l;
      if (i === lines.length - 1) d.className = 'last';
      box.appendChild(d);
      setTimeout(() => d.classList.add('on'), 1400 + i * 1900);
    });
    let canLeave = false;
    setTimeout(() => canLeave = true, 1500);
    restLeave = () => {
      if (!canLeave) return;
      $('#rest').hidden = true;
      document.body.classList.remove('resting');
      layers.close('rest');
      restLeave = null;
      onDone && onDone();
    };
  }

  function help(open = true) { $('#help-wrap').hidden = !open; open ? layers.open('help') : layers.close('help'); }

  function sound() {
    const m = music.toggleMute();
    settings.muted = m;
    $('#btn-sound').classList.toggle('off', m);
    $('#sound-lbl').textContent = m ? S.soundOff : S.soundOn;
  }
  if (settings.muted) { $('#btn-sound').classList.add('off'); $('#sound-lbl').textContent = S.soundOff; }

  function title(onStart, onSkip) {
    layers.open('title');
    const start = () => {
      if (layers.current() !== 'title') return;
      music.start(settings.muted);
      $('#title').classList.add('gone');
      setTimeout(() => $('#title').hidden = true, 1500);
      $('#hud').hidden = false;
      if ('ontouchstart' in window || navigator.maxTouchPoints > 0) $('#touch').hidden = false;
      layers.close('title');
      onStart();
    };
    $('#t-start').onclick = start;
    $('#t-skip').onclick = () => { start(); setTimeout(onSkip, 400); };
    $('#t-loading').textContent = '';
    $('#t-start').disabled = false;
    $('#t-start').focus();
    return start;
  }

  function loading(p) { $('#t-loading').textContent = `${S.loading} ${Math.round(p * 100)}%`; }

  return { zone, prompt, rest, leaveRest: () => restLeave && restLeave(), help, sound, title, loading };
}
