// ==UserScript==
// @name         Veyra - Battle Panel Suite
// @namespace    veyra-wilderness-navigator
// @version      0.6.0
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-battle-panel-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-battle-panel-suite.user.js
// @description  Adds a World Breaker Slash (1000 stamina) button to battles that stop at 200. A panel on every wave and guild dungeon battle for viewing and joining the other monsters in the area: previous / current / next encounter cards, monster-type chips (the whole wave or floor, one type, or a jump to another type), tap to join and open, timers or HP, damage-based loot previews. Tap a loot icon for its details. Sends a request to the game only when you tap a card (join).
// @match        https://demonicscans.org/battle.php*
// @match        https://www.demonicscans.org/battle.php*
// @match        https://veyragame.com/battle.php*
// @match        https://www.veyragame.com/battle.php*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==

/*
 * 0.6.0 (owner request 2026-12-26): "World Breaker Slash (1000 STAMINA)" button after the 200 one on every battle page
 *    that has a 200 button but no 1000 one (waves, guild dungeons, event bosses). One click = one attack: it presses the
 *    game's own 200 button with the 1000 values, so the game sends its own request and its server decides whether the
 *    monster allows it. Not added when the game or the Mobile Interface already shows a 1000 button. Works without the panel.
 * 0.5.2 (owner request 2026-12-04, from the Dagorath review): a page read whose reply has no address (another
 *    script's fetch replacement answering from its cache, e.g. the Dagorath AEngine on guild_dungeon_location.php)
 *    no longer throws "Invalid URL" and breaks the dungeon roster refresh; the requested address is used instead,
 *    as in the Active Wave Suite. Nothing else changed.
 * 0.5.1 (phone test 2026-12-02): guild dungeon order is by encounter id (dgmid), not the floor page's row order.
 *    The floor page moves joined monsters to the front, so the list reshuffled after every join. "All", type
 *    lists and positions (dead rows included) now follow dgmid, which never changes. Waves unchanged.
 * 0.5.0 (packaging step 1, user request 2026-12-02): renamed "Veyra - Battle Panel Suite" (was "Veyra - Battle
 *    Navigator" 0.4.2). Script managers treat the new name as a new script: delete the Battle Navigator. If both
 *    run, the second copy does nothing (one panel). Panel id, settings and caches keep their keys (vwn02-…), so the
 *    Mobile Interface still docks it and nothing saved is lost.
 *  - @noframes: no longer runs inside other pages' hidden frames (the Active Wave Suite's claim frame).
 *  - Wave type chips, like the dungeon ones (#vwn-types): "All N" (every living monster on the wave, the default,
 *    as before), the current monster's type, and every other living type. All / this type are remembered
 *    (vwn02-settings.waveMode); another type is a one-off jump: previous / next become the nearest living monsters
 *    of that type before and after this one in the wave's order. The row is left out on a wave with one type.
 *    When the current encounter has gone, the type lists start from the same place the 0.2.1 recovery logic
 *    finds for the whole wave.
 *  - Dungeons, joining, loot, timers and the docked strip are unchanged.
 * 0.4.2 (user request 2026-11-29): renamed "Veyra - Battle Navigator" (was "Veyra - Dragon Realm Wilderness
 *    Navigator"; it has covered every wave and guild dungeons since 0.2.4 / 0.3.0). Code unchanged. Script managers
 *    treat a new name as a new script: delete the old one. If both run, the second copy does nothing (one panel).
 *    Settings and caches keep their keys (vwn02-…), so nothing is lost.
 * 0.4.1 (Handoff 4, from the user's desktop screenshots 2026-11-29): with fewer than four other monsters in the list
 *    the hand went round the list and showed the same monster in several slots (e.g. one Rukka in all four). Each
 *    monster now appears once: NEXT first, then PREVIOUS, NEXT +2, PREV −2; slots left over are empty.
 * 0.4.0 (Handoff 4, user request 2026-11-28): guild dungeons are no longer limited to one monster type.
 *  - A row of type chips above the cards: "All N" (every living monster on the floor, in floor order), the
 *    current monster's type ("Junk-Magus 10", the default, as in 0.3.0) and every other living type. All /
 *    this type are remembered; another type is a one-off jump: previous / next become the nearest living
 *    monsters of that type before and after this one on the floor.
 *  - Positions come from the floor's full row order (dead rows included), so when the current monster dies the
 *    strip still shows the next living one after it (no snapshot guessing).
 *  - Dungeon cards show the monster's HP left (❤ 62%) where waves show the auto-death timer, and your damage on
 *    neighbour cards (✓) read from their battle pages, which were already fetched for the loot preview.
 *  - Joining, the endpoint and every wave behaviour are unchanged.
 *
 * 0.3.0 (Handoff 4, user request 2026-11-28): guild dungeon battles. Previous / next jump between living
 *  encounters of the SAME monster type on the same floor (e.g. one Junk-Magus to the next), in floor order.
 *  - Floor from the battle page's own Back link (guild_dungeon_location.php?instance_id=…&location_id=…),
 *    instance checked against BATTLE_CFG; roster from that page's .mon rows (living, same name, battle link
 *    into the same instance). Neighbour battle pages must link back to the same floor.
 *  - Joining uses the game's own dungeon endpoint and identifiers (BATTLE_CFG.endpoints.JOIN,
 *    instance_id + dgmid + user_id), only on a tap, exactly like waves. No timer line (dungeon monsters
 *    have no auto-death timer). Wave behaviour unchanged.
 *
 * 0.2.6 (Handoff 4, phone test 2026-11-28):
 *  - Loot on the neighbour cards: a tap anywhere in the card's loot area ("Loot n/m" and the icon row,
 *    gaps included) shows the nearest item's details and never opens or joins that battle. On a phone
 *    the 22px icons were easy to miss, and a near-miss joined the encounter.
 *  - Touch screens: neighbour loot icons 26px, the loot row set apart with a dashed line.
 *
 * 0.2.5 (Handoff 4, desktop test 2026-11-28):
 *  - A panel dragged near the bottom of the window no longer grows off screen when the loot grid or a
 *    loot detail opens: it slides up to stay in view, and returns to the spot you chose when it shrinks.
 *  - Title: the wave page's "Recommended Level: … EXP soft cap …" text is dropped
 *    ("Wave 2", "Athena Domain · Wave 15" instead of "Wave 2 Recommended Level: 50 EXP sof…").
 *
 * 0.2.4 (Handoff 4, veyra/handoff-4-battle-navigator-mobile.md):
 *  - All four hosts.
 *  - Every active wave, not only the Dragon Realm Wilderness: the wave is read from the page's own
 *    "Back" link to active_wave.php (event=…&wave=… or gate=…&wave=…). Guild dungeons are still skipped.
 *  - No dragging on phones and touch screens (max-width 600px or a coarse pointer); a saved position is
 *    ignored there. Elsewhere the panel can no longer be dragged under the game's top bar (it got stuck
 *    there on a phone: the drag handle and Hide were under the bar).
 *  - Tap a loot icon to see its details (touch screens never show hover titles). Tapping an icon on a
 *    neighbour card shows the details and does NOT open that battle.
 *  - Unchanged: tap-to-join flow, ID-locked navigation, read-only neighbour fetches (2 at a time),
 *    timers, loot thresholds, the expired-encounter recovery logic.
 * The script name and namespace are unchanged so this installs over 0.2.3.
 */

