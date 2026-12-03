
// ==UserScript==
// @name         Veyra - Completionist Tracker
// @namespace    https://demonicscans.org/veyra-userscripts
// @version      0.1.2
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-completionist-tracker.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-completionist-tracker.user.js
// @description  Read-only achievements, Dragon Realm quests and inventory-based collections in one panel.
// @match        https://demonicscans.org/*
// @match        https://www.demonicscans.org/*
// @match        https://veyragame.com/*
// @match        https://www.veyragame.com/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  // Do not launch inside Veyra's Expedition or other embedded iframes.
  if (window.self !== window.top) return;

  // --- SCOPE: no dashboard, no unrelated events, no gameplay actions. ---
  const page = new URL(location.href);
  const path = page.pathname.toLowerCase();
  const event = page.searchParams.get('event');
  const gate = page.searchParams.get('gate');
  const wilderness = path === '/active_wave.php';
  const onDragonMap = /^\/event_[a-z0-9_-]+\.php$/.test(path) && event === '13';
  const onDragonWilderness = wilderness && event === '13';
  const onDragonBattle = path === '/battle.php' &&
    [...document.querySelectorAll('a[href]')].some(a => {
      try {
        const back = new URL(a.getAttribute('href'), page.href);
        return back.origin === page.origin &&
          back.pathname.toLowerCase() === '/active_wave.php' &&
          back.searchParams.get('event') === '13';
      } catch (_) { return false; }
    });

  const questsEnabled = onDragonMap || onDragonWilderness || onDragonBattle;
  const realm = wilderness && gate === '3'
    ? { name: 'Grakthar', achievementGate: '3' }
    : wilderness && gate === '5'
      ? { name: 'Olympus', achievementGate: '5' }
      : onDragonWilderness
        ? { name: 'Dragon Realm', achievementGate: '0' }
        : null;
  const achievementsEnabled = !!realm;
  if ((!questsEnabled && !achievementsEnabled) || document.getElementById('vct-root')) return;

  const PREF_KEY = 'veyra:completionist-tracker:v0.1:prefs';
  const QUEST_REFRESH_MS = 60_000;
  const ACH_REFRESH_MS = 120_000;
  const COLLECTION_REFRESH_MS = 120_000;
  const prefs = {
    x: null, y: 155, active: questsEnabled ? 'quests' : 'achievements',
    docked: false, hidden: false, showCompleted: false, showInactiveQuests: false,
    collectionFilter: 'progress'
  };
  try {
    const saved = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    if (saved && typeof saved === 'object') {
      if (Number.isFinite(saved.x)) prefs.x = saved.x;
      if (Number.isFinite(saved.y)) prefs.y = saved.y;
      if (['quests', 'achievements', 'collections'].includes(saved.active)) prefs.active = saved.active;
      if (['progress', 'ready', 'all'].includes(saved.collectionFilter)) prefs.collectionFilter = saved.collectionFilter;
      for (const key of ['docked', 'hidden', 'showCompleted', 'showInactiveQuests']) {
        if (typeof saved[key] === 'boolean') prefs[key] = saved[key];
      }
    }
  } catch (_) { /* Preferences are optional. */ }
  const savePrefs = () => {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (_) { /* ignore */ }
  };

  const achievementState = {
    records: [], names: [], lastSync: 0, lastAttempt: 0,
    loading: false, loaded: false, error: ''
  };
  const collectionState = {
    records: [], loaded: false, loading: false, error: '', lastSync: 0,
    lastAttempt: 0, search: '', expanded: new Set()
  };
  const questState = {
    story: { panel: null, error: '', updatedAt: 0, loading: true },
    daily: { panel: null, error: '', updatedAt: 0, loading: true },
    inFlight: false, lastAttempt: 0
  };

  const el = (tag, className = '', text = '') => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  };
  const button = (text, label) => {
    const b = el('button', '', text);
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    return b;
  };
  const str = v => v == null ? '' : String(v);
  const checkedTime = ms => ms
    ? new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : 'Not checked';

  // --- ACHIEVEMENT MODULE: original conservative, read-only matching. ---
  const normalize = s => str(s).normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');

  function nameForms(name) {
    const parts = normalize(name).split(' ');
    const last = parts.pop();
    if (!last) return [];
    const forms = new Set([last]);
    if (last === 'magus') forms.add('magi');
    else if (last.endsWith('man')) forms.add(last.slice(0, -3) + 'men');
    else if (last.endsWith('wolf')) forms.add(last.slice(0, -1) + 'ves');
    else if (/[^aeiou]y$/.test(last)) forms.add(last.slice(0, -1) + 'ies');
    else if (/(?:s|x|ch|sh)$/.test(last)) forms.add(last + 'es');
    else forms.add(last + 's');
    const start = parts.join(' ');
    return [...forms].map(end => (start ? start + ' ' : '') + end);
  }

  const acceptableNext = new Set([
    'and', 'or', 'while', 'with', 'per', 'each', 'in', 'during', 'for',
    'to', 'of', 'on', 'by', 'at', 'from', 'as', 'who', 'whose', 'which',
    'that', 'when', 'are', 'is', 'was', 'were', 'times', 'their',
    'the', 'his', 'her', 'its', 'deal', 'dealing', 'dealt', 'defeat',
    'slay', 'kill', 'over', 'under', 'beneath', 'into', 'after',
    'before', 'you', 'your', 'enemies', 'monsters', 'monster', 'killed',
    'ending', 'toppling', 'silencing', 'shattering', 'breaking', 'until',
    'through', 'then', 'count', 'counts', 'counted', 'today', 'this'
  ]);

  function isTargetMatch(description, monsterName) {
    const text = normalize(description.split(/\bmin(?:imum)?\s*(?:damage|dmg)\s*:/i)[0]);
    const padded = ' ' + text + ' ';
    for (const form of nameForms(monsterName)) {
      const needle = ' ' + form + ' ';
      let index = padded.indexOf(needle);
      while (index !== -1) {
        const remainder = padded.slice(index + needle.length).trim();
        const nextWord = remainder.split(' ')[0] || '';
        if (!nextWord || /^\d/.test(nextWord) || acceptableNext.has(nextWord)) return true;
        index = padded.indexOf(needle, index + needle.length - 1);
      }
    }
    return false;
  }

  function damageThreshold(description) {
    const explicit = description.match(/\bmin(?:imum)?\s*(?:damage|dmg)\s*:\s*([\d,.]+\s*[kmb]?)/i);
    if (explicit) return explicit[1].trim().replace(/\s+/g, '');
    const narrative = description.match(/\b(?:deal(?:ing)?|dealt|hits?|strikes?|attacks?)\s+(?:at least|over|more than|of)?\s*([\d,.]+\s*(?:million|billion|thousand|[kmb])?)\s*(?:\+\s*)?damage\b/i);
    if (narrative) return narrative[1].trim();
    const alternative = description.match(/\b(?:damage|hits?|strikes?)\s+(?:of|over|at least|exceeding)\s+([\d,.]+\s*(?:million|billion|thousand|[kmb])?)/i);
    return alternative ? alternative[1].trim() : '';
  }

  function parseAchievements(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const cards = [...doc.querySelectorAll('.grid .card[data-ach-id]')];
    if (!cards.length) throw new Error('Achievement cards not found in the response.');
    const out = [];
    for (const card of cards) {
      const id = card.getAttribute('data-ach-id');
      const title = card.querySelector('.title')?.textContent.trim();
      const description = card.querySelector(':scope > .desc')?.textContent.trim();
      const row = [...card.querySelectorAll(':scope > .row')]
        .find(r => /\b[\d,]+\s*\/\s*[\d,]+\b/.test(r.textContent));
      const count = row?.textContent.match(/([\d,]+)\s*\/\s*([\d,]+)/);
      if (!id || !title || !description || !count) continue;
      const current = Number(count[1].replace(/,/g, ''));
      const total = Number(count[2].replace(/,/g, ''));
      if (!Number.isFinite(current) || !Number.isFinite(total) || total <= 0) continue;
      // Keep completed records for the Show All toggle; never invent any records.
      out.push({ id, title, description, current, total, damage: damageThreshold(description) });
    }
    if (!out.length) throw new Error('Achievement data could not be parsed.');
    return out;
  }

  function readMonsterNames() {
    const names = new Map();
    for (const card of document.querySelectorAll('.monster-container .monster-card[data-name]')) {
      const raw = card.getAttribute('data-name')?.trim();
      const key = normalize(raw);
      if (!key) continue;
      if (!names.has(key)) names.set(key, card.querySelector('h3')?.textContent.trim() || raw);
    }
    return [...names.values()];
  }

  function matchingAchievements() {
    if (!achievementsEnabled || !achievementState.loaded) return [];
    const out = [];
    for (const a of achievementState.records) {
      const targets = achievementState.names.filter(n => isTargetMatch(a.description, n));
      if (targets.length !== 1) continue;
      out.push({ ...a, monster: targets[0] });
    }
    return out.sort((a, b) => a.monster.localeCompare(b.monster) || a.title.localeCompare(b.title));
  }

  // --- QUEST MODULE: uses the exact two read-only Sanctuary JSON panels. ---
  function isInactiveQuest(card) {
    const label = str(card.label).toLowerCase().trim();
    return card.locked === true || card.claimed === true || card.completed === true ||
      /\b(locked|claimed|completed|finished)\b/.test(label);
  }
  function questProgress(card) {
    const label = str(card.label);
    const description = str(card.text);
    const count = /^\s*(\d{1,6})\s*\/\s*(\d{1,6})\s*$/.exec(label) ||
      /\bProgress:\s*(\d{1,6})\s*\/\s*(\d{1,6})/i.exec(description);
    if (count) {
      const current = Number(count[1]), total = Number(count[2]);
      if (total > 0) return { label: `${current} / ${total}`, percent: Math.min(100, 100 * current / total) };
    }
    if (typeof card.progress === 'number' && Number.isFinite(card.progress)) {
      return { label: '', percent: Math.max(0, Math.min(100, card.progress)) };
    }
    return null;
  }

  // --- COLLECTIONS MODULE: server-rendered inventory totals, no inventory scraping. ---
  function parseCollections(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const cards = [...doc.querySelectorAll('.grid .card[data-col-id]')];
    if (!cards.length) throw new Error('Collection cards not found.');
    const result = [];
    for (const card of cards) {
      const id = card.getAttribute('data-col-id');
      const title = card.querySelector(':scope > .title')?.textContent.trim();
      const reqNodes = [...card.querySelectorAll('.req-list .req-item')];
      if (!id || !title || !reqNodes.length) continue;
      const items = [];
      for (const node of reqNodes) {
        const itemName = node.querySelector('[style*="font-weight:600"]')?.textContent.trim();
        const counts = node.querySelector('.muted')?.textContent.match(/Need:\s*([\d,]+)\s*[•·]?\s*You have:\s*([\d,]+)/i);
        if (!itemName || !counts) continue;
        const need = Number(counts[1].replace(/,/g, ''));
        const have = Number(counts[2].replace(/,/g, ''));
        if (!Number.isSafeInteger(need) || !Number.isSafeInteger(have) || need <= 0 || have < 0) continue;
        let iconUrl = '';
        const source = node.querySelector('img.req-img')?.getAttribute('src');
        if (source) {
          try {
            const imageUrl = new URL(source, new URL('/collections.php', location.origin));
            if (imageUrl.origin === location.origin && imageUrl.pathname.startsWith('/images/')) {
              iconUrl = imageUrl.href;
            }
          } catch (_) { /* Item icons are optional. */ }
        }
        items.push({ name: itemName, need, have, iconUrl });
      }
      // Never show partially parsed requirements: they can misrepresent readiness.
      if (items.length !== reqNodes.length) continue;
      const claimed = [...card.querySelectorAll('button')]
        .some(b => b.textContent.trim().toLowerCase() === 'claimed');
      const ready = !claimed && items.every(i => i.have >= i.need);
      const total = items.reduce((sum, i) => sum + i.need, 0);
      const owned = items.reduce((sum, i) => sum + Math.min(i.have, i.need), 0);
      const percent = total > 0 ? 100 * owned / total : 0;
      const reward = card.querySelector('.reward')?.textContent.trim() || '';
      result.push({ id, title, items, claimed, ready, total, owned, percent, reward,
        someOwned: items.some(i => i.have > 0),
        requirementCount: items.filter(i => i.have >= i.need).length });
    }
    if (!result.length) throw new Error('Collection item requirements could not be parsed.');
    return result;
  }

  function collectionsVisible() {
    const search = normalize(collectionState.search);
    return collectionState.records.filter(c => {
      if (search) return normalize(c.title).includes(search) ||
        c.items.some(i => normalize(i.name).includes(search));
      if (prefs.collectionFilter === 'ready') return c.ready;
      if (prefs.collectionFilter === 'progress') return !c.claimed &&
        (c.someOwned || c.ready);
      return true;
    }).sort((a, b) => Number(b.ready) - Number(a.ready) ||
      b.percent - a.percent || a.title.localeCompare(b.title));
  }

  function renderCollectionCard(c) {
    const outer = el('details', 'vct-card vct-collection-card' +
      (c.claimed ? ' vct-complete' : c.ready ? ' vct-ready' : ''));
    if (collectionState.expanded.has(c.id)) outer.open = true;
    outer.addEventListener('toggle', () => {
      if (outer.open) collectionState.expanded.add(c.id);
      else collectionState.expanded.delete(c.id);
    });
    const summary = el('summary', 'vct-collection-summary');
    const title = el('div', 'vct-title');
    title.append(el('span', '', c.title), el('span', 'vct-count', Math.round(c.percent) + '%'));
    const sub = el('div', 'vct-collection-sub');
    sub.append(el('span', '', `${c.requirementCount}/${c.items.length} item types met`),
      el('span', '', c.claimed ? '✓ Claimed' : c.ready ? '★ Ready to claim' : c.reward));
    const bar = el('div', 'vct-bar');
    const fill = el('div', 'vct-fill'); fill.style.width = c.percent.toFixed(3) + '%';
    bar.append(fill);
    summary.append(title, sub, bar);
    outer.append(summary);
    const details = el('div', 'vct-collection-details');
    for (const i of c.items) {
      const item = el('div', 'vct-collection-item');
      if (i.iconUrl) {
        const icon = document.createElement('img');
        icon.className = 'vct-item-icon';
        icon.src = i.iconUrl; icon.alt = ''; icon.loading = 'lazy';
        item.append(icon);
      } else item.append(el('span', 'vct-item-placeholder', '◇'));
      const info = el('div', 'vct-item-info');
      const header = el('div', 'vct-item-header');
      header.append(el('span', '', i.name), el('span', i.have >= i.need ? 'vct-item-done' : 'vct-item-missing',
        `${i.have.toLocaleString()} / ${i.need.toLocaleString()}`));
      const rail = el('div', 'vct-bar');
      const progress = el('div', 'vct-fill');
      progress.style.width = Math.min(100, 100 * i.have / i.need).toFixed(3) + '%';
      if (i.have >= i.need) progress.classList.add('vct-green');
      rail.append(progress); info.append(header, rail); item.append(info); details.append(item);
    }
    details.append(el('div', 'vct-collection-reward', c.reward));
    if (c.ready) details.append(el('div', 'vct-complete-label',
      'All requirements met. Claim the reward from Veyra’s Collections page.'));
    outer.append(details);
    return outer;
  }

  function renderCollections() {
    const nodes = [];
    const section = el('div', 'vct-sectionbar');
    section.append(el('span', '', 'Collections'), el('span', 'vct-minor',
      collectionState.loaded ? `${collectionState.records.length} total` : 'Checking…'));
    nodes.push(section);
    if (collectionState.error) nodes.push(el('div', 'vct-error', collectionState.error +
      (collectionState.loaded ? ' · Last successful data shown.' : '')));
    if (!collectionState.loaded) {
      nodes.push(el('p', 'vct-muted', 'Loading collection requirements and inventory counts…'));
      return nodes;
    }
    const controls = el('div', 'vct-collection-controls');
    const modes = el('div', 'vct-collection-modes');
    for (const [id, label] of [['progress', 'In progress'], ['ready', 'Ready'], ['all', 'All']]) {
      const b = button(label, 'Show ' + label.toLowerCase() + ' collections');
      b.className = 'vct-mode';
      b.setAttribute('aria-pressed', String(prefs.collectionFilter === id));
      b.addEventListener('click', () => {
        prefs.collectionFilter = id; collectionState.search = '';
        savePrefs(); render();
      });
      modes.append(b);
    }
    const input = document.createElement('input');
    input.type = 'search'; input.className = 'vct-collection-search';
    input.placeholder = 'Find a collection or item…';
    input.setAttribute('aria-label', 'Find a collection or item');
    input.value = collectionState.search;
    controls.append(modes, input); nodes.push(controls);
    const count = el('div', 'vct-collection-count');
    const list = el('div', 'vct-collection-list');
    const rebuild = () => {
      const visible = collectionsVisible();
      count.textContent = `${visible.length} of ${collectionState.records.length} collection sets`;
      list.replaceChildren(...visible.map(renderCollectionCard));
      if (!visible.length) list.append(el('p', 'vct-muted',
        collectionState.search ? 'No matching collections or items.' :
          prefs.collectionFilter === 'ready' ? 'No collections currently ready to claim.' :
          'No collections in progress. Select All to browse every collection.'));
    };
    input.addEventListener('input', () => { collectionState.search = input.value; rebuild(); });
    nodes.push(count, list); rebuild();
    return nodes;
  }

  // --- ONE WINDOW + TOP TABS + COMPACT ICON DOCK. ---
  const style = document.createElement('style');
  style.id = 'vct-style';
  style.textContent = `
    #vct-root,#vct-dock,#vct-launcher{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#ecdfc4;font-size:12px;line-height:1.4;box-sizing:border-box}
    #vct-root *,#vct-dock *,#vct-launcher *{box-sizing:border-box}
    #vct-root[hidden],#vct-dock[hidden],#vct-launcher[hidden]{display:none!important}
    #vct-root{position:fixed;z-index:2147483646;top:155px;left:16px;width:min(354px,calc(100vw - 16px));max-height:min(75vh,735px);background:#101319;border:1px solid #a38b63;border-radius:11px;box-shadow:0 0 0 2px #07090e,0 15px 40px 8px rgba(0,0,0,.88);display:flex;flex-direction:column;overflow:hidden}
    #vct-root button,#vct-dock button,#vct-launcher{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;line-height:1;text-align:center;cursor:pointer;font-family:inherit;color:#e6c991;border:1px solid #514633;background:#29252a;border-radius:6px;box-sizing:border-box}
    #vct-root button:hover,#vct-dock button:hover,#vct-launcher:hover{background:#42382e}
    #vct-root button:focus-visible,#vct-dock button:focus-visible,#vct-launcher:focus-visible{outline:2px solid #e8c58b;outline-offset:2px}
    #vct-root .vct-header{display:flex;align-items:center;gap:7px;padding:9px 10px 8px 11px;background:#201c20;border-bottom:1px solid #564831;cursor:grab;user-select:none;touch-action:none;flex-shrink:0}
    #vct-root .vct-heading{font:700 15px Georgia,serif;color:#f0dab0;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #vct-root .vct-brand{color:#dab679;font-size:16px}
    #vct-root .vct-header button{width:26px;height:26px;min-width:26px;flex:0 0 26px;padding:0;font-size:15px}
    #vct-root .vct-tabs{display:flex;gap:7px;padding:9px 10px;border-bottom:1px solid #494033;background:#191b20;flex-shrink:0}
    #vct-root .vct-tab{flex:1;gap:6px;min-height:35px;padding:6px 8px;font-size:11px;font-weight:700;background:#24242d;border-color:#484451;color:#c3bbb0}
    #vct-root .vct-tab .vct-tabicon{font-size:17px;line-height:1}
    #vct-root .vct-tab[aria-pressed="true"]{background:#233320;color:#dbf9d4;border:1px solid #75d46c;box-shadow:inset 0 0 12px #72d65c20,0 0 8px #54ef6b75}
    #vct-root .vct-body{overflow-y:auto;min-height:0;padding:10px;scrollbar-width:thin;scrollbar-color:#85734e #17171e}
    #vct-root .vct-body.vct-switch{animation:vct-fade .15s ease-out}
    @keyframes vct-fade{from{opacity:.6;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
    #vct-root .vct-sectionbar{display:flex;align-items:center;justify-content:space-between;gap:8px;text-transform:uppercase;letter-spacing:.065em;color:#d2aa6c;font-weight:800;font-size:10px;margin-bottom:8px}
    #vct-root .vct-minor{color:#aaa197;text-transform:none;letter-spacing:0;font-weight:400;font-size:10px}
    #vct-root .vct-card{background:#1c1b20;border:1px solid #403830;border-radius:7px;padding:9px;margin-bottom:8px}
    #vct-root .vct-card:last-child{margin-bottom:0}
    #vct-root .vct-title{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;font-weight:700;color:#f0debb;font-size:12px;margin-bottom:4px}
    #vct-root .vct-count{color:#e4c28a;font-size:11px;white-space:nowrap;font-variant-numeric:tabular-nums}
    #vct-root .vct-description{white-space:pre-line;overflow-wrap:anywhere;color:#c7c3bc;font-size:11px;margin:4px 0}
    #vct-root .vct-target{color:#c7c3bc;font-size:11px;margin:3px 0}
    #vct-root .vct-damage{color:#c5a577;font-size:11px;margin-top:3px}
    #vct-root .vct-bar{height:5px;width:100%;background:#3b393d;border-radius:99px;overflow:hidden;margin-top:7px}
    #vct-root .vct-fill{height:100%;background:#c6a365;border-radius:99px}
    #vct-root .vct-card.vct-complete{background:#182019;border-color:#506044}
    #vct-root .vct-card.vct-complete .vct-fill{background:#55a16b}
    #vct-root .vct-complete-label{color:#8fc39a;font-size:10px;font-weight:600;margin:3px 0}
    #vct-root .vct-divider{height:1px;background:#443a32;margin:12px 0}
    #vct-root .vct-muted{color:#aaa295;font-size:11px;margin:6px 0}
    #vct-root .vct-error{color:#f0a28b;font-size:11px;margin:6px 0}
    #vct-root .vct-note{color:#b5a99a;font-size:10px;margin-top:8px}
    #vct-root .vct-note summary{cursor:pointer;color:#c8b087}
    #vct-root .vct-note p{white-space:pre-line;margin:5px 0}
    #vct-root .vct-tab{gap:4px;padding:5px 4px;font-size:10px;white-space:nowrap}
    #vct-root .vct-tab .vct-tabicon{font-size:15px}
    #vct-root .vct-collection-controls{display:grid;gap:8px;margin-bottom:8px}
    #vct-root .vct-collection-modes{display:flex;gap:5px}
    #vct-root .vct-collection-modes .vct-mode{flex:1;padding:7px 3px;font-size:10px;min-width:0}
    #vct-root .vct-collection-modes .vct-mode[aria-pressed="true"]{background:#273620;border-color:#75d46c;color:#e1f7d9;box-shadow:0 0 5px #54ef6b50}
    #vct-root .vct-collection-search{width:100%;border:1px solid #514633;border-radius:6px;padding:8px;background:#202027;color:#f5e2c5;outline-offset:2px;font:inherit;font-size:11px}
    #vct-root .vct-collection-search:focus{outline:1px solid #76c96b}
    #vct-root .vct-collection-count{color:#b8ac92;font-size:10px;margin:6px 0 8px}
    #vct-root .vct-collection-card{padding:0;overflow:hidden}
    #vct-root .vct-collection-card.vct-ready{border-color:#72ba6e;box-shadow:inset 0 0 6px #44b56b25}
    #vct-root .vct-collection-summary{cursor:pointer;list-style:none;padding:10px;display:block}
    #vct-root .vct-collection-summary::-webkit-details-marker{display:none}
    #vct-root .vct-collection-summary:focus-visible{outline:2px solid #e8c58b;outline-offset:-2px}
    #vct-root .vct-collection-summary .vct-title{padding-right:12px;position:relative}
    #vct-root .vct-collection-summary .vct-title:after{content:'⌄';position:absolute;right:0;color:#e0bb7b}
    #vct-root details[open]>.vct-collection-summary .vct-title:after{content:'⌃'}
    #vct-root .vct-collection-sub{display:flex;gap:5px;justify-content:space-between;align-items:flex-start;color:#c5bcb0;font-size:10px}
    #vct-root .vct-collection-sub span:last-child{text-align:right;color:#bcaa83}
    #vct-root .vct-collection-details{border-top:1px solid #403830;padding:8px;display:grid;gap:7px}
    #vct-root .vct-collection-item{display:flex;align-items:center;gap:7px}
    #vct-root .vct-item-icon,#vct-root .vct-item-placeholder{width:30px;height:30px;object-fit:cover;border-radius:5px;flex:0 0 30px;border:1px solid #514633;background:#22242b}
    #vct-root .vct-item-placeholder{display:flex;align-items:center;justify-content:center;color:#d1b481}
    #vct-root .vct-item-info{flex:1;min-width:0}
    #vct-root .vct-item-header{display:flex;justify-content:space-between;gap:5px;font-size:10px;align-items:center;color:#dfd4c4;overflow-wrap:anywhere}
    #vct-root .vct-item-header span:last-child{white-space:nowrap;flex-shrink:0;font-variant-numeric:tabular-nums}
    #vct-root .vct-item-missing{color:#e3a69f}
    #vct-root .vct-item-done{color:#8fc39a}
    #vct-root .vct-item-info .vct-bar{margin-top:4px;height:4px}
    #vct-root .vct-fill.vct-green{background:#55a16b}
    #vct-root .vct-collection-reward{color:#d7b979;font-size:10px;padding-top:5px;border-top:1px solid #403830}
    #vct-root .vct-footer{display:flex;justify-content:space-between;align-items:center;gap:7px;padding:7px 10px;border-top:1px solid #514633;flex-shrink:0;color:#a99e8c;font-size:10px}
    #vct-root .vct-footer button{height:auto;min-height:22px;padding:4px 7px;font-size:10px;white-space:nowrap}
    #vct-dock{position:fixed;z-index:2147483646;display:flex;align-items:center;gap:5px;padding:5px;border-radius:10px;border:1px solid #a38b63;background:#101319;box-shadow:0 0 0 2px #07090e,0 10px 25px #000e}
    #vct-dock .vct-grip{color:#b9ab92;font-size:14px;cursor:grab;padding:5px 4px;user-select:none;touch-action:none}
    #vct-dock button{width:37px;height:35px;font-size:19px;padding:0}
    #vct-dock button[aria-pressed="true"]{border-color:#75d46c;color:#dbf9d4;background:#233320;box-shadow:0 0 8px #54ef6b75}
    #vct-dock .vct-dockhide{width:24px;height:28px;font-size:13px}
    #vct-launcher{position:fixed;z-index:2147483646;width:43px;height:43px;border-radius:50%;border-color:#a38b63;background:#101319;font-size:21px;box-shadow:0 0 0 2px #07090e;padding:0}
    @media(max-width:520px){#vct-root{width:min(320px,calc(100vw - 12px));max-height:70vh}#vct-root .vct-heading{font-size:13px}}
    @media(prefers-reduced-motion:reduce){#vct-root .vct-body.vct-switch{animation:none}}
  `;
  document.head.append(style);

  const root = el('aside'); root.id = 'vct-root';
  root.setAttribute('aria-label', 'Veyra Completionist Tracker');
  const header = el('div', 'vct-header');
  const brand = el('span', 'vct-brand', '✦');
  const heading = el('div', 'vct-heading', 'Completionist Tracker');
  const refreshButton = button('⟳', 'Refresh current tracker');
  const minimizeButton = button('−', 'Minimize to icon dock');
  const hideButton = button('×', 'Hide tracker');
  header.append(brand, heading, refreshButton, minimizeButton, hideButton);
  const tabs = el('nav', 'vct-tabs'); tabs.setAttribute('aria-label', 'Tracker sections');
  const content = el('div', 'vct-body');
  const footer = el('div', 'vct-footer');
  root.append(header, tabs, content, footer);

  const dock = el('div'); dock.id = 'vct-dock';
  const dockGrip = el('span', 'vct-grip', '⋮⋮'); dockGrip.title = 'Drag tracker dock';
  const dockHide = button('×', 'Hide tracker'); dockHide.className = 'vct-dockhide';
  dock.append(dockGrip, dockHide);
  const launcher = button('✦', 'Open Completionist Tracker'); launcher.id = 'vct-launcher';
  document.body.append(root, dock, launcher);

  // Keep inputs from passing through to the game's map/card controls.
  for (const surface of [root, dock, launcher]) {
    for (const eventName of ['pointerdown', 'click', 'wheel']) {
      surface.addEventListener(eventName, e => e.stopPropagation(), { passive: true });
    }
  }

  let lastView = null;
  let previousAvailable = '';
  const savedScroll = { achievements: 0, quests: 0, collections: 0 };
  let currentView = null;
  let dragging = null;

  function availableTabs() {

    const matches = matchingAchievements();
    return {
      quests: questsEnabled,
      achievements: achievementsEnabled && (!achievementState.loaded || matches.length > 0),
      collections: true,
      allMatches: matches
    };
  }

  function effectiveView(available) {
    if (available[prefs.active]) return prefs.active;
    if (available.quests) return 'quests';
    if (available.achievements) return 'achievements';
    if (available.collections) return 'collections';
    return null;
  }

  function applyPosition() {
    const panelWidth = Math.min(354, Math.max(0, innerWidth - 16));
    const xBase = prefs.x == null
      ? (questsEnabled ? innerWidth - panelWidth - 16 : 135)
      : prefs.x;
    const x = Math.max(4, Math.min(Math.max(4, innerWidth - panelWidth - 4), xBase));
    const y = Math.max(4, Math.min(Math.max(4, innerHeight - 45), prefs.y));
    root.style.left = x + 'px'; root.style.top = y + 'px';
    dock.style.left = x + 'px'; dock.style.top = y + 'px';
    launcher.style.left = x + 'px'; launcher.style.top = y + 'px';
  }

  function renderAchievementCard(a) {
    const complete = a.current >= a.total;
    const card = el('article', 'vct-card' + (complete ? ' vct-complete' : ''));
    const title = el('div', 'vct-title');
    title.append(el('span', '', a.title), el('span', 'vct-count', `${a.current.toLocaleString()}/${a.total.toLocaleString()}`));
    card.append(title, el('div', 'vct-target', a.monster));
    if (complete) card.append(el('div', 'vct-complete-label', '✓ Completed'));
    card.append(el('div', 'vct-damage', a.damage ? `Min. damage: ${a.damage}` : a.description));
    const bar = el('div', 'vct-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', a.title);
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(a.total));
    bar.setAttribute('aria-valuenow', String(a.current));
    const fill = el('div', 'vct-fill');
    fill.style.width = Math.min(100, Math.max(0, a.current / a.total * 100)) + '%';
    bar.append(fill); card.append(bar);
    return card;
  }

  function locationLabel() {
    const gameTitle = str(document.title).trim();
    // Page title (e.g., Grakthar - Wave 2), not the internal wave ID (wave=5).
    if (realm?.name === 'Grakthar') {
      const wave = gameTitle.match(/Grakthar\s*[-–]\s*(Wave\s*\d+)/i);
      return wave ? `Grakthar · ${wave[1]}` : 'Grakthar';
    }
    if (realm?.name === 'Olympus') {
      const domain = gameTitle.match(/Olympus\s*[-–]\s*(.+)/i);
      return domain ? `Olympus · ${domain[1]}` : 'Olympus';
    }
    return 'Dragon Realm · Wilderness';
  }

  function renderAchievements(allMatches) {
    const visible = prefs.showCompleted
      ? allMatches : allMatches.filter(a => a.current < a.total);
    const section = el('div', 'vct-sectionbar');
    section.append(el('span', '', locationLabel()), el('span', 'vct-minor', `${visible.length} matching`));
    const nodes = [section];
    for (const a of visible) nodes.push(renderAchievementCard(a));
    // Completed-only areas cannot contain invented or placeholder hunt entries.
    return nodes;
  }

  function renderQuestCard(card) {
    const shell = el('article', 'vct-card');
    const progress = questProgress(card);
    const title = el('div', 'vct-title');
    const label = progress?.label || str(card.label).trim();
    title.append(el('span', '', str(card.title) || 'Untitled quest'));
    if (label) title.append(el('span', 'vct-count', label));
    shell.append(title);
    if (card.text) shell.append(el('div', 'vct-description', str(card.text)));
    if (progress) {
      const bar = el('div', 'vct-bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(Math.round(progress.percent)));
      const fill = el('div', 'vct-fill'); fill.style.width = progress.percent + '%';
      bar.append(fill); shell.append(bar);
    }
    return shell;
  }

  function renderQuestSection(kind, title) {
    const entry = questState[kind];
    const nodes = [];
    const heading = el('div', 'vct-sectionbar');
    heading.append(el('span', '', title));
    if (kind === 'story' && entry.panel?.chapter != null) {
      heading.append(el('span', 'vct-minor', `Day ${entry.panel.chapter}`));
    }
    nodes.push(heading);
    if (entry.loading && !entry.panel) nodes.push(el('p', 'vct-muted', 'Loading quests…'));
    if (entry.error) {
      nodes.push(el('p', 'vct-error', entry.error + (entry.updatedAt ? ' (last successful result shown)' : '')));
    }
    if (entry.panel) {
      const cards = Array.isArray(entry.panel.cards) ? entry.panel.cards : [];
      const visible = prefs.showInactiveQuests ? cards : cards.filter(c => !isInactiveQuest(c));
      if (visible.length) visible.forEach(c => nodes.push(renderQuestCard(c)));
      else nodes.push(el('p', 'vct-muted', cards.length ? 'No active objectives in this section.' : 'No quest cards supplied by Veyra.'));
      if (kind === 'daily' && entry.panel.note) {
        const details = el('details', 'vct-note');
        details.append(el('summary', '', 'Daily quest rules'), el('p', '', str(entry.panel.note)));
        nodes.push(details);
      }
    }
    return nodes;
  }

  function renderQuests() {
    return [
      ...renderQuestSection('story', 'Story quests'),
      el('div', 'vct-divider'),
      ...renderQuestSection('daily', 'Daily contracts')
    ];
  }

  function selectView(view) {
    const available = availableTabs();
    if (!available[view]) return;
    if (view === 'achievements' && !prefs.showCompleted &&
        !available.allMatches.some(a => a.current < a.total)) {
      // Selecting an all-completed location is an intentional Show All action.
      prefs.showCompleted = true;
    }
    prefs.active = view;
    prefs.hidden = false;
    prefs.docked = false;
    savePrefs();
    render();
  }

  function render() {
    const available = availableTabs();
    const view = effectiveView(available);
    const anyContent = !!view;
    const achievementActive = view === 'achievements';
    const unfinished = available.allMatches.filter(a => a.current < a.total);
    const completedOnly = view === 'achievements' && !questsEnabled &&
      achievementState.loaded && available.allMatches.length > 0 &&
      !unfinished.length && !prefs.showCompleted;
    const showDock = anyContent && !prefs.hidden && (prefs.docked || completedOnly);

    root.hidden = !anyContent || prefs.hidden || showDock;
    dock.hidden = !showDock;
    launcher.hidden = !anyContent || !prefs.hidden;
    applyPosition();
    if (!anyContent) return;

    if (view !== currentView) {
      if (currentView) savedScroll[currentView] = content.scrollTop;
      currentView = view;
    } else {
      savedScroll[view] = content.scrollTop;
    }

    const present = [];
    if (available.achievements) present.push(['achievements', '🏆', 'Achievements']);
    if (available.quests) present.push(['quests', '▤', 'Quests']);
    if (available.collections) present.push(['collections', '📚', 'Collections']);
    const tabSignature = present.map(x => x[0]).join('|') + ':' + view;
    if (previousAvailable !== tabSignature) {
      previousAvailable = tabSignature;
      tabs.replaceChildren(...present.map(([key, icon, label]) => {
        const b = button('', `Show ${label}`);
        b.className = 'vct-tab';
        b.setAttribute('aria-pressed', String(view === key));
        b.append(el('span', 'vct-tabicon', icon), el('span', '', label));
        b.addEventListener('click', () => selectView(key));
        return b;
      }));
      dock.replaceChildren(dockGrip, ...present.map(([key, icon, label]) => {
        const b = button(icon, `Open ${label}`);
        b.setAttribute('aria-pressed', String(view === key));
        b.addEventListener('click', () => selectView(key));
        return b;
      }), dockHide);
    }

    // Render one data module at a time, with fixed navigation and independent scrolling.
    const nodes = achievementActive ? renderAchievements(available.allMatches) :
      view === 'quests' ? renderQuests() : renderCollections();
    content.replaceChildren(...nodes);
    content.scrollTop = Math.min(savedScroll[view], content.scrollHeight);
    if (!root.hidden) {
      content.classList.remove('vct-switch');
      // Only animate if the selected tab has changed, not on every automatic refresh.
      if (lastView !== view) content.classList.add('vct-switch');
    }
    lastView = view;

    let status;
    if (achievementActive) {
      status = achievementState.loading ? 'Refreshing achievements…' :
        achievementState.error ? 'Refresh failed · Last data shown' :
          `Updated ${checkedTime(achievementState.lastSync)}`;
    } else if (view === 'collections') {
      status = collectionState.loading ? 'Refreshing collections…' :
        collectionState.error ? 'Refresh failed · Last data shown' :
          `Updated ${checkedTime(collectionState.lastSync)}`;
    } else {
      const updated = [questState.story.updatedAt, questState.daily.updatedAt].filter(Boolean);
      status = questState.inFlight ? 'Refreshing quests…' :
        updated.length === 2 ? `Checked ${checkedTime(Math.min(...updated))}` :
          updated.length ? 'Partially updated' : 'Not synced';
    }
    if (view === 'collections') {
      footer.replaceChildren(el('span', '', status));
    } else {

      const toggle = button(
        achievementActive ? (prefs.showCompleted ? 'Hide completed' : 'Show All') :
          (prefs.showInactiveQuests ? 'Hide inactive' : 'Show All'),
        achievementActive ? 'Toggle completed achievements' :
          'Toggle completed, claimed and locked quests'
      );
      toggle.addEventListener('click', () => {
        if (achievementActive) prefs.showCompleted = !prefs.showCompleted;
        else prefs.showInactiveQuests = !prefs.showInactiveQuests;
        savePrefs(); render();
      });
      footer.replaceChildren(el('span', '', status), toggle);
    }
    refreshButton.disabled = achievementActive ? achievementState.loading :
      view === 'collections' ? collectionState.loading : questState.inFlight;
    refreshButton.title = achievementActive ? 'Refresh achievements' :
      view === 'collections' ? 'Refresh collections' : 'Refresh quests';
    refreshButton.setAttribute('aria-label', refreshButton.title);
  }

  // --- SHARED WINDOW INTERACTION. ---
  minimizeButton.addEventListener('click', () => {
    prefs.docked = true; prefs.hidden = false; savePrefs(); render();
  });
  hideButton.addEventListener('click', () => {
    prefs.hidden = true; prefs.docked = false; savePrefs(); render();
  });
  dockHide.addEventListener('click', () => {
    prefs.hidden = true; prefs.docked = false; savePrefs(); render();
  });
  launcher.addEventListener('click', () => {
    prefs.hidden = false; prefs.docked = false;
    const available = availableTabs();
    if (available.achievements && !available.quests &&
        !available.allMatches.some(a => a.current < a.total)) {
      prefs.showCompleted = true;
    }
    savePrefs(); render();
  });
  refreshButton.addEventListener('click', () => {
    const view = effectiveView(availableTabs());
    if (view === 'quests') void syncQuests(true);
    else if (view === 'achievements') void syncAchievements();
    else if (view === 'collections') void syncCollections(true);
  });

  function beginDrag(e, target) {
    if (e.button !== 0 || e.target.closest('button')) return;
    const rect = target.getBoundingClientRect();
    dragging = { pointerId: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  }
  function moveDrag(e) {
    if (!dragging || dragging.pointerId !== e.pointerId) return;
    prefs.x = e.clientX - dragging.dx;
    prefs.y = e.clientY - dragging.dy;
    applyPosition();
  }
  function endDrag(e) {
    if (!dragging || dragging.pointerId !== e.pointerId) return;
    dragging = null; savePrefs();
  }
  for (const [handle, target] of [[header, root], [dockGrip, dock]]) {
    handle.addEventListener('pointerdown', e => beginDrag(e, target));
    handle.addEventListener('pointermove', moveDrag);
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('lostpointercapture', endDrag);
  }
  window.addEventListener('resize', applyPosition);

  // --- DATA SYNCHRONIZATION: GET ONLY, same origin, existing browser session. ---
  async function fetchQuestPanel(key) {
    const endpoint = new URL('/event_page.php?event=13&map=24', location.origin);
    endpoint.searchParams.set('panel', key);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(endpoint, {
        method: 'GET', credentials: 'same-origin', cache: 'no-store',
        headers: { Accept: 'application/json' }, signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('Veyra returned a page instead of JSON.');
      }
      const data = await response.json();
      if (data?.status !== 'ok' || !data.panel || typeof data.panel !== 'object') {
        throw new Error(data?.message || 'Invalid quest panel response.');
      }
      return data.panel;
    } finally { clearTimeout(timeout); }
  }

  async function syncQuests(force = false) {
    if (!questsEnabled || questState.inFlight || (!force && document.hidden)) return;
    questState.inFlight = true;
    questState.lastAttempt = Date.now();
    render();
    const targets = [['story', 'journal'], ['daily', 'sanctuary:board']];
    const results = await Promise.allSettled(targets.map(([, key]) => fetchQuestPanel(key)));
    results.forEach((result, i) => {
      const entry = questState[targets[i][0]];
      entry.loading = false;
      if (result.status === 'fulfilled') {
        entry.panel = result.value;
        entry.updatedAt = Date.now();
        entry.error = '';
      } else {
        entry.error = result.reason?.name === 'AbortError' ? 'Quest request timed out.' :
          result.reason?.message || 'Unable to load quest progress.';
        console.warn('[Completionist Tracker] Quest request failed:', entry.error);
      }
    });
    questState.inFlight = false;
    render();
  }

  async function syncAchievements() {
    if (!achievementsEnabled || achievementState.loading || document.hidden) return;
    achievementState.loading = true;
    achievementState.lastAttempt = Date.now();
    render();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const endpoint = new URL('/achievements.php', location.origin);
      endpoint.searchParams.set('gate', realm.achievementGate);
      const response = await fetch(endpoint, {
        method: 'GET', credentials: 'same-origin', cache: 'no-store',
        headers: { Accept: 'text/html' }, signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (new URL(response.url).pathname.toLowerCase() !== '/achievements.php') {
        throw new Error('Redirected away from achievements.');
      }
      const records = parseAchievements(await response.text());
      achievementState.records = records;
      achievementState.lastSync = Date.now();
      achievementState.loaded = true;
      achievementState.error = '';
    } catch (error) {
      achievementState.error = error?.name === 'AbortError' ? 'Request timed out' :
        error?.message || 'Unable to refresh achievements.';
      console.warn('[Completionist Tracker] Achievement request failed:', achievementState.error);
    } finally {
      clearTimeout(timeout);
      achievementState.loading = false;
      scanMonsters();
      render();
    }
  }

  async function syncCollections(force = false) {
    if (collectionState.loading || (!force && document.hidden)) return;
    collectionState.loading = true;
    collectionState.lastAttempt = Date.now();
    // Avoid rerendering the search control while a user is typing.
    if (effectiveView(availableTabs()) !== 'collections') render();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const endpoint = new URL('/collections.php', location.origin);
      const response = await fetch(endpoint, {
        method: 'GET', credentials: 'same-origin', cache: 'no-store',
        headers: { Accept: 'text/html' }, signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (new URL(response.url).pathname.toLowerCase() !== '/collections.php') {
        throw new Error('Redirected away from collections.');
      }
      const records = parseCollections(await response.text());
      collectionState.records = records;
      collectionState.loaded = true;
      collectionState.lastSync = Date.now();
      collectionState.error = '';
    } catch (error) {
      collectionState.error = error?.name === 'AbortError' ? 'Request timed out' :
        error?.message || 'Unable to refresh collections.';
      console.warn('[Completionist Tracker] Collection request failed:', collectionState.error);
    } finally {
      clearTimeout(timeout);
      collectionState.loading = false;
      render();
    }
  }

  let lastMonsterSignature = '';
  function scanMonsters() {
    if (!achievementsEnabled) return;
    const names = readMonsterNames();
    const signature = names.map(normalize).sort().join('|');
    if (signature === lastMonsterSignature) return;
    lastMonsterSignature = signature;
    achievementState.names = names;
    render();
  }
  scanMonsters();
  const monsterArea = document.querySelector('.monster-container');
  if (achievementsEnabled && monsterArea) {
    new MutationObserver(scanMonsters).observe(monsterArea, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['data-name']
    });
  }
  if (achievementsEnabled) {
    setInterval(scanMonsters, 5_000);
    setInterval(() => { if (!document.hidden) void syncAchievements(); }, ACH_REFRESH_MS);
    void syncAchievements();
  }
  if (questsEnabled) {
    setInterval(() => void syncQuests(), QUEST_REFRESH_MS);
    document.addEventListener('event-core:action-complete', e => {
      if (str(e.detail?.action).startsWith('quest_')) void syncQuests(true);
    });
    void syncQuests();
  }
  setInterval(() => { if (!document.hidden) void syncCollections(); }, COLLECTION_REFRESH_MS);
  void syncCollections();
  function refreshOnReturn() {
    if (document.hidden) return;
    if (questsEnabled && Date.now() - questState.lastAttempt >= 10_000) void syncQuests();
    if (achievementsEnabled && Date.now() - achievementState.lastAttempt >= 30_000) void syncAchievements();
    if (Date.now() - collectionState.lastAttempt >= 30_000) void syncCollections();
  }
  window.addEventListener('focus', refreshOnReturn);
  document.addEventListener('visibilitychange', refreshOnReturn);
  render();
})();
