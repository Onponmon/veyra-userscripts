// ==UserScript==
// @name         Veyra - Expedition Suite
// @namespace    veyra-expedition-suite
// @version      0.3.0
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js
// @author       Onponmon
// @description  Dragon Realm expeditions, desktop and phone. Item Count labels: on the Guild Commission Forge, how many of each requested item you own, whether you have enough, and how many you'd have left. Class Color Banners: on the run battle board, each enemy's role label as a strip in its role colour (warrior, tank, mage, healer, archer, assassin), with an orange edge on enemies about to use an area attack (cone, row…) and a red edge on lethal ones. Status Icons: an icon on each status on the board (poison, burn, bleed, interrupt, shield, guard…) and in a unit's info popup (also Smoke Step, Taunt, Weakened, Exposed). Run Totals: when a run ends, everything you gained in it added up in one list above the game's award cards. Works in Stay on iPhone too (it does not run scripts inside the Lodge popup). Read-only: one GET of the lodge's own state when the commissions view opens; nothing is ever sent.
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
 * 0.3.0 (user request 2027-01-01): Run Totals. The end screen ("Expedition complete", or a run that ended early) lists
 *  every drop of the run on its own card, 8 at a time. Above it there is now one list with your own totals: your
 *  share of the shared supplies plus the drops you won, one tile per item. Items delivered to your guild's inventory are
 *  listed apart. The game's list stays as it is. No request: the totals come from the data the game draws its list from.
 * 0.2.1 (user report 2026-12-22): on the board the chip is now a larger icon with its count (rounds, shield
 *  points) in a badge, at the tile's left edge, halfway down; the status name is hidden (still in the page as invisible
 *  text) because the chip sat on the health bar on desktop. Unknown types keep their name showing.
 * 0.2.0 (user request 2026-12-22): Status Icons. An icon in front of the board's status chip (POISON 3, INTERRUPT,
 *  S 120, GUARD, FUSE…) and in front of each line of a unit's info popup ("Status effects"). Only adds an empty <i>;
 *  the game's text stays as it is (other scripts read it).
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
    attachTotals(win, doc);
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

  // ---- Status Icons (0.2.0) ----
  // What the game shows (hunt.js, read 12/22):
  //  - Board tile: ONE span.status-chip at most, first match of: FUSE n ROUNDS (Clown bombs) > a timed status
  //    "TYPE n" (u.status entries, type named by the server: POISON seen; BLEED / BURN per Dagorath Expedition
  //    Auto's Purify logic; STUN / SILENCE / ROOT only in that script's text checks, unconfirmed) > INTERRUPT >
  //    "S n" (shield points) > GUARD. Lower ones are hidden while a higher one shows.
  //  - Info popup (tap a unit): section.inspection-statuses with one <p> per effect: "Guard: 40% less incoming
  //    damage", "Smoke Step: 50% less…", "Taunt: draws adjacent single-target attacks", "Weakened: 35% less damage
  //    dealt" (key chilled), "Exposed: 30% more damage received", "Interrupted: only Guard is available", each
  //    "/ N rounds."; then "Shield: N damage absorption remaining."
  // We add an empty <i class="vxs-sico" data-vxs-s="key"> in front: no text, so the game's text (which the
  // Dagorath Expedition Auto reads to spot statuses) is unchanged. Board icons get a title naming only their own
  // status (that script also reads titles inside the tile). Set in the same observer callback as the edges, so
  // they never blink.
  const ICON_STROKE = 'stroke="#0b0f17" stroke-width="1" stroke-linejoin="round"';
  const ICONS = {
    guard: `<path d="M8 1 14 3v5c0 3.5-2.6 6-6 7-3.4-1-6-3.5-6-7V3z" fill="#cbd5e1" ${ICON_STROKE}/><path d="M8 3v10" stroke="#64748b" stroke-width="1.2"/>`,
    shield: `<path d="M8 1l6 3.5v7L8 15l-6-3.5v-7z" fill="#38bdf8" ${ICON_STROKE}/><path d="M8 4l3.5 2v4L8 12l-3.5-2V6z" fill="#bae6fd"/>`,
    interrupt: `<circle cx="8" cy="8" r="6" fill="#fed7aa" stroke="#ea580c" stroke-width="2.4"/><path d="M4 12 12 4" stroke="#ea580c" stroke-width="2.4"/>`,
    poison: `<path d="M8 1.5S3 7.5 3 10.5a5 5 0 0 0 10 0C13 7.5 8 1.5 8 1.5z" fill="#84cc16" ${ICON_STROKE}/><circle cx="6.4" cy="10.3" r="1.1" fill="#1a2e05"/><circle cx="9.6" cy="10.3" r="1.1" fill="#1a2e05"/><path d="M6.5 12.8h3" stroke="#1a2e05" stroke-width="1"/>`,
    bleed: `<path d="M8 1.5S3 7.5 3 10.5a5 5 0 0 0 10 0C13 7.5 8 1.5 8 1.5z" fill="#dc2626" ${ICON_STROKE}/><path d="M6 9.5c0 1.5.8 2.5 2 2.8" stroke="#fecaca" stroke-width="1.2" fill="none"/>`,
    burn: `<path d="M8 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2.5 2-3.5 2.5-5.5 1 1.5 1.5 2 2 2C7.5 4.5 7 3 8 1z" fill="#f97316" ${ICON_STROKE}/><path d="M8 8c.5 1.5 2.5 2.3 2.5 4a2.5 2.5 0 0 1-5 0c0-1.2 1-1.8 1.3-2.8.4.6.8.9 1.2.9 0-.8-.3-1.3 0-2.1z" fill="#fde047"/>`,
    stun: `<path d="M8 1l1.8 4.6 4.9.2-3.8 3.1 1.3 4.7L8 10.9l-4.2 2.7 1.3-4.7-3.8-3.1 4.9-.2z" fill="#facc15" ${ICON_STROKE}/>`,
    silence: `<path d="M2.5 3h11v7.5H7L4 13.5v-3H2.5z" fill="#c4b5fd" ${ICON_STROKE}/><path d="M3 14 13.5 2" stroke="#7c3aed" stroke-width="2"/>`,
    root: `<path d="M8 1v8M8 9l-4 5M8 9l4 5M8 9v6M8 5.5 4 4.5M8 4l4-1.5" stroke="#a16207" stroke-width="2" stroke-linecap="round" fill="none"/>`,
    evade: `<path d="M4.5 12.5a3 3 0 0 1-.3-6 4 4 0 0 1 7.6-.6 3.2 3.2 0 0 1 .2 6.6z" fill="#94a3b8" ${ICON_STROKE}/>`,
    taunt: `<circle cx="8" cy="8" r="6.5" fill="#f43f5e" ${ICON_STROKE}/><path d="M8 3.8v5.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="12" r="1.2" fill="#fff"/>`,
    weakened: `<path d="M8 1.5v13M2.4 4.8l11.2 6.4M2.4 11.2l11.2-6.4" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/><path d="M6.3 2.5 8 4l1.7-1.5M6.3 13.5 8 12l1.7 1.5" stroke="#93c5fd" stroke-width="1.3" fill="none"/>`,
    exposed: `<circle cx="8" cy="8" r="5" fill="none" stroke="#f87171" stroke-width="2"/><circle cx="8" cy="8" r="1.6" fill="#f87171"/><path d="M8 .8v3.4M8 11.8v3.4M.8 8h3.4M11.8 8h3.4" stroke="#f87171" stroke-width="1.8"/>`,
    fuse: `<circle cx="7" cy="10" r="5" fill="#7c8aa5" ${ICON_STROKE}/><path d="M10 6.5 12 4" stroke="#a8a29e" stroke-width="1.5"/><circle cx="12.8" cy="3.2" r="1.8" fill="#fb923c"/>`,
    other: `<circle cx="8" cy="8" r="6.5" fill="#94a3b8" ${ICON_STROKE}/><path d="M6 6.2a2 2 0 1 1 2.6 1.9c-.5.2-.6.6-.6 1.1v.6" stroke="#0b0f17" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="8" cy="12" r="1" fill="#0b0f17"/>`,
  };
  // Timed status types (the server's name, any case) → icon. Unknown types get "other" and keep their own text.
  const TYPE_ICON = [[/poison|venom|toxi/i, 'poison'], [/bleed|blood/i, 'bleed'], [/burn|fire|ignite|scorch/i, 'burn'],
    [/stun|daze/i, 'stun'], [/silenc/i, 'silence'], [/root|snare|bind|pin/i, 'root'], [/chill|weak|frost/i, 'weakened'],
    [/expos|vulner|break/i, 'exposed'], [/interrupt/i, 'interrupt'], [/shield/i, 'shield'], [/guard/i, 'guard']];
  const TIP = {
    guard: 'Guard: 40% less incoming damage', shield: 'Shield: absorbs damage before HP', interrupt: 'Interrupted: only Guard can be used',
    poison: 'Poison: damage over time', bleed: 'Bleed: damage over time', burn: 'Burn: damage over time',
    stun: 'Stun', silence: 'Silence', root: 'Root', weakened: 'Weakened: 35% less damage dealt', exposed: 'Exposed: 30% more damage received',
    fuse: 'Fuse: explodes when the count reaches 0',
  };
  // Info popup lines, by their opening words.
  const POPUP_ICON = [[/^guard:/i, 'guard'], [/^smoke step:/i, 'evade'], [/^taunt:/i, 'taunt'], [/^weakened:/i, 'weakened'],
    [/^exposed:/i, 'exposed'], [/^interrupted:/i, 'interrupt'], [/^shield:/i, 'shield']];

  function chipStatus(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    if (/^FUSE\b/i.test(t)) return { key: 'fuse', tip: `${TIP.fuse} (${t.replace(/^FUSE\s*/i, '').toLowerCase()})`, n: (t.match(/\d+/) || [''])[0] };
    if (/^INTERRUPT\b/i.test(t)) return { key: 'interrupt', tip: TIP.interrupt, n: '' };
    if (/^S \d/.test(t)) return { key: 'shield', tip: `Shield: absorbs ${t.slice(2)} damage before HP`, n: t.slice(2) };
    if (/^GUARD$/i.test(t)) return { key: 'guard', tip: TIP.guard, n: '' };
    const m = t.match(/^(.*?)\s+(\d+)$/);
    const type = m ? m[1] : t;
    const key = (TYPE_ICON.find(([re]) => re.test(type)) || [])[1] || 'other';
    const name = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
    const tip = (key === 'other' ? name : TIP[key].replace(/^[^:]+/, name)) + (m ? ` (${m[2]} left)` : '');
    return { key, tip, n: m ? m[2] : '' };
  }

  // n: the count shown as a badge on a board icon (a CSS attr(), so it adds no text to the page).
  function putIcon(doc, host, key, tip, n) {
    const first = host.firstElementChild;
    if (first && first.classList.contains('vxs-sico')) {
      if (first.getAttribute('data-vxs-s') === key && (tip == null || first.title === tip) &&
        (n == null || first.getAttribute('data-vxs-n') === n)) return;
      first.remove();
    }
    const i = doc.createElement('i');
    i.className = 'vxs-sico';
    i.setAttribute('data-vxs-s', key);
    i.setAttribute('aria-hidden', 'true');
    if (tip) i.title = tip;
    if (n != null) i.setAttribute('data-vxs-n', n);
    host.prepend(i);
  }

  function markStatuses(doc) {
    for (const chip of doc.querySelectorAll('button.unit > .status-chip')) {
      const s = chipStatus(chip.textContent);
      if (!s) continue;
      putIcon(doc, chip, s.key, s.tip, s.n);
      // Known status: icon only (name hidden, kept as invisible text). Unknown: icon + the game's name.
      const mode = s.key === 'other' ? 'named' : 'icon';
      if (chip.getAttribute('data-vxs-chip') !== mode) chip.setAttribute('data-vxs-chip', mode);
      // The corner icon is placed against its tile; give the tile a position only if the game left it static.
      const unit = chip.parentElement;
      if (mode === 'icon' && !unit.hasAttribute('data-vxs-rel') && doc.defaultView.getComputedStyle(unit).position === 'static')
        unit.setAttribute('data-vxs-rel', '');
    }
    for (const p of doc.querySelectorAll('.inspection-statuses > p')) {
      const key = (POPUP_ICON.find(([re]) => re.test(String(p.textContent || '').trim())) || [])[1];
      if (key) putIcon(doc, p, key, null);
    }
  }

  function iconCss() {
    const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${svg}</svg>`)}")`;
    return `html .vxs-sico{display:inline-block!important;width:1.25em!important;height:1.25em!important;margin:0 .2em 0 0!important;
  vertical-align:-.28em!important;background:center/contain no-repeat!important;flex:none!important;font-style:normal!important;}
html button.unit > .status-chip > .vxs-sico{width:1.15em!important;height:1.15em!important;margin-right:.15em!important;}
html button.unit[data-vxs-rel]{position:relative!important;}
html button.unit > .status-chip[data-vxs-chip="icon"]{position:absolute!important;top:calc(50% - 12px)!important;left:2px!important;right:auto!important;bottom:auto!important;
  z-index:3!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;
  font-size:0!important;line-height:0!important;color:transparent!important;text-shadow:none!important;transform:none!important;}
html button.unit > .status-chip[data-vxs-chip="icon"] > .vxs-sico{position:relative!important;width:24px!important;height:24px!important;margin:0!important;
  vertical-align:top!important;filter:drop-shadow(0 0 1.5px #000) drop-shadow(0 0 1px #000)!important;}
html button.unit > .status-chip[data-vxs-chip="icon"] > .vxs-sico[data-vxs-n]:not([data-vxs-n=""])::after{content:attr(data-vxs-n);position:absolute;
  right:-5px;bottom:-4px;min-width:8px;padding:0 3px;border-radius:7px;background:#0b0f17;border:1px solid #e5e7eb;
  color:#fff;font:700 11px/13px Arial,sans-serif;text-align:center;font-style:normal;}
@media ${PHONE}{html button.unit > .status-chip[data-vxs-chip="icon"]{top:calc(50% - 10px)!important;left:1px!important;}
  html button.unit > .status-chip[data-vxs-chip="icon"] > .vxs-sico{width:20px!important;height:20px!important;}
  html button.unit > .status-chip[data-vxs-chip="icon"] > .vxs-sico[data-vxs-n]:not([data-vxs-n=""])::after{font-size:10px;line-height:12px;}}
html .inspection-statuses > p > .vxs-sico{width:1.45em!important;height:1.45em!important;margin-right:.35em!important;}
${Object.entries(ICONS).map(([k, svg]) => `html .vxs-sico[data-vxs-s="${k}"]{background-image:${uri(svg)}!important;}`).join('\n')}
`;
  }

  function attachBanners(win, doc) {
    const root = doc.documentElement;
    if (!root || !doc.body || root.dataset.vxsBoard) return;  // the other copy (frame / map page) got here first
    root.dataset.vxsBoard = win === window ? 'frame' : 'map';
    const style = doc.createElement('style');
    style.id = 'vxs-board-style';
    style.textContent = bannerCss() + iconCss();
    (doc.head || root).appendChild(style);
    const mark = () => { markIntents(doc); markStatuses(doc); };
    new win.MutationObserver(mark).observe(doc.body, { childList: true, subtree: true, characterData: true });
    mark();
  }

  // ---- Run Totals (0.3.0) ----
  // The game (loot-results.js, hunt.js phaseDialog / showLootResults) draws the award cards with
  // window.HuntLootResults.render(party, catalog), from party.run.lootHistory: every settled drop of the run.
  //  - lot.personal: shared supplies, lot.allocations = { actor id: quantity }.
  //  - otherwise lot.winner = the actor id that got all lot.quantity (none: passed, or taken by the NPC adjustment);
  //    lot.guild_delivery: it went to the winner's guild inventory, not to the player.
  //  - you = the actor whose uid is #huntBootstrap's data-user (bots excluded), as in the game's myActor().
  // We wrap render(): the game's node comes back unchanged except for our section in front, and only once the run is
  // over. So there is no request, no tap on "Show earlier awards", and it also shows under "Loot results" on a finished run.
  // If the game drew the screen before this script loaded (a slow reload), "Loot results" on the map shows it.
  const RARITY = ['mythical', 'legendary', 'epic', 'rare', 'common', 'basic'];
  const RARITY_COLOR = { mythical: '#e0787f', legendary: '#d0b475', epic: '#a58abd', rare: '#6b9abf' }; // the game's card colours

  // { kept, guild: [{ key, quantity }], drops } or null when this isn't your finished run.
  function runTotals(party, uid) {
    const run = party && party.run;
    if (!run || !['cleared', 'failed'].includes(run.phase) || run.boss_test) return null;
    const me = (run.actors || []).find(a => Number(a.uid) === uid && !a.bot);
    const lots = (run.lootHistory || []).filter(l => l.settled === true);
    if (!uid || !me || !lots.length) return null;
    const kept = new Map(), guild = new Map();
    for (const lot of lots) {
      const n = Number(lot.personal ? (lot.allocations || {})[me.id] : lot.winner === me.id ? lot.quantity : 0) || 0;
      if (n <= 0) continue;
      const to = lot.guild_delivery && !lot.personal ? guild : kept;
      to.set(lot.item, (to.get(lot.item) || 0) + n);
    }
    const list = m => [...m].map(([key, quantity]) => ({ key, quantity }));
    return { kept: list(kept), guild: list(guild), drops: lots.length };
  }

  function totalsNode(doc, totals, catalog, imagePath) {
    const el = (tag, cls, text) => { const n = doc.createElement(tag); n.className = cls; if (text != null) n.textContent = text; return n; };
    const num = n => n.toLocaleString();
    const grid = items => {
      const g = el('div', 'vxs-gain-grid');
      const rows = items.map(({ key, quantity }) => {
        const item = (catalog && catalog.items && catalog.items[key]) || {};
        const rank = RARITY.indexOf(item.RARITY);
        return { quantity, rarity: item.RARITY || '', rank: rank < 0 ? RARITY.length : rank, name: item.NAME || String(key).replace(/_/g, ' '), img: imagePath(item.IMAGE_URL) };
      }).sort((a, b) => a.rank - b.rank || b.quantity - a.quantity || a.name.localeCompare(b.name));
      for (const r of rows) {
        const tile = el('div', 'vxs-gain-item');
        tile.dataset.vxsRarity = r.rarity;
        tile.title = r.rarity ? `${r.name} (${r.rarity})` : r.name;
        if (r.img) {
          const img = el('img', 'vxs-gain-img');
          img.alt = ''; img.width = 32; img.height = 32; img.decoding = 'async';
          img.onerror = () => img.remove();
          img.src = r.img;
          tile.append(img);
        }
        tile.append(el('span', 'vxs-gain-name', r.name), el('b', 'vxs-gain-n', `×${num(r.quantity)}`));
        g.append(tile);
      }
      return g;
    };
    const { kept, guild, drops } = totals;
    const sum = kept.reduce((n, i) => n + i.quantity, 0);
    const box = el('section', 'vxs-gain');
    box.append(el('div', 'vxs-gain-title', 'What you gained this run'));
    box.append(el('div', 'vxs-gain-sub', (kept.length ? `${num(sum)} item${sum === 1 ? '' : 's'} of ${kept.length} kind${kept.length === 1 ? '' : 's'}`
      : 'No items went to you') + `, counted from ${num(drops)} party drop${drops === 1 ? '' : 's'}`));
    if (kept.length) box.append(grid(kept));
    if (guild.length) box.append(el('div', 'vxs-gain-sub', "You won these for your guild's inventory"), grid(guild));
    return box;
  }

  const totalsCss = () => `html .vxs-gain{margin:0 0 14px;padding:10px 12px;border:1px solid #6f6242;border-radius:10px;background:#1b2125;text-align:left;}
html .vxs-gain-title{font:600 17px/1.3 Georgia,serif;color:#eee6d4;}
html .vxs-gain-sub{margin:2px 0 8px;font-size:12px;line-height:1.35;color:#b6c2c7;}
html .vxs-gain-grid + .vxs-gain-sub{margin-top:10px;}
html .vxs-gain-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:5px;}
html .vxs-gain-item{display:flex;align-items:center;gap:8px;min-width:0;min-height:40px;box-sizing:border-box;padding:4px 8px;border-radius:6px;
  border-left:3px solid #5a6770;background:#ffffff0a;}
${Object.entries(RARITY_COLOR).map(([r, c]) => `html .vxs-gain-item[data-vxs-rarity="${r}"]{border-left-color:${c};}`).join('\n')}
html .vxs-gain-img{flex:none;width:32px;height:32px;object-fit:contain;}
html .vxs-gain-name{flex:1 1 auto;min-width:0;font-size:13px;line-height:1.2;color:#dce4e7;overflow-wrap:anywhere;}
html .vxs-gain-n{flex:none;font-size:15px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums;}
@media ${PHONE}{html .vxs-gain{padding:8px;margin-bottom:10px;}html .vxs-gain-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;}
  html .vxs-gain-item{padding:3px 6px;gap:6px;}}
`;

  function attachTotals(win, doc) {
    const root = doc.documentElement;
    const boot = doc.getElementById('huntBootstrap');
    const loot = win.HuntLootResults;
    if (!root || !boot || !loot || typeof loot.render !== 'function' || root.dataset.vxsGain) return;
    root.dataset.vxsGain = win === window ? 'frame' : 'map';
    const style = doc.createElement('style');
    style.id = 'vxs-gain-style';
    style.textContent = totalsCss();
    (doc.head || root).appendChild(style);
    const render = loot.render;
    const imagePath = url => (typeof loot.imagePath === 'function' ? loot.imagePath(url) : null);
    loot.render = function (party, catalog) {
      const node = render.apply(this, arguments);
      try {
        const totals = runTotals(party, Number(boot.dataset.user));
        if (totals) node.prepend(totalsNode(doc, totals, catalog, imagePath));
      } catch (_) { /* never in the way of the game's own list */ }
      return node;
    };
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
