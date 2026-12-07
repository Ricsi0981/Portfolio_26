/* ============================================================
   UI: dialogue, project cards, journal, banners, rest scene.
   The game talks to it through window.UI; it talks back through window.Game.
   ============================================================ */
(function () {
  const $ = s => document.querySelector(s);
  const UI = {};
  const V = window.VILLAGERS, P = window.PROJECTS;
  const ALL_PROJECTS = Object.keys(P);

  // ---------------------------------------------------------- persistence
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('hz_' + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('hz_' + k, JSON.stringify(v)); } catch (e) { } }
  };
  let seen = new Set(store.get('seen', []));
  let met = store.get('met', {});
  let heartSeen = new Set(store.get('heart', []));
  let gossipIdx = store.get('gossip', {});

  function markSeen(id) {
    if (!seen.has(id)) { seen.add(id); store.set('seen', [...seen]); }
    updateProgress();
  }
  function updateProgress() {
    const n = ALL_PROJECTS.filter(id => seen.has(id)).length;
    $('#progress-mini').textContent = `${n}/${ALL_PROJECTS.length}`;
    $('#j-count').textContent = `${n} / ${ALL_PROJECTS.length} munkát láttál`;
    $('#j-bar').style.width = (n / ALL_PROJECTS.length * 100) + '%';
  }
  UI.seenCount = () => ALL_PROJECTS.filter(id => seen.has(id)).length;
  UI.total = ALL_PROJECTS.length;

  // ---------------------------------------------------------- modal state
  let openLayer = null;            // 'dialogue' | 'card' | 'journal' | 'help' | 'rest' | 'title'
  let closedAt = 0;
  UI.isBusy = () => !!openLayer;
  UI.justClosed = () => performance.now() - closedAt < 250;
  function stampClose() { closedAt = performance.now(); }
  UI.layer = () => openLayer;

  // ---------------------------------------------------------- dialogue
  let queue = [], typing = null, fullText = '', onQueueDone = null, choiceMode = false, choiceSel = 0, curChoices = [];
  let speaker = null;  // villager id
  let pitch = 300;

  function setSpeaker(id, line) {
    const isKnight = line && typeof line === 'object' && line.who === 'lovag';
    const who = isKnight ? 'lovag' : id;
    const face = $('#d-face');
    const fctx = face.getContext('2d');
    fctx.clearRect(0, 0, 48, 48);
    if (window.Game && Game.drawPortrait) Game.drawPortrait(fctx, who);
    if (isKnight) {
      $('#d-name').textContent = 'Te';
      $('#d-role').textContent = 'a hazatért lovag';
    } else if (V[id]) {
      $('#d-name').textContent = V[id].name;
      $('#d-role').textContent = V[id].role;
    } else {
      $('#d-name').textContent = (window.SPOTS_TEXT[id] || {}).title || '';
      $('#d-role').textContent = '';
    }
    $('#d-text').className = isKnight ? 'thought' : '';
    if (id === 'remete' && !isKnight) $('#d-text').className = 'term';
    pitch = isKnight ? 220 : ({ kovacs: 120, halasz: 160, nagyi: 260, remete: 600, gyerek1: 520, gyerek2: 560, buvesz: 500 }[id] || 300 + (id.length * 37) % 200);
  }

  function typeLine(line) {
    const txt = typeof line === 'object' ? line.t : line;
    setSpeaker(speaker, line);
    fullText = txt;
    const el = $('#d-text');
    el.textContent = '';
    $('#d-next').style.visibility = 'hidden';
    $('.d-portrait').classList.add('talk');
    let i = 0;
    clearInterval(typing);
    typing = setInterval(() => {
      i += 1;
      el.textContent = txt.slice(0, i);
      if (i % 2 === 0 && /\S/.test(txt[i - 1] || '')) Music.blip(pitch);
      if (i >= txt.length) finishTyping();
    }, 22);
  }
  function finishTyping() {
    clearInterval(typing); typing = null;
    $('#d-text').textContent = fullText;
    $('.d-portrait').classList.remove('talk');
    $('#d-next').style.visibility = queue.length || !choiceMode ? 'visible' : 'hidden';
  }

  function advance() {
    if (openLayer !== 'dialogue') return;
    if (typing) { finishTyping(); return; }
    if (choiceMode) { pickChoice(choiceSel); return; }
    if (queue.length) { typeLine(queue.shift()); return; }
    const cb = onQueueDone; onQueueDone = null;
    if (cb) cb(); else closeDialogue();
  }
  UI.advance = advance;

  function say(lines, then) {
    choiceMode = false;
    $('#d-choices').innerHTML = '';
    queue = lines.slice();
    onQueueDone = then || null;
    typeLine(queue.shift());
  }

  function choices(list) {
    // list: [{label, fn}]
    choiceMode = true;
    curChoices = list;
    choiceSel = 0;
    const box = $('#d-choices');
    box.innerHTML = '';
    list.forEach((c, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<span class="num">${i + 1}</span>${c.label}`;
      b.onclick = (e) => { e.stopPropagation(); pickChoice(i); };
      b.onmouseenter = () => { choiceSel = i; markSel(); };
      box.appendChild(b);
    });
    markSel();
    $('#d-next').style.visibility = 'hidden';
  }
  function markSel() { [...$('#d-choices').children].forEach((b, i) => b.classList.toggle('sel', i === choiceSel)); }
  function pickChoice(i) {
    const c = curChoices[i];
    if (!c) return;
    choiceMode = false;
    $('#d-choices').innerHTML = '';
    c.fn();
  }
  UI.moveChoice = (d) => { if (!choiceMode) return false; choiceSel = (choiceSel + d + curChoices.length) % curChoices.length; markSel(); return true; };
  UI.pickNumber = (n) => { if (choiceMode && curChoices[n]) { pickChoice(n); return true; } return false; };

  function openDialogue() {
    openLayer = 'dialogue';
    $('#dialogue').hidden = false;
    $('#prompt').hidden = true;
  }
  function closeDialogue() {
    clearInterval(typing); typing = null;
    $('#dialogue').hidden = true;
    openLayer = null;
    choiceMode = false;
    stampClose();
    if (window.Game) Game.onDialogueClosed(speaker);
  }
  UI.closeDialogue = closeDialogue;

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  UI.talk = function (id) {
    const v = V[id];
    if (!v) return;
    speaker = id;
    openDialogue();
    const count = met[id] || 0;
    met[id] = count + 1;
    store.set('met', met);
    let opening;
    if (v.gossipOnly) {
      const k = gossipIdx[id] || 0;
      opening = (count === 0 ? v.greet : [pick(v.again)]).concat([v.gossip[k % v.gossip.length]]);
      gossipIdx[id] = k + 1; store.set('gossip', gossipIdx);
    } else {
      opening = count === 0 ? v.greet : [pick(v.again)];
    }
    // heart hint: on the third visit (or the second, for people without a project)
    if (v.heart && !heartSeen.has(id) && count >= (v.projects.length ? 2 : 1) && !v.gossipOnly) {
      opening = opening.concat([v.heart]);
      heartSeen.add(id); store.set('heart', [...heartSeen]);
    }
    say(opening, () => menu(id));
  };

  function menu(id) {
    const v = V[id];
    const list = [];
    if (v.projects.length) list.push({ label: v.projects.length > 1 ? 'Mutasd, min dolgoztunk!' : 'Mutasd, min dolgoztunk!', fn: () => say(v.work, () => { closeDialogue(); UI.card(v.projects, { villager: id }); }) });
    if (v.scribe) {
      list.push({ label: 'Hogyan készült a falu?', fn: () => say(v.work, () => { closeDialogue(); UI.howto(); }) });
      list.push({ label: 'Mutasd az összes munkát!', fn: () => { closeDialogue(); UI.journal(); } });
    }
    if (v.self && !v.gossipOnly) list.push({ label: v.kid ? 'Mit csinálsz?' : 'Mesélj magadról!', fn: () => say(v.self, () => menu(id)) });
    if (v.gossip && !v.gossipOnly) list.push({ label: 'Mi újság a faluban?', fn: () => say([pick(v.gossip)], () => menu(id)) });
    if (v.gossipOnly) list.push({ label: 'Még valami?', fn: () => { const k = gossipIdx[id] || 0; gossipIdx[id] = k + 1; store.set('gossip', gossipIdx); say([v.gossip[k % v.gossip.length]], () => menu(id)); } });
    list.push({ label: 'Viszlát!', fn: closeDialogue });
    choices(list);
  }

  UI.spot = function (id, opts = {}) {
    const s = window.SPOTS_TEXT[id];
    if (!s) return;
    speaker = id;
    openDialogue();
    let lines = s.lines.slice();
    if (s.progress) {
      const n = UI.seenCount();
      lines.push(n === UI.total ? `Minden munkát láttál, mind a ${UI.total}-at. A falu büszke rád.` : `Eddig ${n} munkát láttál a ${UI.total}-ból. Délre még vár néhány falusi.`);
    }
    if (id === 'kapu') Music.rattle();
    say(lines, () => {
      if (s.project) { closeDialogue(); UI.card([s.project], {}); }
      else closeDialogue();
    });
  };

  // ---------------------------------------------------------- project card
  let cardList = [], cardIdx = 0, cardOpts = {};
  UI.card = function (ids, opts = {}) {
    cardList = ids; cardIdx = 0; cardOpts = opts;
    openLayer = 'card';
    $('#card-wrap').hidden = false;
    const tabs = $('#c-tabs');
    tabs.innerHTML = '';
    if (ids.length > 1) {
      ids.forEach((id, i) => {
        const b = document.createElement('button');
        b.textContent = P[id].title;
        b.onclick = () => showCard(i);
        tabs.appendChild(b);
      });
    }
    showCard(0);
    Music.chime(true);
  };

  function showCard(i) {
    cardIdx = i;
    const id = cardList[i], p = P[id];
    markSeen(id);
    [...$('#c-tabs').children].forEach((b, k) => b.classList.toggle('on', k === i));
    const per = window.PERIODS[p.period];
    $('#c-kicker').textContent = `${per.name} — ${per.sub.split(' · ')[0]} · ${p.date}`;
    $('#c-title').textContent = p.title;
    const vid = cardOpts.villager || Object.keys(V).find(k => V[k].projects.includes(id));
    const v = V[vid];
    if (v && v.work && v.work.length) {
      const q = v.work[Math.min(v.work.length - 1, 1 + (i % Math.max(1, v.work.length - 1)))];
      $('#c-quote').innerHTML = `„${escapeHtml(typeof q === 'object' ? q.t : q)}”<cite>— ${escapeHtml(v.name)}, ${escapeHtml(v.role)}</cite>`;
      $('#c-quote').hidden = false;
    } else $('#c-quote').hidden = true;
    $('#c-task').textContent = p.task;
    $('#c-learned').textContent = p.learned;
    if (p.note) { $('#c-note').hidden = false; $('#c-note').innerHTML = `<b>Őszintén:</b> ${escapeHtml(p.note)}`; } else $('#c-note').hidden = true;
    $('#c-tags').innerHTML = p.tags.map(t => `<li>${escapeHtml(t)}</li>`).join('');
    // media
    closeViewer();
    if (p.notes) {
      $('#c-shot').hidden = true;
      const pre = $('#c-notes');
      pre.hidden = false;
      pre.textContent = 'Betöltés…';
      Promise.all(['szelektorok.txt', 'jegyzet1.txt', 'felevi-gyujtes.txt'].map(f => fetch('projektek/regi/jegyzetek/' + f).then(r => r.ok ? r.text() : '').catch(() => '')))
        .then(t => { pre.textContent = t.filter(Boolean).map(s => s.trim()).join('\n\n— — —\n\n') || 'A jegyzetek a projektek/regi/jegyzetek mappában vannak.'; });
      $('#c-try').hidden = true;
    } else {
      $('#c-notes').hidden = true;
      $('#c-shot').hidden = false;
      $('#c-img').src = p.img;
      $('#c-img').alt = p.title + ' — képernyőkép';
      $('#c-try').hidden = false;
    }
    $('#c-open').href = p.url;
    $('#card').scrollTop = 0;
  }

  function openViewer() {
    const p = P[cardList[cardIdx]];
    $('#c-shot').hidden = true;
    $('#c-viewer').hidden = false;
    $('#v-url').textContent = p.url;
    $('#v-frame').src = p.url;
  }
  function closeViewer() {
    $('#c-viewer').hidden = true;
    $('#c-viewer').classList.remove('full');
    $('#v-frame').removeAttribute('src');
    if (!P[cardList[cardIdx]]?.notes) $('#c-shot').hidden = false;
  }
  function closeCard() {
    closeViewer();
    $('#card-wrap').hidden = true;
    openLayer = null;
    stampClose();
    if (cardOpts.back === 'journal') UI.journal();
  }
  UI.closeCard = closeCard;

  UI.howto = function () {
    openLayer = 'card';
    cardOpts = {};
    cardList = [];
    $('#card-wrap').hidden = false;
    $('#c-tabs').innerHTML = '';
    $('#c-kicker').textContent = 'Az írnok jegyzetei · a feladat MI-része';
    $('#c-title').textContent = window.HOWTO.title;
    $('#c-quote').hidden = false;
    $('#c-quote').innerHTML = `„A munkák Ricsiéi. A falu közös.”<cite>— Az írnok (Claude)</cite>`;
    const sec = window.HOWTO.sections;
    $('#c-task').innerHTML = sec.slice(0, 3).map(s => `<b>${s.h}.</b> ${escapeHtml(s.p)}`).join('<br><br>');
    $('#c-learned').innerHTML = sec.slice(3).map(s => `<b>${s.h}.</b> ${escapeHtml(s.p)}`).join('<br><br>');
    $('#c-note').hidden = true;
    $('#c-tags').innerHTML = ['Claude (Anthropic)', 'Phaser 3', 'Python + Pillow', 'Web Audio API', 'GitHub Pages'].map(t => `<li>${t}</li>`).join('');
    $('#c-notes').hidden = true; $('#c-viewer').hidden = true;
    $('#c-shot').hidden = false;
    $('#c-img').src = 'assets/minimap.png';
    $('#c-img').alt = 'A falu térképe: minden pixel kódból rajzolva';
    $('#c-try').hidden = true;
    $('#c-open').href = 'https://github.com/Ricsi0981/Portfolio_26';
    $('#c-open').textContent = 'Forráskód a GitHubon ↗';
    document.querySelector('.c-text h3').textContent = 'Ötlet, munkamegosztás, technika';
    document.querySelectorAll('.c-text h3')[1].textContent = 'Zene, kód és tanulság';
    Music.chime(true);
    const restore = () => {
      $('#c-open').textContent = 'Megnyitás új lapon ↗';
      document.querySelector('.c-text h3').textContent = 'A feladat';
      document.querySelectorAll('.c-text h3')[1].textContent = 'Amit tanultam';
    };
    UI._restoreCard = restore;
  };

  // ---------------------------------------------------------- journal
  UI.journal = function () {
    if (UI._restoreCard) { UI._restoreCard(); UI._restoreCard = null; }
    openLayer = 'journal';
    $('#journal-wrap').hidden = false;
    const list = $('#j-list');
    list.innerHTML = '';
    const ownerOf = id => Object.keys(V).find(k => V[k].projects.includes(id));
    ['regi', 'uj', 'jovo'].forEach(per => {
      const P_ = window.PERIODS[per];
      const sec = document.createElement('section');
      sec.className = 'j-period';
      sec.innerHTML = `<div class="j-period-head"><h3>${P_.name}</h3><span>${P_.sub}</span></div>`;
      const grid = document.createElement('div');
      grid.className = 'j-grid';
      if (per === 'jovo') {
        for (let k = 0; k < 3; k++) {
          const d = document.createElement('div');
          d.className = 'j-item future';
          d.textContent = ['Hamarosan.', 'Ez a hely még üres.', 'Jövő tavasszal.'][k];
          grid.appendChild(d);
        }
      } else {
        ALL_PROJECTS.filter(id => P[id].period === per).forEach(id => {
          const p = P[id];
          const owner = ownerOf(id);
          const b = document.createElement('button');
          b.className = 'j-item';
          b.innerHTML = (p.img ? `<img src="${p.img}" alt="" loading="lazy">` : `<div class="j-noimg">jegyzetek</div>`) +
            `<div class="j-t">${escapeHtml(p.title)}</div><div class="j-m">${escapeHtml(p.date)}${owner ? ' · ' + escapeHtml(V[owner].name) : ' · hirdetőtábla'}</div>` +
            (seen.has(id) ? '<span class="j-seen">✓ láttad</span>' : '');
          b.onclick = () => { $('#journal-wrap').hidden = true; UI.card([id], { back: 'journal' }); };
          grid.appendChild(b);
        });
      }
      sec.appendChild(grid);
      list.appendChild(sec);
    });
    const extra = document.createElement('div');
    extra.className = 'j-extra';
    extra.innerHTML = `<button class="btn" id="j-howto">Hogyan készült? (MI)</button><button class="btn" id="j-reset">Újrakezdés</button>`;
    list.appendChild(extra);
    $('#j-howto').onclick = () => { $('#journal-wrap').hidden = true; UI.howto(); cardOpts.back = 'journal'; };
    $('#j-reset').onclick = () => {
      if (!confirm('Biztosan elfelejted, kivel beszéltél és mit láttál?')) return;
      ['seen', 'met', 'heart', 'gossip'].forEach(k => { try { localStorage.removeItem('hz_' + k); } catch (e) { } });
      seen = new Set(); met = {}; heartSeen = new Set(); gossipIdx = {};
      updateProgress(); UI.journal();
    };
    updateProgress();
  };
  function closeJournal() { $('#journal-wrap').hidden = true; openLayer = null; stampClose(); }

  UI.help = function () { openLayer = 'help'; $('#help-wrap').hidden = false; };
  function closeHelp() { $('#help-wrap').hidden = true; openLayer = null; stampClose(); }

  UI.closeTop = function () {
    if (openLayer === 'card') { if ($('#c-viewer').classList.contains('full')) { $('#c-viewer').classList.remove('full'); return; } if (UI._restoreCard) { UI._restoreCard(); UI._restoreCard = null; } closeCard(); }
    else if (openLayer === 'journal') closeJournal();
    else if (openLayer === 'help') closeHelp();
    else if (openLayer === 'dialogue') closeDialogue();
  };

  // ---------------------------------------------------------- banner, zone chip, prompt
  let bannerT = null;
  UI.banner = function (zone) {
    const z = window.ZONE_TEXT[zone];
    const b = $('#banner');
    b.querySelector('.b-sub').textContent = z.sub;
    b.querySelector('.b-title').textContent = z.title;
    b.querySelector('.b-line').textContent = z.line;
    b.classList.add('show');
    clearTimeout(bannerT);
    bannerT = setTimeout(() => b.classList.remove('show'), 3600);
    $('#zone-name').textContent = z.title;
    $('#zone-sub').textContent = z.sub.split(' · ')[0];
    document.body.dataset.zone = zone;
  };

  UI.prompt = function (text, x, y) {
    const p = $('#prompt');
    if (!text || openLayer) { p.hidden = true; return; }
    p.hidden = false;
    $('#prompt-text').textContent = text;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
  };

  // ---------------------------------------------------------- rest scene
  UI.rest = function (onDone) {
    openLayer = 'rest';
    document.body.classList.add('resting');
    const box = $('#rest-lines');
    box.innerHTML = '';
    $('#rest').hidden = false;
    const lines = window.REST_POEM;
    lines.forEach((l, i) => {
      const d = document.createElement('div');
      d.textContent = l;
      if (i === lines.length - 1) d.className = 'last';
      box.appendChild(d);
      setTimeout(() => d.classList.add('on'), 1400 + i * 1900);
    });
    let canLeave = false;
    setTimeout(() => canLeave = true, 1500);
    UI._restLeave = () => {
      if (!canLeave) return;
      $('#rest').hidden = true;
      document.body.classList.remove('resting');
      openLayer = null;
      stampClose();
      UI._restLeave = null;
      onDone && onDone();
    };
  };

  // ---------------------------------------------------------- title
  UI.title = function (onStart) {
    openLayer = 'title';
    const start = () => {
      if (openLayer !== 'title') return;
      Music.start();
      $('#title').classList.add('gone');
      setTimeout(() => $('#title').hidden = true, 1500);
      $('#hud').hidden = false;
      openLayer = null;
      onStart();
    };
    $('#t-start').onclick = start;
    $('#t-skip').onclick = () => { start(); setTimeout(() => UI.journal(), 400); };
    UI._titleStart = start;
  };
  UI.ready = function () { $('#t-loading').textContent = ''; $('#t-start').focus(); };

  // ---------------------------------------------------------- wiring
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  document.addEventListener('DOMContentLoaded', () => {
    $('#c-close').onclick = () => UI.closeTop();
    $('#j-close').onclick = closeJournal;
    $('#h-close').onclick = closeHelp;
    $('#card-wrap').addEventListener('click', e => { if (e.target.id === 'card-wrap') UI.closeTop(); });
    $('#journal-wrap').addEventListener('click', e => { if (e.target.id === 'journal-wrap') closeJournal(); });
    $('#help-wrap').addEventListener('click', e => { if (e.target.id === 'help-wrap') closeHelp(); });
    $('#c-try').onclick = openViewer;
    $('#v-close').onclick = closeViewer;
    $('#v-full').onclick = () => $('#c-viewer').classList.toggle('full');
    $('#dialogue').addEventListener('click', () => advance());
    $('#btn-journal').onclick = () => { if (!openLayer) UI.journal(); else if (openLayer === 'journal') closeJournal(); };
    $('#btn-help').onclick = () => { if (!openLayer) UI.help(); else if (openLayer === 'help') closeHelp(); };
    $('#btn-sound').onclick = () => { const m = Music.toggleMute(); $('#btn-sound').classList.toggle('off', m); $('#sound-lbl').textContent = m ? 'Néma' : 'Hang'; };
    try { if (localStorage.getItem('hz_muted') === '1') { $('#btn-sound').classList.add('off'); $('#sound-lbl').textContent = 'Néma'; } } catch (e) { }
    updateProgress();

    document.addEventListener('keydown', e => {
      const k = e.key;
      if (openLayer === 'title') { if (k === 'Enter' || k === ' ' || k === 'e' || k === 'E') { e.preventDefault(); UI._titleStart(); } return; }
      if (openLayer === 'rest') { UI._restLeave && UI._restLeave(); return; }
      if (k === 'Escape') { UI.closeTop(); return; }
      if (openLayer === 'dialogue') {
        if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter') { e.preventDefault(); advance(); }
        else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 's' || k === 'd') UI.moveChoice(1);
        else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'w' || k === 'a') UI.moveChoice(-1);
        else if (/^[1-9]$/.test(k)) UI.pickNumber(+k - 1);
        return;
      }
      if (k === 'j' || k === 'J') { openLayer === 'journal' ? closeJournal() : (!openLayer && UI.journal()); }
      if (k === 'h' || k === 'H') { openLayer === 'help' ? closeHelp() : (!openLayer && UI.help()); }
      if (k === 'm' || k === 'M') $('#btn-sound').click();
    });
    document.addEventListener('pointerdown', () => { if (openLayer === 'rest') UI._restLeave && UI._restLeave(); });
  });

  window.UI = UI;
})();
