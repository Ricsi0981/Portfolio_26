// The "Krónika": every project, grouped by zone from past (south) to future (north).
import { $, esc, fmt } from './dom.js';

export function createJournal(D, state, layers, actions) {
  const S = D.story.ui;
  let resetArmed = false;

  function updateProgress() {
    const n = state.seenCount(D.projectIds), total = D.projectIds.length;
    $('#progress-mini').textContent = `${n}/${total}`;
    $('#j-count').textContent = fmt(S.journalCount, { n, total });
    $('#j-bar').style.width = (n / total * 100) + '%';
  }

  function ownerName(id) {
    const o = D.projectOwner[id];
    if (!o) return '';
    return o.startsWith('spot:') ? S.board : D.villagers[o].name;
  }

  function open() {
    layers.open('journal');
    $('#journal-wrap').hidden = false;
    const list = $('#j-list');
    list.innerHTML = '';
    for (const z of [...D.zones].reverse()) {            // south (past) first
      const ids = D.projectIds.filter(id => D.projects[id].zone === z.id);
      if (!ids.length && !z.future) continue;
      const sec = document.createElement('section');
      sec.className = 'j-period';
      sec.innerHTML = `<div class="j-period-head"><h3>${esc(z.period.name)}</h3><span>${esc(z.period.sub)}</span></div>`;
      const grid = document.createElement('div');
      grid.className = 'j-grid';
      for (const id of ids) {
        const p = D.projects[id];
        const b = document.createElement('button');
        b.className = 'j-item';
        b.innerHTML = (p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : `<div class="j-noimg">${esc(S.notesLabel)}</div>`) +
          `<div class="j-t">${esc(p.title)}</div><div class="j-m">${esc(p.date)}${ownerName(id) ? ' · ' + esc(ownerName(id)) : ''}</div>` +
          (state.hasSeen(id) ? `<span class="j-seen">${esc(S.journalSeen)}</span>` : '');
        b.onclick = () => { close(); actions.card([id], { back: 'journal' }); };
        grid.appendChild(b);
      }
      // empty slots of a future zone
      for (const t of (z.future ? z.futureSlots || [] : []).slice(0, Math.max(0, 3 - ids.length))) {
        const d = document.createElement('div');
        d.className = 'j-item future'; d.textContent = t;
        grid.appendChild(d);
      }
      sec.appendChild(grid);
      list.appendChild(sec);
    }
    const extra = document.createElement('div');
    extra.className = 'j-extra';
    const how = document.createElement('button'); how.className = 'btn'; how.textContent = S.journalHowto;
    how.onclick = () => { close(); actions.howto({ back: 'journal' }); };
    const reset = document.createElement('button'); reset.className = 'btn'; reset.textContent = S.journalReset;
    reset.onclick = () => {
      if (!resetArmed) { resetArmed = true; reset.textContent = S.journalResetConfirm; setTimeout(() => { resetArmed = false; reset.textContent = S.journalReset; }, 3000); return; }
      state.reset(); resetArmed = false; open();
    };
    extra.append(how, reset);
    list.appendChild(extra);
    updateProgress();
  }

  function close() { $('#journal-wrap').hidden = true; layers.close('journal'); }

  return { open, close, updateProgress };
}
