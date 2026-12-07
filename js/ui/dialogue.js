// Conversations. Everything a villager says comes from data/villagers.json → dialogue:
//
//   greet   [lines]  first meeting                 again  [lines]  one random line on later visits
//   work    [lines]  "show me what we made"  → then the project card opens
//   self    [lines]  "tell me about yourself"      gossip [lines]  one random line per ask
//   heart   "line"   a hint about the knight's heart, shown once, from the 3rd visit
//   topics  [{label, lines, if}]  extra menu options — add as many as you like
//
// A line is a string, or an object:
//   {"t": "text", "who": "lovag"}                     the knight says / thinks it
//   {"t": "...", "if": {"visits": 2}}                 only from the 3rd visit (0-based count)
//   {"t": "...", "if": {"seen": "kutyas"}}            only if that project card was opened
//   {"t": "...", "if": {"flag": "gate_open"}}         only if a story flag is set   ("notFlag" = the opposite)
//   {"t": "...", "set": "met_hermit"}                 sets a story flag after it is shown
import { CONFIG } from '../config.js';
import { bus } from '../core/events.js';
import { $, pick, fmt, lineText } from './dom.js';

export function createDialogue(D, state, music, layers, actions) {
  const S = D.story.ui;
  let queue = [], typing = null, fullText = '', onDone = null, choiceMode = false, choiceSel = 0, choices_ = [];
  let speaker = null, pitch = 300;

  // ---------------------------------------------------- conditions
  function ok(line, id) {
    const c = typeof line === 'object' && line.if;
    if (!c) return true;
    if (c.visits !== undefined && state.visits(id) - 1 < c.visits) return false;
    if (c.seen && ![].concat(c.seen).every(p => state.hasSeen(p))) return false;
    if (c.flag && !state.flag(c.flag)) return false;
    if (c.notFlag && state.flag(c.notFlag)) return false;
    return true;
  }
  const filter = (lines, id) => (lines || []).filter(l => ok(l, id));

  // ---------------------------------------------------- rendering
  function setSpeaker(id, line) {
    const knight = typeof line === 'object' && line.who === 'lovag';
    const face = $('#d-face'), ctx = face.getContext('2d');
    ctx.clearRect(0, 0, 48, 48);
    const v = D.villagers[id], s = D.spots[id];
    actions.drawPortrait(ctx, knight ? 'lovag' : (v ? id : s?.icon));
    $('#d-name').textContent = knight ? D.player.name : (v ? v.name : s?.title || '');
    $('#d-role').textContent = knight ? D.player.role : (v ? v.role : '');
    const style = knight ? 'thought' : (v?.textStyle || '');
    $('#d-text').className = style;
    pitch = knight ? 220 : (v?.voice ?? 300 + (id.length * 37) % 200);
  }

  function typeLine(line) {
    if (typeof line === 'object' && line.set) state.setFlag(line.set);
    const txt = lineText(line);
    setSpeaker(speaker, line);
    fullText = txt;
    const el = $('#d-text');
    el.textContent = '';
    $('#d-next').style.visibility = 'hidden';
    $('.d-portrait').classList.add('talk');
    let i = 0;
    clearInterval(typing);
    typing = setInterval(() => {
      i++;
      el.textContent = txt.slice(0, i);
      if (i % 2 === 0 && /\S/.test(txt[i - 1] || '')) music.blip(pitch);
      if (i >= txt.length) finishTyping();
    }, CONFIG.dialogue.typeSpeedMs);
  }

  function finishTyping() {
    clearInterval(typing); typing = null;
    $('#d-text').textContent = fullText;
    $('.d-portrait').classList.remove('talk');
    $('#d-next').style.visibility = 'visible';
  }

  function say(lines, then) {
    choiceMode = false;
    $('#d-choices').innerHTML = '';
    queue = lines.slice();
    onDone = then || null;
    if (!queue.length) return then ? then() : close();
    typeLine(queue.shift());
  }

  function advance() {
    if (layers.current() !== 'dialogue') return;
    if (typing) return finishTyping();
    if (choiceMode) return pickChoice(choiceSel);
    if (queue.length) return typeLine(queue.shift());
    const cb = onDone; onDone = null;
    cb ? cb() : close();
  }

  function choices(list) {
    choiceMode = true; choices_ = list; choiceSel = 0;
    const box = $('#d-choices');
    box.innerHTML = '';
    list.forEach((c, i) => {
      const b = document.createElement('button');
      const num = document.createElement('span'); num.className = 'num'; num.textContent = i + 1;
      b.append(num, c.label);
      b.onclick = e => { e.stopPropagation(); pickChoice(i); };
      b.onmouseenter = () => { choiceSel = i; mark(); };
      box.appendChild(b);
    });
    mark();
    $('#d-next').style.visibility = 'hidden';
  }
  const mark = () => [...$('#d-choices').children].forEach((b, i) => b.classList.toggle('sel', i === choiceSel));
  function pickChoice(i) {
    const c = choices_[i];
    if (!c) return;
    choiceMode = false; $('#d-choices').innerHTML = '';
    c.fn();
  }

  function open(id) {
    speaker = id;
    layers.open('dialogue');
    $('#dialogue').hidden = false;
  }
  function close() {
    clearInterval(typing); typing = null;
    $('#dialogue').hidden = true;
    choiceMode = false;
    layers.close('dialogue');
    if (D.villagers[speaker]) bus.emit('talk:end', { id: speaker });
  }

  // ---------------------------------------------------- conversations
  function talk(id) {
    const v = D.villagers[id];
    if (!v) return;
    const d = v.dialogue, tags = v.tags || [];
    open(id);
    bus.emit('talk:start', { id });
    const count = state.addVisit(id);
    let lines = count === 0 ? filter(d.greet, id) : [pick(filter(d.again?.length ? d.again : d.greet, id))];
    if (tags.includes('gossipOnly') && d.gossip?.length) lines.push(d.gossip[state.nextGossip(id) % d.gossip.length]);
    const heartAt = v.projects.length ? CONFIG.dialogue.heartAfterVisits : CONFIG.dialogue.heartAfterVisits - 1;
    if (d.heart && !state.heartShown(id) && count >= heartAt && !tags.includes('gossipOnly')) {
      lines.push(d.heart); state.markHeart(id);
    }
    say(lines, () => menu(id));
  }

  function menu(id) {
    const v = D.villagers[id], d = v.dialogue, tags = v.tags || [];
    const list = [];
    if (v.projects.length && d.work) list.push({ label: S.choiceWork, fn: () => say(filter(d.work, id), () => { close(); actions.card(v.projects, { villager: id }); }) });
    if (tags.includes('scribe')) {
      list.push({ label: S.choiceHowto, fn: () => say(filter(d.work, id), () => { close(); actions.howto(); }) });
      list.push({ label: S.choiceAll, fn: () => { close(); actions.journal(); } });
    }
    for (const t of d.topics || []) {
      if (ok(t, id)) list.push({ label: t.label, fn: () => say(filter(t.lines, id), () => t.then === 'close' ? close() : menu(id)) });
    }
    if (d.self && !tags.includes('gossipOnly')) list.push({ label: tags.includes('kid') ? S.choiceSelfKid : S.choiceSelf, fn: () => say(filter(d.self, id), () => menu(id)) });
    if (d.gossip?.length) {
      if (tags.includes('gossipOnly')) list.push({ label: S.choiceMore, fn: () => say([d.gossip[state.nextGossip(id) % d.gossip.length]], () => menu(id)) });
      else list.push({ label: S.choiceGossip, fn: () => say([pick(filter(d.gossip, id))], () => menu(id)) });
    }
    list.push({ label: S.choiceBye, fn: close });
    choices(list);
  }

  function spot(id) {
    const s = D.spots[id];
    if (!s) return;
    open(id);
    const lines = filter(s.lines, id);
    if (s.progress) {
      const n = state.seenCount(D.projectIds), total = D.projectIds.length;
      lines.push(fmt(n === total ? S.progressAll : S.progressSome, { n, total }));
    }
    say(lines, () => { close(); if (s.project) actions.card([s.project], {}); });
  }

  return {
    talk, spot, advance, close,
    moveChoice(d) { if (!choiceMode) return; choiceSel = (choiceSel + d + choices_.length) % choices_.length; mark(); },
    pickNumber(n) { if (choiceMode && choices_[n]) pickChoice(n); }
  };
}
