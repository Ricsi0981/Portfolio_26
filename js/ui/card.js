// The editorial project card (+ live viewer) and the "how was it made" page.
import { $, $$, esc, lineText } from './dom.js';

export function createCard(D, state, music, layers) {
  const S = D.story.ui;
  let list = [], idx = 0, opts = {};

  function setHeadings(a, b) { const h = $$('.c-text h3'); h[0].textContent = a; h[1].textContent = b; }

  function open(ids, o = {}) {
    list = ids; idx = 0; opts = o;
    layers.open('card');
    $('#card-wrap').hidden = false;
    setHeadings(S.cardTask, S.cardLearned);
    $('#c-open').textContent = S.cardOpen;
    $('#c-try').textContent = S.cardTry;
    $('.c-author').textContent = S.cardAuthor;
    const tabs = $('#c-tabs');
    tabs.innerHTML = '';
    if (ids.length > 1) ids.forEach((id, i) => {
      const b = document.createElement('button');
      b.textContent = D.projects[id].title;
      b.onclick = () => show(i);
      tabs.appendChild(b);
    });
    show(0);
    music.chime(true);
  }

  function show(i) {
    idx = i;
    const id = list[i], p = D.projects[id], z = D.zoneById[p.zone];
    state.markSeen(id);
    [...$('#c-tabs').children].forEach((b, k) => b.classList.toggle('on', k === i));
    $('#c-kicker').textContent = `${z.period.name} — ${z.period.label} · ${p.date}`;
    $('#c-title').textContent = p.title;
    const owner = opts.villager || D.projectOwner[id];
    const v = D.villagers[owner];
    if (v?.dialogue?.work?.length) {
      const w = v.dialogue.work;
      const q = w[Math.min(w.length - 1, 1 + (i % Math.max(1, w.length - 1)))];
      $('#c-quote').innerHTML = `„${esc(lineText(q))}”<cite>— ${esc(v.name)}, ${esc(v.role)}</cite>`;
      $('#c-quote').hidden = false;
    } else $('#c-quote').hidden = true;
    $('#c-task').textContent = p.task;
    $('#c-learned').textContent = p.learned;
    $('#c-note').hidden = !p.note;
    if (p.note) $('#c-note').innerHTML = `<b>${esc(S.cardNote)}</b> ${esc(p.note)}`;
    $('#c-tags').innerHTML = p.tags.map(t => `<li>${esc(t)}</li>`).join('');
    closeViewer();
    if (p.notes) {
      $('#c-shot').hidden = true;
      const pre = $('#c-notes');
      pre.hidden = false; pre.textContent = S.notesLoading;
      const dir = p.url.slice(0, p.url.lastIndexOf('/') + 1);
      Promise.all((D.story.notesFiles || []).map(f => fetch(dir + f).then(r => r.ok ? r.text() : '').catch(() => '')))
        .then(t => { pre.textContent = t.filter(Boolean).map(s => s.trim()).join('\n\n— — —\n\n'); });
      $('#c-try').hidden = true;
    } else {
      $('#c-notes').hidden = true; $('#c-shot').hidden = false;
      $('#c-img').src = p.img; $('#c-img').alt = `${p.title} — ${S.cardShotAlt}`;
      $('#c-try').hidden = false;
    }
    $('#c-open').href = p.url;
    $('#card').scrollTop = 0;
  }

  function openViewer() {
    const p = D.projects[list[idx]];
    $('#c-shot').hidden = true; $('#c-viewer').hidden = false;
    $('#v-url').textContent = p.url;
    $('#v-frame').src = p.url;
  }
  function closeViewer() {
    $('#c-viewer').hidden = true; $('#c-viewer').classList.remove('full');
    $('#v-frame').removeAttribute('src');
    if (list.length && !D.projects[list[idx]]?.notes) $('#c-shot').hidden = false;
  }

  function howto(o = {}) {
    const H = D.story.howto;
    list = []; opts = o;
    layers.open('card');
    $('#card-wrap').hidden = false;
    $('#c-tabs').innerHTML = '';
    $('#c-kicker').textContent = S.howtoKicker;
    $('#c-title').textContent = H.title;
    $('#c-quote').hidden = false;
    $('#c-quote').innerHTML = `„${esc(S.howtoQuote)}”<cite>— ${esc(S.howtoQuoteBy)}</cite>`;
    const block = secs => secs.map(s => `<b>${esc(s.h)}.</b> ${esc(s.p)}`).join('<br><br>');
    $('#c-task').innerHTML = block(H.sections.slice(0, 3));
    $('#c-learned').innerHTML = block(H.sections.slice(3));
    setHeadings(S.howtoH1, S.howtoH2);
    $('#c-note').hidden = true;
    $('#c-tags').innerHTML = S.howtoTags.map(t => `<li>${esc(t)}</li>`).join('');
    $('#c-notes').hidden = true; $('#c-viewer').hidden = true; $('#c-shot').hidden = false;
    $('#c-img').src = 'assets/gen/minimap.png'; $('#c-img').alt = S.howtoImgAlt;
    $('#c-try').hidden = true;
    $('#c-open').href = D.story.repo; $('#c-open').textContent = S.howtoLink;
    music.chime(true);
  }

  function close() {
    if ($('#c-viewer').classList.contains('full')) { $('#c-viewer').classList.remove('full'); return false; }
    closeViewer();
    $('#card-wrap').hidden = true;
    layers.close('card');
    return opts.back || true;
  }

  $('#c-try').onclick = openViewer;
  $('#v-close').onclick = closeViewer;
  $('#v-full').onclick = () => $('#c-viewer').classList.toggle('full');

  return { open, howto, close };
}