(() => {
  'use strict';

  const VERSION = '0.6.0';
  const ROOT = 'vwn02-root';
  const KEY = 'vwn02-settings';             // Preserve v0.2/v0.2.1 settings.
  const TIMER_KEY = 'vwn02-timers';          // Preserve existing timer cache.
  const SNAP_KEY = 'vwn02-last-roster';      // Preserve existing respawn snapshot.
  const EXCLUDED = new Set(['veliss, the royal collector', 'velriss, the royal collector']);
  const OFFSETS = [-2, -1, 0, 1, 2];
  const VALID_ID = /^\d+$/;
  const AREA_PARAMS = ['event', 'gate', 'wave'];
  // Phones and touch screens: no dragging, no saved position (the panel stays where the layout puts it).
  const TOUCH = window.matchMedia('(max-width: 600px), (pointer: coarse)');
  if (document.getElementById(ROOT)) return;

  // 0.6.0: the 1000-stamina button (same trick as the Mobile Interface 0.4.27 / Active Wave Suite 0.12.0).
  function addBreaker(host) {
    const lender = host.querySelector(':scope > .attack-btn[data-skill-id="-4"]');
    if (!lender || host.querySelector('.attack-btn[data-skill-id="-5"]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'attack-btn';           // the game locks every .attack-btn for a second after a hit
    b.textContent = b.dataset.skillName = 'World Breaker Slash (1000 STAMINA)';
    b.dataset.skillId = '-5';
    b.dataset.stamCost = '1';
    b.disabled = lender.disabled;
    b.addEventListener('click', event => {
      event.stopImmediatePropagation();
      if (!lender.isConnected || lender.disabled) return;
      // The game reads both values at the start of its click handler, so they go straight back.
      const { skillId, skillName } = lender.dataset;
      try {
        lender.dataset.skillId = '-5';
        lender.dataset.skillName = b.dataset.skillName;
        lender.click();
      } finally {
        lender.dataset.skillId = skillId;
        lender.dataset.skillName = skillName;
      }
    });
    lender.insertAdjacentElement('afterend', b);
  }
  const attackBar = document.querySelector('.battle-actions-buttons');
  if (attackBar) {
    addBreaker(attackBar);
    // The Mobile Interface takes its own button away when the window gets wide.
    new MutationObserver(() => addBreaker(attackBar)).observe(attackBar, { childList: true });
  }

  // The wave this battle belongs to, from the page's own link back to the wave list.
  function areaOf(href, base) {
    let url;
    try { url = new URL(href, base); } catch { return null; }
    if (url.origin !== location.origin || url.pathname !== '/active_wave.php') return null;
    const wave = url.searchParams.get('wave') || '';
    if (!VALID_ID.test(wave)) return null;
    const params = {};
    for (const k of AREA_PARAMS) {
      const v = url.searchParams.get(k);
      if (v !== null) {
        if (!VALID_ID.test(v)) return null;
        params[k] = v;
      }
    }
    const key = AREA_PARAMS.filter(k => k in params).map(k => `${k}=${params[k]}`).join('&');
    return { url, wave, params, key };
  }
  function backArea(doc, base) {
    for (const a of doc.querySelectorAll('a[href*="active_wave.php"]')) {
      if (a.closest('#sideDrawer')) continue;
      const area = areaOf(a.getAttribute('href'), base);
      if (area) return area;
    }
    return null;
  }

  // 0.3.0: guild dungeon battles. The floor is read from the page's own "Back" link to
  // guild_dungeon_location.php?instance_id=…&location_id=…; the instance must match BATTLE_CFG.
  function dungeonOf(href, base) {
    let url;
    try { url = new URL(href, base); } catch { return null; }
    if (url.origin !== location.origin || url.pathname !== '/guild_dungeon_location.php') return null;
    const instance = url.searchParams.get('instance_id') || '';
    const loc = url.searchParams.get('location_id') || '';
    if (!VALID_ID.test(instance) || !VALID_ID.test(loc)) return null;
    return { url, instance, loc, key:`dg=${instance}&loc=${loc}`, params:{ instance_id:instance, location_id:loc } };
  }
  function dungeonBack(doc, base) {
    for (const a of doc.querySelectorAll('a[href*="guild_dungeon_location.php"]')) {
      if (a.closest('#sideDrawer')) continue;
      const d = dungeonOf(a.getAttribute('href'), base);
      if (d) return d;
    }
    return null;
  }
  // The monster's own name: the text of the battle card title without its emoji or DEAD chip.
  function titleName(doc) {
    const t = doc.querySelector('.battle-grid .card-title');
    if (!t) return '';
    let s = '';
    for (const n of t.childNodes) if (n.nodeType === 3) s += n.data;
    return s.replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\p{N}]+/u, '');
  }

  function getContext() {
    const cfg = window.BATTLE_CFG;
    const here = new URL(location.href).searchParams;
    if (cfg?.isDungeon === true) {
      const dgmid = String(cfg.dgmid ?? ''), instance = String(cfg.instanceId ?? '');
      if (!VALID_ID.test(dgmid) || !VALID_ID.test(instance) ||
          here.get('dgmid') !== dgmid || here.get('instance_id') !== instance) return null;
      const d = dungeonBack(document, location.href);
      if (!d || d.instance !== instance) return null;
      const name = titleName(document);
      if (!name) return null;
      return { dungeon:true, id:dgmid, instance, loc:d.loc, url:d.url, key:d.key, params:d.params,
        listPath:'/guild_dungeon_location.php', name, wave:'', event:'' };
    }
    const id = String(cfg?.id ?? '');
    if (cfg?.isDungeon !== false || !VALID_ID.test(id) || here.get('id') !== id) return null;
    const area = backArea(document, location.href);
    if (!area) return null;
    return { id, wave: area.wave, url: area.url, key: area.key, params: area.params,
      listPath:'/active_wave.php', event: area.params.event || '' };
  }
  // Battle page URL for an encounter, and the parameters its address must keep (redirect check).
  function battleUrl(id) {
    return ctx.dungeon ? new URL(`/battle.php?dgmid=${id}&instance_id=${ctx.instance}`, location.origin)
      : new URL(`/battle.php?id=${id}`, location.origin);
  }
  function battleParams(id) {
    return ctx.dungeon ? { dgmid:String(id), instance_id:ctx.instance } : { id:String(id) };
  }

  const ctx = getContext();
  if (!ctx) return; // Only wave battles and guild dungeon battles with a verified way back.
  const currentName = (document.querySelector('.battle-grid .card-title')?.textContent || '')
    .toLowerCase().replace(/\s+/g, ' ');
  if ([...EXCLUDED].some(name => currentName.includes(name))) return;
  const joinEndpoint = (() => {
    const fallback = ctx.dungeon ? 'dungeon_join_battle.php' : 'user_join_battle.php';
    const ep = String(window.BATTLE_CFG?.endpoints?.JOIN || fallback);
    return /^[\w./-]+\.php$/.test(ep) ? `/${ep.replace(/^\/+/, '')}` : `/${fallback}`;
  })();

  const storageRead = (key, fallback, session = false) => {
    try { return JSON.parse((session ? sessionStorage : localStorage).getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const storageWrite = (key, value, session = false) => {
    try { (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value)); }
    catch { /* Storage can be restricted by the browser. */ }
  };
  const settings = storageRead(KEY, { collapsed:false, position:null, lootExpanded:false });
  // Dungeon encounter IDs (dgmid) live in their own timer cache, apart from wave IDs.
  const timerKey = ctx.dungeon ? `${TIMER_KEY}:dg` : TIMER_KEY;
  const timers = storageRead(timerKey, {}, true);
  // Dragon Realm keeps its 0.2.3 cache keys (wave numbers are only unique within an event or gate).
  const areaKey = ctx.dungeon ? `${ctx.key}:${ctx.name.toLowerCase()}` :
    ctx.event === '13' && Object.keys(ctx.params).length === 2 ? ctx.wave : ctx.key;
  const snapshotKey = `${SNAP_KEY}:${areaKey}`;
  let previousSnapshot = storageRead(snapshotKey, null, true);

  // Per-encounter loot data; never assume two instances have identical item
  // lists or requirements, even when their monster names match.
  const lootKey = ctx.dungeon ? `vwn030-loot:${ctx.key}` :
    ctx.event === '13' && areaKey === ctx.wave ? `vwn022-loot:13:${ctx.wave}` : `vwn024-loot:${ctx.key}`;
  const lootCache = storageRead(lootKey, {}, true);
  const dataPending = new Set();
  const retryAfter = new Map();
  let roster = [];
  let loaded = false;
  let busy = false;
  let refreshedAt = null;
  let message = 'Loading wave encounters…';
  let problem = false;
  let areaLabel = ctx.dungeon ? ctx.name : ctx.event === '13' ? 'Dragon Realm Wilderness' : 'Wave';
  // 0.4.0 (dungeons): every row's floor position (dead rows too), the active type filter, a one-off jump type.
  let floorPos = new Map();
  let dgLabel = '';
  let peek = '';
  const dmgKey = `vwn040-dmg:${ctx.key}`;
  const dmgCache = storageRead(dmgKey, {}, true);

  const css = document.createElement('style');
  css.textContent = `
    #${ROOT}, #${ROOT} * {box-sizing:border-box}
    #${ROOT} {position:fixed;left:50%;bottom:12px;transform:translateX(-50%);
      width:min(850px,calc(100vw - 150px));z-index:9700;color:#e9f0e4;
      background:rgba(11,17,22,.98);border:1px solid #63775a;border-radius:14px;
      box-shadow:0 15px 45px #000b;font:12px/1.3 Arial,sans-serif;overflow:hidden}
    #${ROOT} .vwn-head {padding:8px 11px;display:flex;align-items:center;
      justify-content:space-between;gap:9px;background:#1d2b27;border-bottom:1px solid #40544b;
      cursor:grab;touch-action:none;user-select:none}
    #${ROOT}.is-touch .vwn-head {cursor:default;touch-action:auto}
    #${ROOT} .vwn-head:active {cursor:grabbing}
    #${ROOT}.is-touch .vwn-head:active {cursor:default}
    #${ROOT} .vwn-title {font-weight:bold;font-size:12px}
    #${ROOT} .vwn-sub {font-size:10px;color:#eacb83;margin-top:2px}
    #${ROOT} .vwn-actions {display:flex;gap:5px;flex-shrink:0}
    #${ROOT} .vwn-btn {background:#334a3e!important;color:#f2f5ec!important;
      border:1px solid #617964!important;border-radius:7px!important;padding:5px 8px!important;
      margin:0!important;font:11px Arial,sans-serif!important;box-shadow:none!important;cursor:pointer!important}
    #${ROOT} .vwn-btn:disabled {opacity:.55!important;cursor:wait!important}
    #${ROOT} .vwn-content {padding:8px 10px 10px;position:relative}
    #${ROOT} .vwn-info {font-size:11px;color:#bccabe;margin-bottom:7px}
    #${ROOT} .vwn-info.is-error {color:#ffad9e}
    #${ROOT} .vwn-hand {display:grid;grid-template-columns:1fr 1fr 1.34fr 1fr 1fr;
      align-items:start;gap:7px}
    #${ROOT} .vwn-card {display:block;width:100%;min-width:0;margin:0!important;
      border:1px solid #41554b!important;border-radius:9px!important;padding:5px!important;
      color:#e9f0e4!important;background:#15201e!important;box-shadow:none!important;
      text-align:center;opacity:.9;font:inherit!important;white-space:normal!important;
      transition:background .15s,border-color .15s}
    #${ROOT} button.vwn-card {cursor:pointer!important}
    #${ROOT} button.vwn-card:not(:disabled):hover {border-color:#cbb779!important;background:#28352d!important}
    #${ROOT} button.vwn-card:disabled {cursor:default!important}
    #${ROOT} .vwn-card.is-current {opacity:1;border:2px solid #f1c46b!important;
      background:#243127!important;box-shadow:0 0 12px #f1c46b30!important}
    #${ROOT} .vwn-position {color:#d9bf84;font-size:10px;text-transform:uppercase;font-weight:bold;margin-bottom:4px}
    #${ROOT} .vwn-art {display:block;width:100%;height:64px;object-fit:cover;border-radius:6px;background:#23312e}
    #${ROOT} .vwn-name {font-weight:bold;font-size:11px;min-height:28px;line-height:14px;margin-top:4px;overflow:hidden}
    #${ROOT} .vwn-state {font-size:10px;min-height:13px;margin:3px 0;color:#d6d8d1}
    #${ROOT} .vwn-state.is-damaged {color:#7fe3a1}
    #${ROOT} .vwn-state.is-joined {color:#ffd58d}
    #${ROOT} .vwn-timer {font-size:11px;font-weight:bold;font-variant-numeric:tabular-nums;margin:3px 0}
    #${ROOT} .vwn-timer.is-good {color:#86e5a0}
    #${ROOT} .vwn-timer.is-warn {color:#f6c65a}
    #${ROOT} .vwn-timer.is-urgent {color:#ff7770}
    #${ROOT} .vwn-timer.is-expired {color:#a1a7ad}
    #${ROOT} .vwn-timer.is-unknown {color:#9aa8b4}
    #${ROOT} .vwn-id {color:#8fa399;font-size:10px}
    #${ROOT} .vwn-foot {color:#9cafa4;font-size:10px;margin-top:6px;text-align:center}
    #${ROOT}.is-collapsed .vwn-content {display:none}
    /* Actual Veyra item images; no generic replacement symbols. */
    #${ROOT} .vwn-loot-summary {margin-top:5px;color:#b7c9ba;font-size:10px;
      white-space:nowrap;font-variant-numeric:tabular-nums}
    #${ROOT} .vwn-loot-mini {display:flex;align-items:center;justify-content:center;
      gap:3px;margin-top:4px;min-height:22px;flex-wrap:wrap}
    #${ROOT} .vwn-loot-grid {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
      gap:4px;margin-top:6px}
    #${ROOT} .vwn-loot-icon {position:relative;display:inline-flex;align-items:center;
      justify-content:center;width:22px;height:22px;flex:0 0 22px;overflow:hidden;
      border:1px solid #45554e;border-radius:5px;background:#101715;cursor:pointer}
    #${ROOT} .vwn-loot-grid .vwn-loot-icon {width:31px;height:31px;max-width:100%;
      justify-self:center;flex-basis:auto}
    #${ROOT} .vwn-loot-icon img {display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
    #${ROOT} .vwn-loot-icon.is-met {border-color:#5ebe83;box-shadow:0 0 0 1px #39714b55}
    #${ROOT} .vwn-loot-icon.is-below img {filter:grayscale(1) saturate(0) brightness(.73)}
    #${ROOT} .vwn-loot-icon.is-unknown img {filter:grayscale(.7);opacity:.7}
    #${ROOT} .vwn-loot-icon.is-unknown {border-style:dashed}
    #${ROOT} .vwn-loot-icon.is-tip {outline:2px solid #f1c46b;outline-offset:1px}
    /* 0.2.6, touch screens: bigger loot icons on the neighbour cards, and the loot area set apart from the
       rest of the card (a tap anywhere in it shows loot details instead of opening the battle). */
    #${ROOT}.is-touch .vwn-loot-mini {gap:4px;min-height:30px;margin:5px -2px 0;padding:2px 0;
      border-top:1px dashed #45554e}
    #${ROOT}.is-touch .vwn-loot-mini .vwn-loot-icon {width:26px;height:26px;flex-basis:26px}
    #${ROOT} .vwn-loot-missing {color:#a3ada7;font-size:13px}
    #${ROOT} .vwn-loot-toggle {display:block;width:100%;margin:5px 0 0!important;
      border:1px solid #5b7961!important;border-radius:6px!important;
      background:#334b3a!important;color:#e6f6e4!important;
      font:10px Arial,sans-serif!important;padding:4px 3px!important;cursor:pointer!important}
    #${ROOT} .vwn-loot-caption {margin-top:5px;color:#a5bba9;font-size:9px}
    /* 0.2.4: loot details shown on tap (hover titles don't exist on touch screens). */
    #${ROOT} .vwn-tip {margin-top:7px;padding:7px 9px;border:1px solid #5b7961;border-radius:8px;
      background:#1b2925;color:#e9f0e4;font-size:11px;line-height:1.4;white-space:pre-line}
    #${ROOT} .vwn-tip[hidden] {display:none}
    #${ROOT} .vwn-tip b {color:#f1d28a}
    /* 0.4.0: guild dungeon type chips (one sideways-scrolling row). */
    #${ROOT} .vwn-types {display:flex;gap:5px;overflow-x:auto;margin:0 0 7px;padding:1px 1px 2px;
      scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
    #${ROOT} .vwn-types::-webkit-scrollbar {display:none}
    #${ROOT} .vwn-types[hidden] {display:none}
    #${ROOT} .vwn-type {flex:0 0 auto;margin:0!important;padding:5px 10px!important;min-height:30px;
      border:1px solid #4d6155!important;border-radius:16px!important;background:#18231f!important;
      color:#dfe8dc!important;font:bold 11px/1.2 Arial,sans-serif!important;white-space:nowrap!important;
      box-shadow:none!important;cursor:pointer!important;touch-action:manipulation}
    #${ROOT} .vwn-type b {font-weight:normal;opacity:.7;margin-left:4px}
    #${ROOT} .vwn-type.is-on {background:#f1c46b!important;border-color:#f1c46b!important;color:#1b1608!important}
    #${ROOT} .vwn-type.is-peek {background:#3d5f86!important;border-color:#8fc1ff!important;color:#fff!important}
    #${ROOT} .vwn-type.is-own:not(.is-on):not(.is-peek)::before {content:"●";color:#f1c46b;margin-right:4px;font-size:8px;vertical-align:1px}
    #${ROOT} .vwn-type:disabled {opacity:.55!important;cursor:wait!important}
    @media(max-width:760px) {#${ROOT} {width:calc(100vw - 12px);bottom:48px}
      #${ROOT} .vwn-card[data-offset="-2"],#${ROOT} .vwn-card[data-offset="2"] {display:none}
      #${ROOT} .vwn-hand {grid-template-columns:1fr 1.28fr 1fr}
      #${ROOT} .vwn-art {height:54px}}
  `;
  document.head.appendChild(css);

  const panel = document.createElement('section');
  panel.id = ROOT;
  panel.setAttribute('aria-label', 'Battle panel: other monsters in this area');
  panel.innerHTML = `<div class="vwn-head" id="vwn-drag">
    <div><div class="vwn-title" id="vwn-title"></div>
      <div class="vwn-sub" id="vwn-sub"></div></div>
    <div class="vwn-actions">
      <button type="button" class="vwn-btn" id="vwn-refresh">Refresh</button>
      <button type="button" class="vwn-btn" id="vwn-reset">Reset</button>
      <button type="button" class="vwn-btn" id="vwn-toggle">Hide</button>
    </div>
  </div><div class="vwn-content">
    <div class="vwn-info" id="vwn-info" role="status">Loading…</div>
    <div class="vwn-types" id="vwn-types" role="toolbar" aria-label="${ctx.dungeon ? 'Monster types on this floor' : 'Monster types in this wave'}" hidden></div>
    <div class="vwn-hand" id="vwn-hand"></div>
    <div class="vwn-tip" id="vwn-tip" role="status" hidden></div>
    <div class="vwn-foot">Original server order · auto-join on selection · no automatic attacks</div>
  </div>`;
  document.body.appendChild(panel);
  const $ = selector => panel.querySelector(selector);
  const info = $('#vwn-info');
  const hand = $('#vwn-hand');
  const tip = $('#vwn-tip');
  const typesBar = $('#vwn-types');
  const refreshButton = $('#vwn-refresh');
  const toggleButton = $('#vwn-toggle');

  function setTitle() {
    $('#vwn-title').textContent = ctx.dungeon ? `Guild dungeon · ${dgLabel || areaLabel}` :
      /\bwave\b/i.test(areaLabel) && areaLabel !== 'Wave' ? areaLabel : `${areaLabel} · Wave ${ctx.wave}`;
    $('#vwn-sub').textContent = TOUCH.matches ? `v${VERSION}` : `v${VERSION} · Drag here to move`;
    panel.classList.toggle('is-touch', TOUCH.matches);
  }
  setTitle();

  function setCollapsed(value) {
    settings.collapsed = !!value;
    panel.classList.toggle('is-collapsed', settings.collapsed);
    toggleButton.textContent = settings.collapsed ? 'Show' : 'Hide';
    storageWrite(KEY, settings);
    keepVisible();
  }
  toggleButton.addEventListener('click', () => setCollapsed(!settings.collapsed));

  function clearInlinePosition() {
    for (const p of ['left', 'top', 'bottom', 'transform']) panel.style.removeProperty(p);
  }
  // The lowest point of the game's fixed top bar: the panel's header must never slide under it.
  function topLimit() {
    const bar = document.querySelector('.game-topbar');
    const r = bar ? bar.getBoundingClientRect() : null;
    return r && r.height ? Math.max(0, Math.ceil(r.bottom)) : 0;
  }
  // save=true only while dragging: the chosen spot is stored. Otherwise (window resize, the panel growing
  // when loot opens) the panel is only shown clamped, so it returns to the chosen spot when it shrinks.
  function keepVisible(save) {
    if (TOUCH.matches || !settings.position) { clearInlinePosition(); return; }
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const minTop = topLimit();
    const left = Math.max(0, Math.min(settings.position.left, innerWidth - width));
    const top = Math.max(minTop, Math.min(settings.position.top, innerHeight - height));
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    panel.style.bottom = 'auto';
    panel.style.transform = 'none';
    if (save === true) {
      settings.position = { left, top };
      storageWrite(KEY, settings);
    }
  }
  if (window.ResizeObserver) new ResizeObserver(() => keepVisible()).observe(panel);
  setCollapsed(settings.collapsed);
  $('#vwn-reset').addEventListener('click', () => {
    settings.position = null;
    clearInlinePosition();
    storageWrite(KEY, settings);
  });
  window.addEventListener('resize', keepVisible);
  const onTouchChange = () => { setTitle(); keepVisible(); };
  if (TOUCH.addEventListener) TOUCH.addEventListener('change', onTouchChange);
  else if (TOUCH.addListener) TOUCH.addListener(onTouchChange);

  let drag = null;
  $('#vwn-drag').addEventListener('pointerdown', event => {
    if (TOUCH.matches || event.button !== 0 || event.target.closest('button')) return;
    const rect = panel.getBoundingClientRect();
    drag = { pointerId:event.pointerId, dx:event.clientX - rect.left, dy:event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  });
  $('#vwn-drag').addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    settings.position = { left:event.clientX - drag.dx, top:event.clientY - drag.dy };
    keepVisible(true);
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag = null;
  }
  $('#vwn-drag').addEventListener('pointerup', endDrag);
  $('#vwn-drag').addEventListener('pointercancel', endDrag);

  function numberOrNull(value) {
    if (value == null || !/^\d+$/.test(String(value).replace(/,/g, '').trim())) return null;
    const n = Number(String(value).replace(/,/g, '').trim());
    return Number.isSafeInteger(n) ? n : null;
  }
  function currentDamage() {
    return numberOrNull(document.getElementById('yourDamageValue')?.textContent);
  }
  function ensureSameBattleContext() {
    const now = getContext();
    return now && now.id === ctx.id && now.key === ctx.key;
  }
  // A guild dungeon floor (0.4.0: every type). Each .mon row gets its position (dead rows included, so a dead
  // current monster still has a place); 0.5.1: positions are by dgmid, because the floor page lists joined
  // monsters first and its row order changes after every join; living rows (no .dead class / "dead" pill) are
  // the roster. Name = the row's own text beside its status pills (as the Guild Dungeon Suite reads it);
  // joined = a "joined" pill; HP from the row's "cur / max HP" line. Each row's battle link must point into
  // this same instance.
  function rowName(row) {
    for (const pill of row.querySelectorAll('.pill')) {
      for (const el of [pill.parentElement, pill.parentElement?.parentElement]) {
        if (!el) continue;
        const text = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim())
          .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (text && !/^(joined|not joined|dead|looted|not looted)$/i.test(text)) return text;
      }
    }
    return '';
  }
  function rowHp(row) {
    const m = (row.textContent || '').match(/([\d,]+)\s*\/\s*([\d,]+)\s*HP\b/i);
    if (!m) return null;
    const cur = numberOrNull(m[1]), max = numberOrNull(m[2]);
    return cur !== null && max ? { cur, max } : null;
  }
  function parseDungeonRoster(doc) {
    const rows = [...doc.querySelectorAll('.mon')];
    if (!rows.length) throw Error('Monster list not found on the dungeon floor.');
    const positions = new Map();
    const result = [];
    rows.forEach((row, pos) => {
      const link = row.querySelector('a[href*="battle.php"]');
      if (!link) return;
      let url;
      try { url = new URL(link.getAttribute('href'), ctx.url); } catch { return; }
      const id = url.searchParams.get('dgmid') || '';
      if (url.origin !== location.origin || url.pathname !== '/battle.php' || !VALID_ID.test(id) ||
          url.searchParams.get('instance_id') !== ctx.instance || positions.has(id)) return;
      positions.set(id, pos);
      const pills = [...row.querySelectorAll('.pill')].map(p => p.textContent.replace(/\s+/g, ' ').trim().toLowerCase());
      if (row.classList.contains('dead') || pills.includes('dead')) return;
      const name = rowName(row);
      if (!name) return;
      let image = '';
      const src = row.querySelector(':scope > img')?.getAttribute('src');
      if (src) {
        try {
          const imgUrl = new URL(src, ctx.url);
          if (imgUrl.origin === location.origin && imgUrl.pathname.startsWith('/images/')) image = imgUrl.href;
        } catch { /* Unusable image URL. */ }
      }
      result.push({ id, name, image, joined:pills.includes('joined'), damage:null, hp:rowHp(row), pos });
    });
    // 0.5.1: rank every row (dead included) by dgmid; digits only, so longer = larger, then text order.
    const byId = (a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0);
    const rank = new Map([...positions.keys()].sort(byId).map((id, i) => [id, i]));
    for (const m of result) m.pos = rank.get(m.id);
    result.sort((a, b) => a.pos - b.pos);
    floorPos = rank;
    return result;
  }

  function parseRoster(html) {
    // DOMParser does not run the page's "Continue Battle First" sorting scripts.
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (ctx.dungeon) return parseDungeonRoster(doc);
    const container = doc.querySelector('.monster-container');
    if (!container) throw Error('Encounter list not found.');
    const label = (doc.querySelector('.wave-title')?.textContent || '').replace(/\s+/g, ' ')
      .replace(/\s*Recommended Level\b.*$/i, '').trim();
    if (ctx.event !== '13' && label) areaLabel = label.length > 40 ? `${label.slice(0, 39)}…` : label;
    const unique = new Set();
    const result = [];
    for (const card of container.querySelectorAll(':scope > .monster-card')) {
      const id = card.dataset.monsterId || '';
      const normalized = (card.dataset.name || '').trim().toLowerCase();
      if (!VALID_ID.test(id) || unique.has(id) || !normalized ||
          EXCLUDED.has(normalized) || card.dataset.dead !== '0') continue;
      const link = card.querySelector('a[href*="battle.php?id="]');
      if (!link) continue;
      const url = new URL(link.getAttribute('href'), ctx.url);
      if (url.origin !== location.origin || url.pathname !== '/battle.php' ||
          url.searchParams.get('id') !== id) continue;
      let image = '';
      const src = card.querySelector('img.monster-img')?.getAttribute('src');
      if (src) {
        try {
          const imgUrl = new URL(src, ctx.url);
          if (imgUrl.origin === location.origin && imgUrl.pathname.startsWith('/images/')) image = imgUrl.href;
        } catch { /* Unusable image URL. */ }
      }
      unique.add(id);
      result.push({ id, name:card.querySelector('h3')?.textContent.trim() || normalized,
        image, joined:card.dataset.joined === '1', damage:numberOrNull(card.dataset.userdmg) });
    }
    if (!result.length) throw Error('No living regular encounters found.');
    return result;
  }
  async function getHtml(url, expectedPath, params) {
    const response = await fetch(url, { method:'GET', credentials:'same-origin', cache:'no-store',
      headers:{ Accept:'text/html' } });
    const final = new URL(response.url || url, location.href);   // 0.5.2: empty url from a cached replay
    if (!response.ok || final.origin !== location.origin || final.pathname !== expectedPath ||
        Object.entries(params).some(([key,value]) => final.searchParams.get(key) !== value)) {
      throw Error('Request failed or redirected to another page.');
    }
    return response.text();
  }
  async function refreshRoster(quiet = false) {
    if (busy && !quiet) return false;
    if (!ensureSameBattleContext()) throw Error('Battle area changed.');
    const fresh = parseRoster(await getHtml(ctx.url.href, ctx.listPath, ctx.params));
    setTitle();
    roster = fresh;
    loaded = true;
    refreshedAt = new Date();
    const myIndex = roster.findIndex(m => m.id === ctx.id);
    if (myIndex >= 0) {
      previousSnapshot = { currentId:ctx.id, items:roster, wave:areaKey };
      storageWrite(snapshotKey, previousSnapshot, true);
    }
    return true;
  }

  function extractDeadline(doc) {
    for (const script of doc.scripts) {
      const match = (script.textContent || '').match(/startNoDamageCountdown\s*\(\s*['"]nodmgCountdown['"]\s*,\s*(\d{12,14})\s*\)/);
      if (match) return Number(match[1]);
    }
    return null;
  }
  function deadlineOf(id) {
    const n = Number(timers[id]);
    return Number.isFinite(n) && n > 1000000000000 ? n : null;
  }

  // Read actual loot artwork and requirements from the battle-page DOM.
  // We intentionally ignore the game's Locked/Unlocked CSS class, since living
  // encounters remain locked even when a damage threshold has been reached.
  function extractLoot(doc) {
    const items = [];
    for (const card of doc.querySelectorAll('.loot-card')) {
      const name = card.querySelector('.loot-name')?.textContent.trim() ||
        card.querySelector('img')?.getAttribute('alt')?.trim() || 'Unknown item';
      const chipText = [...card.querySelectorAll('.loot-stats .chip')]
        .map(el => el.textContent || '').join(' ');
      const match = (chipText + ' ' + (card.textContent || '')).match(/DMG\s*req\s*:\s*([\d,]+)/i);
      const required = match ? numberOrNull(match[1]) : null;
      const drop = (chipText.match(/Drop\s*:\s*([\d.]+%)/i) || [])[1] || '';
      const rawSrc = card.querySelector('.loot-img-wrap img, img')?.getAttribute('src') ||
        card.querySelector('.loot-img-wrap img, img')?.getAttribute('data-src');
      let image = '';
      if (rawSrc) {
        try {
          const url = new URL(rawSrc, location.origin);
          if (url.protocol === 'https:' || url.protocol === 'http:') image = url.href;
        } catch { /* Unusable image URL. */ }
      }
      items.push({ name, required, image, drop });
    }
    return items;
  }
  function lootFor(id) {
    const entry = lootCache[id];
    return entry && Array.isArray(entry.items) && entry.items.length ? entry.items : null;
  }
  function storeLoot(id, items) {
    if (!VALID_ID.test(String(id)) || !Array.isArray(items) || !items.length) return false;
    lootCache[id] = { items, storedAt:Date.now() };
    const ids = Object.keys(lootCache);
    if (ids.length > 160) {
      ids.sort((a,b) => (lootCache[a]?.storedAt || 0) - (lootCache[b]?.storedAt || 0));
      for (const oldId of ids.slice(0, ids.length - 160)) delete lootCache[oldId];
    }
    storageWrite(lootKey, lootCache, true);
    return true;
  }

  const ownDeadline = extractDeadline(document);
  if (ownDeadline) timers[ctx.id] = ownDeadline;
  // The current page is already loaded: read its loot table without an HTTP request.
  storeLoot(ctx.id, extractLoot(document));

  function updateTimers() {
    for (const el of hand.querySelectorAll('.vwn-timer[data-id]')) {
      if (ctx.dungeon) { showHp(el); continue; }
      const deadline = deadlineOf(el.dataset.id);
      el.className = 'vwn-timer';
      if (deadline === null) {
        el.classList.add('is-unknown');
        // Dungeon monsters have no auto-death timer: show nothing rather than "Unavailable".
        el.textContent = dataPending.has(el.dataset.id) ? '⏳ Loading…' : ctx.dungeon ? '' : '⏳ Unavailable';
        el.title = 'Auto-death deadline unavailable';
        continue;
      }
      const seconds = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      const hh = String(Math.floor(seconds / 3600)).padStart(2,'0');
      const mm = String(Math.floor(seconds % 3600 / 60)).padStart(2,'0');
      const ss = String(seconds % 60).padStart(2,'0');
      el.textContent = seconds ? `⏳ ${hh}:${mm}:${ss}` : '⏳ 00:00:00';
      el.classList.add(seconds === 0 ? 'is-expired' :
        seconds <= 120 ? 'is-urgent' : seconds <= 300 ? 'is-warn' : 'is-good');
      el.title = `Auto-death deadline: ${new Date(deadline).toLocaleTimeString()} (timer zero does not confirm death)`;
    }
  }

  // 0.4.0: dungeon monsters have no auto-death timer; the timer line shows the HP left instead.
  function showHp(el) {
    const hp = roster.find(m => m.id === el.dataset.id)?.hp;
    el.className = 'vwn-timer';
    if (!hp) { el.classList.add('is-unknown'); el.textContent = ''; el.title = ''; return; }
    const pct = hp.cur / hp.max * 100;
    el.textContent = `\u2764\uFE0E ${pct > 0 && pct < 1 ? '<1' : Math.round(pct)}%`;
    el.classList.add(pct <= 15 ? 'is-urgent' : pct <= 50 ? 'is-warn' : 'is-good');
    el.title = `${hp.cur.toLocaleString()} / ${hp.max.toLocaleString()} HP (at the last floor refresh)`;
  }

  // A single READ-ONLY battle-page retrieval provides BOTH the deadline and
  // the loot data, with at most two simultaneous neighbor requests.
  async function fetchEncounterData(monster) {
    let gotLoot = false;
    try {
      const html = await getHtml(battleUrl(monster.id), '/battle.php', battleParams(monster.id));
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const back = ctx.dungeon ? dungeonBack(doc, location.origin) : backArea(doc, location.origin);
      if (!back || back.key !== ctx.key) {
        throw Error(ctx.dungeon ? 'Battle page did not belong to this dungeon floor.' : 'Battle page did not belong to this wave.');
      }
      const deadline = extractDeadline(doc);
      if (deadline) {
        timers[monster.id] = deadline;
        const entries = Object.entries(timers);
        if (entries.length > 90) {
          for (const [id] of entries.slice(0, entries.length - 90)) delete timers[id];
        }
        storageWrite(timerKey, timers, true);
      }
      const items = extractLoot(doc);
      gotLoot = storeLoot(monster.id, items);
      // 0.4.0: dungeon rows carry no damage; the neighbour's own battle page does (its DMG chip).
      const dmg = numberOrNull(doc.getElementById('yourDamageValue')?.textContent);
      if (ctx.dungeon && dmg !== null) {
        dmgCache[monster.id] = dmg;
        storageWrite(dmgKey, dmgCache, true);
      }
      // Throttle retries when data isn't present (e.g., expired pages). Dungeon monsters never have a deadline.
      if ((!deadline && !ctx.dungeon) || (ctx.dungeon && dmg === null) || !gotLoot) retryAfter.set(monster.id, Date.now() + 90000);
    } catch (err) {
      retryAfter.set(monster.id, Date.now() + 90000);
      console.warn('[Veyra Battle Panel] Preview data unavailable for', monster.id, err);
    } finally {
      dataPending.delete(monster.id);
      updateTimers();
      if ((gotLoot || ctx.dungeon) && loaded && !busy) render();
    }
  }
  function loadVisibleData(visible) {
    const needed = [...new Map(visible.filter(Boolean).map(m => [m.id,m])).values()]
      .filter(m => (ctx.dungeon ? !lootFor(m.id) || (m.joined && dmgCache[m.id] == null) :
          deadlineOf(m.id) === null || !lootFor(m.id)) &&
        !dataPending.has(m.id) && Date.now() >= (retryAfter.get(m.id) || 0));
    // Reserve all jobs immediately to avoid duplicate requests during rerenders.
    needed.forEach(m => dataPending.add(m.id));
    let cursor = 0;
    async function worker() {
      while (cursor < needed.length) await fetchEncounterData(needed[cursor++]);
    }
    void Promise.all([worker(),worker()]);
  }

  function indexInCurrentRoster() { return roster.findIndex(m => m.id === ctx.id); }
  function groupName(monster) {
    return String(monster?.name || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function wrapped(index, length) { return ((index % length) + length) % length; }

  // v0.2.1 recovery logic — intentionally unchanged.
  // The "boundary" is the insertion point of the expired encounter.
  function findNavigationAnchor(oldRoster) {
    if (!roster.length || !Array.isArray(oldRoster) || !oldRoster.length) return null;
    const liveIndex = indexInCurrentRoster();
    if (liveIndex >= 0) return { kind:'live', index:liveIndex };

    const oldIndex = oldRoster.findIndex(m => m.id === ctx.id);
    if (oldIndex < 0) return null;
    const group = groupName(oldRoster[oldIndex]);
    if (!group) return null;
    const freshPositions = new Map(roster.map((monster, i) => [monster.id,i]));

    for (let i = oldIndex + 1; i < oldRoster.length; i++) {
      if (groupName(oldRoster[i]) !== group) break;
      if (freshPositions.has(oldRoster[i].id)) {
        return { kind:'gap', boundary:freshPositions.get(oldRoster[i].id), reason:'surviving-next' };
      }
    }
    for (let i = oldIndex - 1; i >= 0; i--) {
      if (groupName(oldRoster[i]) !== group) break;
      if (freshPositions.has(oldRoster[i].id)) {
        return { kind:'gap', boundary:wrapped(freshPositions.get(oldRoster[i].id) + 1,roster.length), reason:'surviving-previous' };
      }
    }
    const respawnedStart = roster.findIndex(m => groupName(m) === group);
    if (respawnedStart >= 0) {
      return { kind:'gap', boundary:respawnedStart, reason:'respawned-group' };
    }
    const oldGroups = [...new Set(oldRoster.map(groupName).filter(Boolean))];
    const oldGroupIndex = oldGroups.indexOf(group);
    if (oldGroupIndex < 0) return null;
    for (let step = 1; step < oldGroups.length; step++) {
      const nextGroup = oldGroups[wrapped(oldGroupIndex + step,oldGroups.length)];
      const position = roster.findIndex(m => groupName(m) === nextGroup);
      if (position >= 0) return { kind:'gap', boundary:position, reason:'missing-group' };
    }
    return null;
  }
  function resolveTarget(offset, oldRoster = roster) {
    if (!Number.isInteger(offset) || !offset || !roster.length) return null;
    const anchor = findNavigationAnchor(oldRoster);
    if (!anchor) return null;
    const index = anchor.kind === 'live'
      ? wrapped(anchor.index + offset, roster.length)
      : wrapped(anchor.boundary + (offset > 0 ? offset - 1 : offset), roster.length);
    const target = roster[index];
    return target && target.id !== ctx.id ? target : null;
  }
  // 0.4.1: the hand goes round the list, so a short list repeats monsters. Keep each one once, in the order
  // NEXT, PREVIOUS, NEXT +2, PREV −2 (the current monster is never a neighbour).
  const HAND_PRIORITY = [1, -1, 2, -2];
  function uniqueHand(pickAt) {
    const seen = new Set([ctx.id]);
    const out = new Map([[0, null]]);
    for (const offset of HAND_PRIORITY) {
      const m = pickAt(offset);
      if (!m || seen.has(m.id)) { out.set(offset, null); continue; }
      seen.add(m.id);
      out.set(offset, m);
    }
    return out;
  }
  function setInfo(text, isError = false) {
    message = text; problem = isError;
    info.classList.toggle('is-error',problem);
    info.textContent = message;
  }
  function setBusy(value) {
    busy = value;
    panel.classList.toggle('is-busy', value);
    refreshButton.disabled = value;
    for (const button of panel.querySelectorAll('button.vwn-card, button.vwn-type')) button.disabled = value;
  }

  // The qualification display is deliberately separate from Veyra's
  // Locked/Unlocked label. It shows DAMAGE progress, not a drop guarantee.
  function damageFor(monster) {
    if (monster.id === ctx.id && currentDamage() !== null) return currentDamage();
    if (monster.damage !== null && monster.damage !== undefined) return monster.damage;
    if (ctx.dungeon && dmgCache[monster.id] != null) return dmgCache[monster.id];
    return monster.joined ? null : 0;
  }
  function lootSummary(monster, items) {
    const damage = damageFor(monster);
    let qualified = 0, unknown = 0;
    for (const item of items) {
      if (item.required === null || damage === null) unknown++;
      else if (damage >= item.required) qualified++;
    }
    return { qualified, total:items.length, unknown, damage };
  }
  function makeLootIcon(item, damage, monster) {
    const qualified = item.required !== null && damage !== null && damage >= item.required;
    const unknown = item.required === null || damage === null;
    const node = document.createElement('span');
    node.className = `vwn-loot-icon ${unknown ? 'is-unknown' : qualified ? 'is-met' : 'is-below'}`;
    node.setAttribute('role', 'button');
    node.tabIndex = 0;
    const progress = item.required === null ? 'Damage requirement unknown' :
      damage === null ? `Requirement: ${item.required.toLocaleString()} DMG; personal damage unknown` :
      `${damage.toLocaleString()} / ${item.required.toLocaleString()} DMG`;
    const verdict = unknown ? 'Qualification unknown' : qualified ? 'Damage threshold met' : 'Below damage threshold';
    node.title = `${item.name}\n${progress}\n${verdict}\nItem drop is not guaranteed`;
    node.setAttribute('aria-label', `${item.name}: ${verdict}`);
    node.dataset.key = `${monster.id}|${item.name}`;
    node.dataset.name = item.name;
    node.dataset.line = `${progress}${item.drop ? ` · Drop ${item.drop}` : ''}`;
    node.dataset.verdict = `${unknown ? '❔' : qualified ? '✅' : '⬜'} ${verdict} · drop not guaranteed`;
    node.dataset.who = monster.id === ctx.id ? '' : monster.name;
    if (item.image) {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.name;
      img.loading = 'lazy';
      node.appendChild(img);
    } else {
      const missing = document.createElement('span');
      missing.className = 'vwn-loot-missing';
      missing.textContent = '?';
      node.appendChild(missing);
    }
    return node;
  }
  function appendLootPreview(card, monster, offset) {
    const items = lootFor(monster.id);
    const summary = document.createElement('div');
    summary.className = 'vwn-loot-summary';
    if (!items) {
      summary.textContent = dataPending.has(monster.id) ? 'Loot: loading…' : 'Loot: —';
      card.appendChild(summary);
      return;
    }
    const {qualified,total,unknown,damage} = lootSummary(monster,items);
    summary.textContent = `Loot ${qualified}/${total}${unknown ? ' ?' : ''}`;
    summary.title = `${qualified}/${total} item damage thresholds met` +
      (unknown ? `; ${unknown} could not be evaluated` : '') + '; drops are not guaranteed';
    card.appendChild(summary);

    if (offset === 0) {
      // A DIV is used for CURRENT so its toggle is not nested inside a button.
      const toggle = document.createElement('button');
      toggle.type = 'button'; toggle.className = 'vwn-loot-toggle';
      toggle.textContent = settings.lootExpanded ? '▲ Hide loot' : '▼ Show loot';
      toggle.setAttribute('aria-expanded',String(!!settings.lootExpanded));
      toggle.addEventListener('click', () => {
        settings.lootExpanded = !settings.lootExpanded;
        storageWrite(KEY,settings);
        render();
        keepVisible();
      });
      card.appendChild(toggle);
      if (settings.lootExpanded) {
        const grid = document.createElement('div');
        grid.className = 'vwn-loot-grid';
        grid.setAttribute('aria-label', 'Loot damage qualification');
        for (const item of items) grid.appendChild(makeLootIcon(item,damage,monster));
        card.appendChild(grid);
        const note = document.createElement('div');
        note.className = 'vwn-loot-caption';
        note.textContent = TOUCH.matches ? 'Color = damage met · gray = below · tap an item for details'
          : 'Color = damage met · gray = below · hover or click for details';
        card.appendChild(note);
      }
    } else if (Math.abs(offset) === 1) {
      const icons = document.createElement('div');
      icons.className = 'vwn-loot-mini';
      // Readable four-item preview only on the immediate neighbors.
      for (const item of items.slice(0,4)) icons.appendChild(makeLootIcon(item,damage,monster));
      card.appendChild(icons);
    }
    // Outer -2/+2 cards intentionally show only the numerical summary.
  }

  // ---- loot details on tap (0.2.4)
  let tipKey = '';
  function showTip(icon) {
    if (!icon || icon.dataset.key === tipKey) { hideTip(); return; }
    tipKey = icon.dataset.key;
    tip.replaceChildren();
    const name = document.createElement('b');
    name.textContent = icon.dataset.name || 'Item';
    tip.append(name);
    if (icon.dataset.who) tip.append(document.createTextNode(` · ${icon.dataset.who}`));
    tip.append(document.createTextNode(`\n${icon.dataset.line || ''}\n${icon.dataset.verdict || ''}`));
    tip.hidden = false;
    markTip();
  }
  function hideTip() {
    tipKey = '';
    tip.hidden = true;
    markTip();
  }
  function markTip() {
    for (const i of hand.querySelectorAll('.vwn-loot-icon')) i.classList.toggle('is-tip', !!tipKey && i.dataset.key === tipKey);
  }
  // The icon in a loot row closest to a tap (by distance to its centre). 0.2.6: a tap anywhere in a card's
  // loot area (the "Loot n/m" line and the icon row, gaps included) counts as a tap on its nearest icon.
  function nearestIcon(zone, x, y) {
    let best = null, bestD = Infinity;
    for (const icon of zone.querySelectorAll('.vwn-loot-icon')) {
      const r = icon.getBoundingClientRect();
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < bestD) { best = icon; bestD = d; }
    }
    return best;
  }
  // Capture phase: a tap on a neighbour card's loot area must show loot details, never open (join) that
  // battle. Small icons were easy to miss on a phone, and a near-miss joined the encounter.
  hand.addEventListener('click', event => {
    const t = event.target instanceof Element ? event.target : null;
    if (!t) return;
    let icon = t.closest('.vwn-loot-icon');
    if (!icon) {
      const zone = t.closest('.vwn-loot-mini, .vwn-loot-summary, .vwn-loot-grid');
      if (!zone) return;
      const card = zone.closest('.vwn-card');
      icon = nearestIcon(card || zone, event.clientX, event.clientY);
    }
    event.preventDefault();
    event.stopPropagation();
    if (icon) showTip(icon);
  }, true);
  hand.addEventListener('keydown', event => {
    const icon = event.target instanceof Element ? event.target.closest('.vwn-loot-icon') : null;
    if (!icon || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    event.stopPropagation();
    showTip(icon);
  }, true);
  document.addEventListener('pointerdown', event => {
    if (!tipKey || !(event.target instanceof Element)) return;
    if (event.target.closest('.vwn-loot-icon, .vwn-tip')) return;
    hideTip();
  }, true);

  function makeCard(monster, offset) {
    const card = document.createElement(offset === 0 ? 'div' : 'button');
    if (offset !== 0) card.type = 'button';
    else card.setAttribute('role','group');
    card.className = 'vwn-card';
    card.dataset.offset = String(offset);
    if (offset === 0) card.classList.add('is-current');
    else card.disabled = busy;
    const title = document.createElement('div');
    title.className = 'vwn-position';
    title.textContent = offset === 0 ? 'CURRENT' : offset === -1 ? 'PREVIOUS' :
      offset === 1 ? 'NEXT' : offset < 0 ? 'PREV −2' : 'NEXT +2';
    card.appendChild(title);
    if (!monster) { if (offset !== 0) card.disabled = true; card.classList.add('is-empty'); return card; }
    card.title = `${monster.name} — Battle ${monster.id}`;
    card.dataset.id = monster.id;
    if (monster.image) {
      const img = document.createElement('img');
      img.className = 'vwn-art'; img.src = monster.image;
      img.alt = monster.name; img.loading = 'lazy';
      card.appendChild(img);
    }
    const name = document.createElement('div');
    name.className = 'vwn-name'; name.textContent = monster.name;
    card.appendChild(name);
    const status = document.createElement('div'); status.className = 'vwn-state';
    const damage = damageFor(monster);
    if (damage !== null && damage > 0) {
      status.classList.add('is-damaged');
      status.textContent = `✓ ${damage.toLocaleString()} DMG`;
    } else if (monster.joined) {
      status.classList.add('is-joined');
      status.textContent = damage === null ? 'Joined · DMG unknown' : 'Joined · 0 DMG';
    } else status.textContent = damage === null ? 'Status unknown' : 'Not joined';
    card.appendChild(status);
    const timer = document.createElement('div');
    timer.className = 'vwn-timer is-unknown'; timer.dataset.id = monster.id;
    card.appendChild(timer);
    const id = document.createElement('div');
    id.className = 'vwn-id'; id.textContent = `ID ${monster.id}`;
    card.appendChild(id);
    appendLootPreview(card, monster, offset);
    if (offset !== 0) {
      // Capture the ID shown on this card, not its relative offset.
      const targetId = monster.id;
      card.addEventListener('click', () => navigate(targetId));
    }
    return card;
  }

  // ---- 0.4.0: guild dungeon navigation (whole floor / one type / a jump to another type); 0.5.0: waves too
  function typeKey(name) { return String(name || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  // The current monster's type as the last render saw it (waves: from the roster or the recovery snapshot).
  let ownType = ctx.dungeon ? typeKey(ctx.name) : '';
  function rosterTypes() {
    const map = new Map();
    for (const m of roster) {
      const key = typeKey(m.name);
      if (!map.has(key)) map.set(key, { key, name:m.name, count:0 });
      map.get(key).count++;
    }
    return [...map.values()];
  }
  function renderTypes(types, active, own) {
    typesBar.replaceChildren();
    typesBar.hidden = !types.length;
    const make = (key, label, count) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vwn-type';
      b.dataset.type = key;
      b.disabled = busy;
      b.append(label);
      const n = document.createElement('b');
      n.textContent = String(count);
      b.append(n);
      if (key === active) b.classList.add(key === peek ? 'is-peek' : 'is-on');
      if (key === own) b.classList.add('is-own');
      b.setAttribute('aria-pressed', String(key === active));
      typesBar.append(b);
    };
    make('all', 'All', roster.length);
    const ownType = types.find(t => t.key === own);
    if (ownType) make(ownType.key, ownType.name, ownType.count);
    for (const t of types) if (t.key !== own) make(t.key, t.name, t.count);
    // Scroll the active chip into view only when it changes (renders after each preview load keep the row still).
    const on = typesBar.querySelector('.is-on, .is-peek');
    if (on && typesBar.dataset.active !== active) typesBar.scrollLeft = Math.max(0, on.offsetLeft - 40);
    typesBar.dataset.active = active;
  }
  typesBar.addEventListener('click', event => {
    const b = event.target instanceof Element ? event.target.closest('button.vwn-type') : null;
    if (!b || busy) return;
    const key = b.dataset.type;
    if (key === 'all' || key === ownType) {
      peek = '';
      settings[ctx.dungeon ? 'dgMode' : 'waveMode'] = key === 'all' ? 'all' : 'type';
      storageWrite(KEY, settings);
    } else peek = peek === key ? '' : key;
    hideTip();
    render();
  });
  function renderDungeon() {
    const own = ownType;
    const types = rosterTypes();
    const has = key => types.some(t => t.key === key);
    let active = peek && has(peek) ? peek : settings.dgMode === 'all' ? 'all' : own;
    let note = '';
    if (active !== 'all' && !has(active)) {
      note = `No living ${ctx.name} left · `;
      active = 'all';
    }
    if (peek && active !== peek) peek = '';
    renderTypes(types, active, own);
    const list = active === 'all' ? roster : roster.filter(m => typeKey(m.name) === active);
    const label = active === 'all' ? 'on this floor' : (types.find(t => t.key === active)?.name || ctx.name);
    dgLabel = active === 'all' ? 'whole floor' : active === own ? `every ${label}` : `jump to ${label}`;
    setTitle();
    const curPos = floorPos.get(ctx.id);
    const live = roster.find(m => m.id === ctx.id);
    if (curPos === undefined && !live) {
      setInfo('This monster is not on the floor list any more. Navigation disabled.', true);
      return;
    }
    const current = live || { id:ctx.id, name:ctx.name, image:'', joined:true, damage:null, hp:null, pos:curPos };
    const n = list.length;
    const index = list.findIndex(m => m.id === ctx.id);
    let pick;
    if (index >= 0) pick = offset => n < 2 ? null : list[wrapped(index + offset, n)];
    else {
      // Not in this list (another type, or dead): neighbours are the nearest living ones before and after it.
      let boundary = list.findIndex(m => m.pos > curPos);
      if (boundary < 0) boundary = n;
      pick = offset => !n ? null : list[wrapped(offset > 0 ? boundary + offset - 1 : boundary + offset, n)];
    }
    const dead = !live ? 'This one is dead · ' : '';
    if (!n) setInfo(`${dead}${note}No living monsters on this floor.`, !!dead);
    else if (index >= 0) setInfo(`${note}${index + 1} of ${n} ${label} · Updated ${refreshedAt?.toLocaleTimeString() || 'unknown'}`);
    else setInfo(`${dead}${note}${n} living ${active === 'all' ? 'on this floor' : label} · Updated ${refreshedAt?.toLocaleTimeString() || 'unknown'}`);
    const visible = [];
    const hand0 = uniqueHand(pick);
    for (const offset of OFFSETS) {
      const monster = offset === 0 ? current : hand0.get(offset);
      visible.push(monster);
      hand.appendChild(makeCard(monster, offset));
    }
    updateTimers();
    markTip();
    loadVisibleData(visible.filter(m => m && m.id !== ctx.id));
    keepVisible();
  }

  function render() {
    hand.replaceChildren();
    if (!loaded) { setInfo(message,problem); return; }
    if (ctx.dungeon) { renderDungeon(); return; }
    const index = indexInCurrentRoster();
    const lost = index < 0;
    const fallback = previousSnapshot?.wave === areaKey &&
      previousSnapshot?.currentId === ctx.id && Array.isArray(previousSnapshot.items)
      ? previousSnapshot.items : null;
    const priorIndex = fallback?.findIndex(m => m.id === ctx.id) ?? -1;
    if (lost && priorIndex < 0) {
      typesBar.hidden = true;
      setInfo('Current encounter is missing; no verified previous position. Navigation disabled.', true);
      return;
    }
    const current = lost ? fallback[priorIndex] : roster[index];
    // 0.5.0: wave type chips. "All" (the default) keeps the 0.2.x hand exactly; a type list is the wave's living
    // monsters of that type in wave order, entered from this monster's place in the whole wave.
    ownType = typeKey(current?.name);
    const types = rosterTypes();
    const has = key => types.some(t => t.key === key);
    let active = peek && has(peek) ? peek : settings.waveMode === 'type' && ownType ? ownType : 'all';
    let note = '';
    if (active !== 'all' && !has(active)) {
      note = `No living ${current.name} left · `;
      active = 'all';
    }
    if (peek && active !== peek) peek = '';
    if (types.length > 1) renderTypes(types, active, ownType);
    else { typesBar.replaceChildren(); typesBar.hidden = true; }
    const updated = `Updated ${refreshedAt?.toLocaleTimeString() || 'unknown'}`;
    let pick;
    if (active === 'all') {
      if (lost) setInfo(`${note}Current encounter disappeared. Showing living neighbors from the refreshed monster-group order.`, true);
      else setInfo(`${note}${index+1} of ${roster.length} living · ${updated}`);
      pick = offset => lost ? resolveTarget(offset,fallback) :
        roster.length === 1 ? null : roster[(index + offset + roster.length*3) % roster.length];
    } else {
      const order = new Map(roster.map((m, i) => [m.id, i]));
      const list = roster.filter(m => typeKey(m.name) === active);
      const n = list.length;
      const label = types.find(t => t.key === active)?.name || current.name;
      const at = lost ? -1 : list.findIndex(m => m.id === ctx.id);
      if (at >= 0) {
        pick = offset => n < 2 ? null : list[wrapped(at + offset, n)];
        setInfo(`${at + 1} of ${n} ${label} · ${updated}`);
      } else {
        // Another type, or this encounter has gone: the nearest of that type after / before this monster's place
        // in the whole wave (for a gone one, the place the 0.2.1 recovery logic finds).
        const anchor = lost ? findNavigationAnchor(fallback) : { boundary:index + 1 };
        let boundary = anchor ? list.findIndex(m => order.get(m.id) >= anchor.boundary) : -1;
        if (boundary < 0) boundary = n;
        pick = offset => !n || !anchor ? null : list[wrapped(offset > 0 ? boundary + offset - 1 : boundary + offset, n)];
        setInfo(`${lost ? 'Current encounter disappeared · ' : ''}${n} living ${label} · ${updated}`, lost);
      }
    }
    const visible = [];
    const hand0 = uniqueHand(pick);
    for (const offset of OFFSETS) {
      const monster = offset === 0 ? current : hand0.get(offset);
      visible.push(monster);
      hand.appendChild(makeCard(monster,offset));
    }
    updateTimers();
    markTip();
    loadVisibleData(visible);
    keepVisible();
  }

  // v0.2.1 joining logic remains unchanged; navigation is ID-locked since v0.2.3.
  async function joinIfNeeded(monster) {
    if (monster.joined) return;
    const userId = typeof USER_ID !== 'undefined' ? String(USER_ID) : '';
    if (!VALID_ID.test(userId)) throw Error('Cannot identify your player ID for joining.');
    // Same identifiers as the game's own Join button: monster_id on waves; instance_id + dgmid in dungeons.
    const body = ctx.dungeon
      ? new URLSearchParams({instance_id:ctx.instance,dgmid:monster.id,user_id:userId})
      : new URLSearchParams({monster_id:monster.id,user_id:userId});
    const response = await fetch(joinEndpoint,{
      method:'POST',credentials:'same-origin',
      headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()
    });
    const message = (await response.text()).trim();
    if (!response.ok) throw Error(`Join failed (HTTP ${response.status}).`);
    if (message.toLowerCase().startsWith('you have successfully')) return;
    if (/already.*join|already.*in.*battle/i.test(message)) {
      const html = await getHtml(battleUrl(monster.id),'/battle.php',battleParams(monster.id));
      const doc = new DOMParser().parseFromString(html,'text/html');
      const hasAttacks = !!doc.querySelector('.attack-btn');
      if (hasAttacks && !doc.querySelector('#join-battle')) return;
    }
    throw Error(`Server did not confirm joining: ${message.slice(0,130) || 'unknown response'}`);
  }
  // Navigation is pinned to the encounter ID of the card actually clicked.
  // Refresh may reorder the roster, but must never select a different ID.
  async function navigate(targetId) {
    if (busy || !ensureSameBattleContext()) return;
    if (!VALID_ID.test(String(targetId)) || String(targetId) === ctx.id) return;
    setBusy(true);
    hideTip();
    setInfo(`Verifying encounter ${targetId}…`);
    try {
      await refreshRoster(true);
      const target = roster.find(m => m.id === String(targetId));
      if (!target) throw Error(`Encounter ${targetId} is no longer available. No substitute was selected; choose another card.`);
      setInfo(target.joined ? `Opening ${target.name}…` : `Joining ${target.name}…`);
      await joinIfNeeded(target);
      const destination = battleUrl(target.id);
      location.assign(destination.href);
    } catch(err) {
      console.warn('[Veyra Battle Panel] Navigation stopped:',err);
      render();
      setInfo(err.message || 'Navigation failed. Your current battle was not changed.',true);
    } finally { setBusy(false); }
  }
  async function manualRefresh() {
    if (busy) return;
    setBusy(true);
    setInfo(ctx.dungeon ? 'Refreshing dungeon floor…' : 'Refreshing wave roster…');
    try { await refreshRoster(true); render(); }
    catch(err) { console.warn('[Veyra Battle Panel]',err); render(); setInfo(err.message,true); }
    finally { setBusy(false); }
  }
  refreshButton.addEventListener('click', manualRefresh);
  const damageElement = document.getElementById('yourDamageValue');
  if (damageElement) new MutationObserver(() => {
    // A Slash can immediately qualify new drops without reloading the event.
    if (loaded && !busy) render();
  }).observe(damageElement,{childList:true,characterData:true,subtree:true});
  setInterval(updateTimers,1000);
  window.addEventListener('pageshow',event => { if (event.persisted) void manualRefresh(); });
  void manualRefresh();
})();
