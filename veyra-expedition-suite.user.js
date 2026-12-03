// ==UserScript==
// @name         Veyra - Expedition Suite
// @namespace    veyra-expedition-suite
// @version      0.1.0
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js
// @author       Onponmon
// @description  Dragon Realm expeditions, desktop and phone. Item Count labels: on the Guild Commission Forge, how many of each requested item you own, whether you have enough, and how many you'd have left. Class Color Banners: on the run battle board, each enemy's role label as a strip in its role colour (warrior, tank, mage, healer, archer, assassin), with an orange edge on enemies about to use an area attack (cone, row…) and a red edge on lethal ones. Works in Stay on iPhone too (it does not run scripts inside the Lodge popup). Read-only: one GET of the lodge's own state when the commissions view opens; nothing is ever sent.
// @match        https://demonicscans.org/event_hunt.php*
// @match        https://www.demonicscans.org/event_hunt.php*
// @match        https://veyragame.com/event_hunt.php*
// @match        https://www.veyragame.com/event_hunt.php*
// @match        https://demonicscans.org/event_page.php*
// @match        https://www.demonicscans.org/event_page.php*
// @match        https://veyragame.com/event_page.php*
// @match        https://www.veyragame.com/event_page.php*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

/*
 * 0.1.0 (packaging step 2, user request 2026-12-02): new piece, two features.
 *  - Item Count labels = "Veyra - Expedition Commission Counts" 0.2.1, code unchanged (its vcc- names and the shared
 *    data-vcc-attached mark are kept, so an old Commission Counts copy still installed stands down instead of doubling).
 *  - Class Color Banners = the battle-board marking from Mobile Interface 0.4.17 (phone only there), moved here and
 *    shown on desktop too. Replaces the Enemy Class Colors 0.1.1 dots (retired). Mobile Interface 0.4.18 drops it.
 *  Delete "Veyra - Expedition Commission Counts" and "Veyra - Expedition Enemy Class Colors" after installing this.
 *
 * Commission Counts history: 0.1.0 in-frame only (nothing on Stay); 0.2.0 map-page host mode; 0.2.1 rows redrawn
 * synchronously after the lodge re-renders, delivered cost subtracted at once (passed on Stay 11/30).
 */

// Two ways in, one copy of the work:
// - Inside the popup (event_hunt.php): Tampermonkey runs scripts in iframes, so it attaches directly.
// - On the map page (event_page.php): Stay on iPhone does not run scripts inside iframes, so the
//   map-page copy watches for the popup (iframe.hunt-frame) and attaches to it from outside.
//   The popup is the same site, so reading and adding to it is allowed.
// Whichever copy reaches the popup first marks it; the other then stands down.
// No @noframes on purpose.

(() => {
  'use strict';

  function attach(win, doc) {
    attachBanners(win, doc);
    attachCounts(win, doc);
  }

  // ---- Class Color Banners (0.1.0; from Mobile Interface 0.4.17) ----
  // The run battle board (#boards > .formation-grid, rebuilt by the game's renderBattle() on every state change).
  // Tile (hunt.js): div.cell(.enemy-cell when the unit has no class) > button.unit with span.unit-role and, for an
  // enemy with an intent, span.intent-chip (LETHAL / DANGER, a shape such as CONE or ROW, or SUPPORT / MOVE / HIT).
  // Large bosses are button.unit.boss-unit placed straight in the grid. The tile's title is "Name / Role: HP".
  //  - Role strip: CSS only, keyed on the title, so it holds through every re-render. Party tiles are never
  //    .enemy-cell; .you and the cart (.objective-neutral) are excluded; a boss whose role reads "Boss" gets none.
  //  - Edges: data-vxs-intent ("area" / "lethal") from the chip text, set inside the MutationObserver callback
  //    (a microtask, before the re-rendered board is painted), so the edge never blinks.
  // Desktop and phone alike; the only phone difference is a 2px edge on the ~48px tiles (3px on desktop).
  // Colours: the retired Enemy Class Colors dots' (healer yellow, warrior brown, tank red, assassin purple,
  // archer green, mage blue).
  const ROLES = { warrior: '#A87545', tank: '#EF4444', mage: '#3B82F6', healer: '#FACC15', archer: '#22C55E', assassin: '#A855F7' };
  const PHONE = '(max-width: 600px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse)';

  function bannerCss() {
    const unit = r => `html :is(.enemy-cell > .unit, .unit.boss-unit):not(.you):not(.objective-neutral)[title*=" ${r}:" i] > .unit-role`;
    return `${Object.keys(ROLES).map(unit).join(',\n')}{display:block!important;align-self:stretch!important;max-width:none!important;
  margin:1px 3px 0!important;padding:0 2px!important;border-radius:3px!important;color:#10131a!important;font-weight:700!important;
  text-shadow:none!important;line-height:1.35!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}
${Object.entries(ROLES).map(([r, c]) => `${unit(r)}{background:${c}!important;}`).join('\n')}
html .unit[data-vxs-intent="area"]{outline:3px solid #f08a24!important;outline-offset:-3px!important;}
html .unit[data-vxs-intent="lethal"]{outline:3px solid #ff4d4d!important;outline-offset:-3px!important;}
html .unit[data-vxs-intent] > .intent-chip{font-weight:700!important;}
@media ${PHONE}{html .unit[data-vxs-intent]{outline-width:2px!important;outline-offset:-2px!important;}}
`;
  }

  function markIntents(doc) {
    for (const unit of doc.querySelectorAll('button.unit')) {
      const t = String(unit.querySelector(':scope > .intent-chip')?.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
      const v = !t || unit.classList.contains('you') ? '' : /^(LETHAL|DANGER)$/.test(t) ? 'lethal'
        : /^(HIT|MOVE|SUPPORT)$/.test(t) ? '' : 'area';
      if (v) { if (unit.getAttribute('data-vxs-intent') !== v) unit.setAttribute('data-vxs-intent', v); }
      else if (unit.hasAttribute('data-vxs-intent')) unit.removeAttribute('data-vxs-intent');
    }
  }

  function attachBanners(win, doc) {
    const root = doc.documentElement;
    if (!root || !doc.body || root.dataset.vxsBoard) return;  // the other copy (frame / map page) got here first
    root.dataset.vxsBoard = win === window ? 'frame' : 'map';
    const style = doc.createElement('style');
    style.id = 'vxs-board-style';
    style.textContent = bannerCss();
    (doc.head || root).appendChild(style);
    new win.MutationObserver(() => markIntents(doc)).observe(doc.body, { childList: true, subtree: true, characterData: true });
    markIntents(doc);
  }

  // ---- Item Count labels (Commission Counts 0.2.1, unchanged) ----
  function attachCounts(win, doc) {

    const boot = doc.getElementById('huntBootstrap');
    const content = doc.getElementById('lodgeContent');
    if (!boot || !content || !doc.documentElement) return false;
    if (doc.documentElement.dataset.vccAttached) return false; // the other copy got here first
    doc.documentElement.dataset.vccAttached = win === window ? 'frame' : 'map';

    const ds = boot.dataset;
    if ((ds.mode || 'normal') !== 'normal') return true; // The Clown's Challenge has no commissions.
    const event = Number(ds.event);
    if (!Number.isSafeInteger(event) || event <= 0) return true;
    const practice = ds.practice === '1';
    const embedded = ds.embed === '1';
    let lodgeMap = '';
    try { lodgeMap = new URL(ds.lodge || '', win.location.origin).searchParams.get('map') || ''; } catch (_) { /* no lodge map */ }

    const FRESH_MS = 15000;   // reuse counts for this long unless you deliver
    const TIMEOUT_MS = 15000;
    let cache = null;         // { at, used, owned: Map<key, qty>, names: Map<key, name>, commissions: [{ name, cost: [[key, qty]] }] }
    let estimate = null;      // set by a Deliver tap: { baseUsed, at } until the server confirms the delivery
    const CONFIRM_MS = 10000; // stop waiting for the server to confirm after this long
    const RECHECK_MS = 1500;  // how soon to look again while waiting
    let note = '';            // summary override while showing an estimate
    let inflight = null;
    let stale = false;
    let stopped = false;
    let lastFailed = false;
    let failedAt = 0;
    const RETRY_MS = 10000;   // after a failed load, wait before asking again

    const fmt = n => Number(n || 0).toLocaleString();
    const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();

    // ---- Data: the same state request the lodge itself polls ----
    function stateUrl() {
      const tab = new URLSearchParams(win.location.search).get('tab') || 'forge';
      const q = new URLSearchParams({ event: String(event) });
      if (practice) q.set('practice', '1');
      if (embedded) q.set('embed', '1');
      if (lodgeMap) q.set('lodge_map', lodgeMap);
      q.set('state', '1');
      q.set('tab', tab);
      return win.location.origin + '/event_hunt.php?' + q.toString();
    }

    function fetchCounts() {
      if (stopped) return Promise.resolve(null);
      if (inflight) return inflight;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      inflight = (async () => {
        try {
          const r = await fetch(stateUrl(), {
            credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
            headers: { Accept: 'application/json' }
          });
          if (r.status === 401) { stopped = true; return null; }
          const data = await r.json();
          if (!r.ok || !data || data.ok !== true || !Array.isArray(data.inventory)) return null;

          const owned = new Map();
          const names = new Map();
          for (const i of data.inventory) {
            const key = String(i.ITEM_KEY || '');
            if (!key) continue;
            if (i.NAME) names.set(key, String(i.NAME));
            // Same rule the Forge uses for materials: unenhanced, unequipped stacks.
            if (Number(i.ENHANCEMENT || 0) !== 0) continue;
            if (i.EQUIP_SLOT !== null && i.EQUIP_SLOT !== undefined) continue;
            owned.set(key, (owned.get(key) || 0) + Number(i.QUANTITY || 0));
          }
          const raw = (data.guildServices && data.guildServices.commissions) || {};
          const commissions = Object.values(raw).map(d => ({
            name: String((d && d.name) || ''),
            cost: Object.entries((d && d.cost) || {}).map(([k, q]) => [k, Number(q) || 0])
          }));
          const status = (data.guildServices && data.guildServices.commissionStatus) || {};
          return { at: Date.now(), used: Number(status.player_used), owned, names, commissions };
        } catch (_) {
          return null;
        } finally {
          clearTimeout(timer);
          inflight = null;
        }
      })();
      return inflight;
    }

    // ---- Page: find the commission cards the game drew ----
    function commissionCards() {
      const status = content.querySelector('.gv-commission-status');
      if (!status) return [];
      const service = status.closest('.gv-service') || content;
      return [...service.querySelectorAll('article.gv-card')].filter(card =>
        !card.closest('.gv-temper') &&
        [...card.querySelectorAll(':scope > button')].some(b => /deliver materials/i.test(b.textContent || '')));
    }

    function rowsFor(card, index, data, used) {
      const title = norm(card.querySelector(':scope > h3') && card.querySelector(':scope > h3').textContent);
      let ci = data.commissions.findIndex((c, i) => !used.has(i) && norm(c.name) === title);
      if (ci < 0 && data.commissions[index] && !used.has(index)) ci = index;
      const c = ci >= 0 ? data.commissions[ci] : null;
      if (ci >= 0) used.add(ci);

      const spans = [...card.querySelectorAll(':scope > .gv-cost > span')];
      return spans.map((span, j) => {
        const labelEl = span.querySelector('small');
        const label = norm(labelEl && labelEl.textContent);
        const shownNeed = Number(String((span.querySelector('strong') || {}).textContent || '').replace(/[^\d]/g, '')) || 0;
        let key = c && c.cost[j] ? c.cost[j][0] : '';
        if (c) {
          const byName = c.cost.find(([k]) => norm(data.names.get(k)) === label);
          if (byName) key = byName[0];
        }
        if (!key) for (const [k, n] of data.names) if (norm(n) === label) { key = k; break; }
        const fromCost = c && key ? c.cost.find(([k]) => k === key) : null;
        return {
          name: (labelEl && labelEl.textContent.trim()) || key || 'Item',
          need: fromCost ? fromCost[1] : shownNeed,
          have: key ? (data.owned.get(key) || 0) : null
        };
      });
    }

    function rowNode(row, showName) {
      const div = doc.createElement('div');
      const known = row.have !== null;
      const enough = known && row.have >= row.need;
      div.className = 'vcc-row ' + (!known ? 'vcc-unknown' : enough ? 'vcc-ok' : 'vcc-short');
      const main = doc.createElement('span');
      if (showName) main.append(doc.createTextNode(row.name + ': '));
      if (!known) {
        main.append(doc.createTextNode('your count is unavailable'));
        div.append(main);
        return div;
      }
      main.append(doc.createTextNode('You have '));
      const b = doc.createElement('b');
      b.textContent = fmt(row.have);
      main.append(b);
      const note = doc.createElement('small');
      note.textContent = enough ? `${fmt(row.have - row.need)} left after delivery` : `need ${fmt(row.need - row.have)} more`;
      div.append(main, note);
      return div;
    }

    function render(cards, data, note) {
      const used = new Set();
      let ready = 0;
      let known = true;
      cards.forEach((card, index) => {
        const rows = rowsFor(card, index, data, used);
        if (!rows.length) return;
        const short = rows.some(r => r.have !== null && r.have < r.need);
        if (rows.some(r => r.have === null)) known = false;
        else if (!short) ready++;

        const sig = JSON.stringify(rows);
        let box = card.querySelector(':scope > .vcc-owned');
        if (box && box.dataset.sig === sig) return;
        if (!box) {
          box = doc.createElement('div');
          box.className = 'vcc-owned';
          const cost = card.querySelector(':scope > .gv-cost');
          if (cost) cost.after(box); else card.insertBefore(box, card.querySelector(':scope > .gv-reward'));
        }
        box.dataset.sig = sig;
        box.replaceChildren(...rows.map(r => rowNode(r, rows.length > 1)));
        card.classList.toggle('vcc-card-short', short);
      });
      summary(cards, note || (known ? `Your own loot covers ${ready} of ${cards.length} commission${cards.length === 1 ? '' : 's'}.` : ''));
    }

    function summary(cards, text) {
      const grid = cards[0] && cards[0].parentElement;
      const heading = grid && grid.previousElementSibling && grid.previousElementSibling.matches('h3') ? grid.previousElementSibling : null;
      let p = content.querySelector('.vcc-summary');
      if (!text) { if (p) p.remove(); return; }
      if (!p) {
        p = doc.createElement('p');
        p.className = 'vcc-summary';
        if (heading) heading.after(p); else if (grid) grid.before(p); else return;
      }
      if (p.textContent !== text) p.textContent = text;
    }

    // ---- Wiring ----
    let timer = 0;
    let running = false;
    let again = false;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 120); };

    async function run() {
      if (!content.isConnected || !doc.defaultView) return; // popup closed
      if (running) { again = true; return; }
      running = true;
      try {
        if (!commissionCards().length) return;
        paint(); // show what we already know straight away; refresh below
        const due = !cache || stale || Date.now() - cache.at > FRESH_MS;
        if (due && Date.now() - failedAt >= RETRY_MS) {
          const fresh = await fetchCounts();
          if (fresh) {
            lastFailed = false; failedAt = 0;
            const waiting = estimate && Number.isFinite(estimate.baseUsed) && Number.isFinite(fresh.used) &&
              fresh.used <= estimate.baseUsed && Date.now() - estimate.at < CONFIRM_MS;
            if (waiting) {
              // The server hasn't counted the delivery yet; keep the estimate and look again shortly.
              setTimeout(schedule, RECHECK_MS);
            } else {
              cache = fresh; stale = false; estimate = null;
            }
          } else {
            lastFailed = true; failedAt = Date.now();
          }
        }
        const cards = commissionCards(); // The lodge may have redrawn while we waited.
        if (!cards.length) return;
        note = cache && lastFailed && (stale || estimate)
          ? 'Showing an estimate after your delivery. Counts will refresh when this view updates.' : '';
        if (cache) render(cards, cache, note);
        else summary(cards, lastFailed ? 'Your item counts could not load. They will retry when this view refreshes.' : '');
      } finally {
        running = false;
        if (again) { again = false; schedule(); }
      }
    }

    // Draw from what we already know, synchronously, so rows never blink out when the lodge redraws.
    function paint() {
      if (!cache || !content.isConnected) return;
      const cards = commissionCards();
      if (cards.length) render(cards, cache, note);
    }

    // A delivery changes your counts. Subtract its cost at once (the game redraws immediately),
    // then confirm with the server's numbers.
    content.addEventListener('click', e => {
      const b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!b || b.disabled || !/deliver materials/i.test(b.textContent || '')) return;
      stale = true;
      if (!cache || estimate) return; // one estimate at a time; the game also blocks rapid repeat taps
      const card = b.closest('article.gv-card');
      const title = norm(card && card.querySelector(':scope > h3') && card.querySelector(':scope > h3').textContent);
      const c = cache.commissions.find(x => norm(x.name) === title);
      if (!c) return;
      const owned = new Map(cache.owned);
      for (const [k, q] of c.cost) owned.set(k, Math.max(0, (owned.get(k) || 0) - q));
      estimate = { baseUsed: cache.used, at: Date.now() };
      cache = Object.assign({}, cache, { owned });
    }, true);

    const style = doc.createElement('style');
    style.id = 'vcc-style';
    style.textContent = `
      .vcc-owned{display:flex;flex-direction:column;gap:4px;margin:6px 0 8px}
      .vcc-row{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:5px 8px;border-radius:6px;border:1px solid;font-size:13px;line-height:1.3;font-weight:600}
      .vcc-row b{font-weight:700;color:#fff}
      .vcc-row small{font-size:12px;font-weight:500;opacity:.9}
      .vcc-ok{background:rgba(127,209,139,.10);border-color:rgba(127,209,139,.35);color:#a9e3b2}
      .vcc-short{background:rgba(255,138,138,.10);border-color:rgba(255,138,138,.45);color:#ffb3b3}
      .vcc-unknown{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.18);color:#cfcfcf}
      article.gv-card.vcc-card-short{box-shadow:inset 0 0 0 1px rgba(255,138,138,.5)}
      .vcc-summary{margin:0 0 10px;font-size:13px;color:#d9cfae}
      @media (max-width:520px){.vcc-row{padding:6px 8px}.vcc-row small{flex-basis:100%}}
    `;
    (doc.head || doc.documentElement).appendChild(style);

    new win.MutationObserver(() => { paint(); schedule(); }).observe(content, { childList: true, subtree: true });
    schedule();
    return true;
  }

  // ---- Entry points ----
  if (location.pathname === '/event_hunt.php') {
    attach(window, document);
    return;
  }
  if (location.pathname !== '/event_page.php') return;

  // Map page: find the lodge popup and attach to it from outside.
  function tryFrame(frame) {
    let doc, win;
    try { doc = frame.contentDocument; win = frame.contentWindow; } catch (_) { return; }
    if (!doc || !win || !/\/event_hunt\.php$/.test(win.location.pathname)) return;
    if (doc.readyState === 'loading') return; // its load event will call us again
    attach(win, doc);
  }
  function hook(frame) {
    if (!frame.dataset.vccHooked) {
      frame.dataset.vccHooked = '1';
      frame.addEventListener('load', () => tryFrame(frame));
    }
    tryFrame(frame);
  }
  const scan = () => document.querySelectorAll('iframe.hunt-frame').forEach(hook);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
