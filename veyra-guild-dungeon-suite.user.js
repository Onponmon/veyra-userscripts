
// ==UserScript==
// @name         Veyra | Guild Dungeon Suite
// @namespace    https://veyragame.com/
// @version      0.8.1
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-guild-dungeon-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-guild-dungeon-suite.user.js
// @author       Onponmon
// @description  Damage/EXP tracker, manual loot, Monster Navigator and Targeted Loot. Discord contact: Onponmon.
// @match        https://demonicscans.org/guild_dungeon_location.php*
// @match        https://www.demonicscans.org/guild_dungeon_location.php*
// @match        https://veyragame.com/guild_dungeon_location.php*
// @match        https://www.veyragame.com/guild_dungeon_location.php*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==

// Consolidation release v0.4.x: independent tested modules, one userscript.
// Execution order: Tracker -> Direct Loot -> Navigator -> Targeted Loot -> Page layout -> Hidden-suite notice.
// Keep existing localStorage and sessionStorage keys for migration.
// Do not enable the three legacy scripts alongside this suite.
//
// v0.8.0 (2026-12-29, owner's notes after playing with 0.7.3): sub-groups: inside each group one folding line per monster
//    with its count. "Loot these N" takes the monsters of the lines that are open. Phones: the monster dropdown is a
//    row of chips to swipe, one at a time, as on the wave pages; desktop keeps the dropdown.
//
// v0.8.1 (2026-12-29, owner's request): expected EXP before looting: the Loot Available heading shows the total for the
//    game's Loot All, each monster's line its own, and "Loot these N" the EXP of what it takes. Added up from the
//    estimates already on the cards; no extra requests.
// v0.7.3 (2026-12-29, owner's landscape screenshot): phone cards in landscape: the EXP rate is no longer cut off and
//    damage and EXP stay inside the card; five cards per row instead of six (owner).
//
// v0.7.2 (2026-12-29, owner's test of 0.7.1):
//  - Loot icons on monsters you haven't joined too (Available to Join and Dead), with the damage needed, drop chance and
//    HP left on hover. Grey on a living monster: less HP left than the item needs. From the loot tables Targeted Loot
//    already reads, one per monster type: no extra requests.
//
// v0.7.1 (2026-12-29, owner's notes on 0.7.0):
//  - The search box is gone (phones autocorrect monster names; the dropdown has them all).
//  - Phones: Target item always shows under the monster dropdown, with Filters beside it. Filters now folds only Hide
//    pictures, Reset view and the status line with Refresh.
//
// v0.7.0 (2026-12-29, owner's notes on 0.6.0):
//  - The monster and item dropdowns know each other: with an item picked, monsters that drop it get a check mark and the
//    others a cross (and can't be picked); the same for items with a monster picked. "All" always works. Monsters whose
//    loot table hasn't been read stay unmarked. The item now narrows every group, not only Available to Join.
//  - While a filter is on, Available to Join turns green (some to join), yellow (all have too little HP left for the
//    item's damage requirement) or red (none left). Loot Available is always gold.
//  - Order: In Combat, Available to Join, Loot Available (Dead), Dead. Looted monsters join the rest under Dead; empty
//    groups disappear, so a cleared floor shows only Dead.
//  - Desktop: five larger cards per row, as wide as the wave pages. Search beside the monster list, item list below.
//
// v0.6.0 (2026-12-29, owner's test of 0.5.0 on desktop and phone):
//  - One column at every width. Location / Party and Guild Damage (Top 10) are buttons next to the game's Loot All; each
//    opens the game's own panel as a small pop-up (click away, x or Esc closes it). On desktop the page is up to 1600px
//    wide (1406px since 0.7.0), with the location picture across it.
//  - One monster dropdown (like Wave Multi Targets) instead of a button per monster type. Hide dead is gone.
//  - All groups start folded; the ones you open stay open on that floor. "Did Not Join" is now "Dead (not joined)";
//    a living monster you can't join gets its own group, shown only when there is one.
//  - "Loot these N" sits inside Loot Available, so it only shows while the monsters it claims are on screen.
//  - Phones: smaller text and controls; portrait shows one compact row per monster, landscape smaller cards.
//
// v0.5.0 (2026-12-29, owner request; preview approved the same day):
//  - The floor's monsters are compact picture cards (the game's own rows, restyled): picture, HP left, stats, my
//    damage, expected EXP, loot threshold icons, Loot / View / Fight. Two per row on phones.
//  - Five groups: In Combat, Loot Available, Available to Join, Looted, Did Not Join (the last two folded). A looted
//    monster moves to Looted at once; the page no longer reloads after a claim.
//  - One control block instead of three toolbars: search, Hide dead, Hide pictures, one button per monster type,
//    Targeted Loot's item list, Reset view, the Tracker's status line. On phones all but the search fold behind Filters.
//    All Monsters / Grouped / Recount and the folds per monster name are gone.
//  - "Loot these N": shown only while a filter narrows the lootable monsters. One tap claims exactly the ones on
//    screen, one after another (each checked first, never retried, tap again to stop), then one reward summary. The
//    game's own Loot All stays the only button for everything.
//
// v0.4.5 (2026-12-04, from the Dagorath review):
//  - Hidden-suite notice: when another script's dungeon layout hides the game's
//    monster list (the Dagorath Transform does), the whole suite sits inside it
//    and vanishes. A one-line note now appears above that layout instead. It
//    sends nothing and changes nothing else; x closes it for this page.
//  - Runs on the www. hosts too; @noframes (no copy inside hidden frames).
//  - Battle page reads accept a reply with no address (another script's fetch
//    replacement); the requested address is checked instead.
//
// v0.4.4 (2026-12-03, EXP estimate aligned with the Active Wave Suite):
//  - Tracker: the EXP cap comes from the battle page's #yourStats data-maxhp x
//    data-capfraction when present (exact); the rounded "Deal ~X dmg" text and the
//    row's max HP x cap % stay as fallbacks. Expected EXP rounds down (was nearest).
//  - Direct Loot: the reward dialog also reads EXP / gold from a nested `rewards`
//    object in the dungeon_loot.php reply.
//
// v0.4.3 (2026-11-22, phone feedback):
//  - Targeted Loot v0.1.3: the per-card annotation now sits inside the card's own
//    content column (above Fight/View) as a compact two-line row, instead of being a
//    third column of the card. On phones it was squeezing the HP text into a
//    one-word-wide column and covering ATK/DEF.
//  - Phone (<=600px) only: Tracker shows MY DMG + Expected EXP side by side and the
//    loot count beside its icons; Navigator and Targeted Loot hide their help lines.

// MODULE 1: Damage & Loot Tracker v0.3.0 (0.5.0: compact lines for the picture cards; same reads and numbers)
 (() => {
   'use strict';

   const KEY = 'v-gddlt';
   const MAX_CONCURRENT = 2;
   const REQUEST_GAP_MS = 300;
   const TIMEOUT_MS = 18000;

   const fmt = new Intl.NumberFormat('en-US');

   const clean = x => String(x ?? '').replace(/\s+/g, ' ').trim();

   const number = x => {
     const m = String(x ?? '').match(/\d[\d,]*/);
     if (!m) return null;
     const n = Number(m[0].replace(/,/g, ''));
     return Number.isFinite(n) ? n : null;
   };

   const decimal = x => {
     const n = Number.parseFloat(String(x ?? '').replace(/,/g, ''));
     return Number.isFinite(n) ? n : null;
   };

   const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

   const query = new URLSearchParams(location.search);
   const instanceId = query.get('instance_id');
   const locationId = query.get('location_id');

   if (!/^\d+$/.test(instanceId || '') || !/^\d+$/.test(locationId || '')) return;
   if (document.getElementById(`${KEY}-toolbar`)) return;

   const allCards = [...document.querySelectorAll('.mon')];
   if (!allCards.length) return;

   const cache = new Map();
   const controllers = new Set();

   let scanId = 0;
   let running = false;
   let statusEl, refreshButton, stopButton;

   function getEncounter(card) {
     const link = card.querySelector('a[href*="battle.php"]');
     if (!link) return null;

     let url;
     try {
       url = new URL(link.href, location.href);
     } catch {
       return null;
     }

     if (
       url.origin !== location.origin ||
       !url.pathname.endsWith('/battle.php') ||
       url.searchParams.get('instance_id') !== instanceId
     ) return null;

     const dgmid = url.searchParams.get('dgmid');
     if (!/^\d+$/.test(dgmid || '')) return null;

     const text = clean(card.innerText || card.textContent);
     const joined = !/\bnot\s+joined\b/i.test(text) && /\bjoined\b/i.test(text);

     let native = link;
     while (native.parentElement && native.parentElement !== card) native = native.parentElement;
     if (native.parentElement !== card) return null;

     const portrait = [...card.children].find(child => child !== native) || null;

     return { card, native, portrait, link, url, dgmid, joined };
   }

   const encounters = allCards.map(getEncounter).filter(Boolean);
   const joined = encounters.filter(e => e.joined);

   function el(tag, className = '', value) {
     const node = document.createElement(tag);
     if (className) node.className = className;
     if (value !== undefined) node.textContent = value;
     return node;
   }

   function installCSS() {
     const style = el('style');
     style.id = `${KEY}-style`;
     style.textContent = `
       #${KEY}-toolbar {
         display:flex;
         flex:1 1 100%;
         flex-wrap:wrap;
         align-items:center;
         gap:6px 8px;
         color:#a7b3ce;
         font:12px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;
       }
       #${KEY}-toolbar .${KEY}-status { flex:1 1 125px; }
       #${KEY}-toolbar button { font-size:12px; padding:4px 9px; }
       #${KEY}-toolbar button.is-stop:disabled { display:none; }

       /* Without the Navigator's cards the block takes its own line under the game's row. */
       .mon.${KEY}-enhanced { flex-wrap:wrap; }
       .${KEY}-summary {
         order:1;
         flex:1 1 100%;
         display:grid;
         gap:4px;
         min-width:0;
         color:#dce1f1;
         font:12px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;
         font-variant-numeric:tabular-nums;
       }
       #v-gdmn-root .${KEY}-summary { flex:none; }
       .${KEY}-top { display:grid; gap:4px; min-width:0; }
       .${KEY}-damage, .${KEY}-xp { display:flex; justify-content:space-between; gap:6px; white-space:nowrap; }
       .${KEY}-damage b { color:#9bf3be; }
       .${KEY}-damage.is-zero b { color:#cbd1dc; }
       .${KEY}-xp b { color:#d6a5ff; }
       .${KEY}-message { color:#aeb9d8; overflow-wrap:anywhere; }
       .${KEY}-error { color:#ffc0c0; }
       .${KEY}-loot { min-width:0; }
       .${KEY}-count { color:#b4c4e6; }
       .${KEY}-icons { display:flex; flex-wrap:wrap; gap:3px; }
       .${KEY}-icon {
         display:inline-flex;
         align-items:center;
         justify-content:center;
         box-sizing:border-box;
         width:22px;
         height:22px;
         flex:none;
         border:1px solid #46516d;
         border-radius:5px;
         background:#141b29;
         overflow:hidden;
       }
       /* !important: the game's and the Mobile Interface's ".mon img" sizes */
       .${KEY}-icon img { width:100%!important; height:100%!important; border:0!important; border-radius:0!important; object-fit:cover; display:block; }
       .${KEY}-icon.met { border-color:#35d56e; }
       .${KEY}-icon.locked { border-color:#5a6276; }
       .${KEY}-icon.locked img { filter:grayscale(1) brightness(.55); }
       .${KEY}-icon.unknown { border-style:dashed; }
     `;
     document.head.append(style);
   }

   function panels(entry) {
     if (entry.summary) return entry;

     entry.card.classList.add(`${KEY}-enhanced`);
     entry.summary = el('div', `${KEY}-summary`);
     entry.top = el('div', `${KEY}-top`);
     entry.loot = el('div', `${KEY}-loot`);

     entry.top.append(el('span', `${KEY}-message`, 'My DMG · queued'));
     entry.summary.append(entry.top, entry.loot);
     entry.card.append(entry.summary);

     return entry;
   }

   // The Navigator adds these up (Loot these N, Loot All). No attribute = not read, or no estimate possible.
   function shareXp(entry, value) {
     if (value === null) delete entry.card.dataset.gddltXp; else entry.card.dataset.gddltXp = String(value);
     document.dispatchEvent(new CustomEvent('v-gddlt-xp'));
   }

   function message(entry, text, error = false) {
     panels(entry);
     shareXp(entry, null);
     entry.top.replaceChildren(el('span', `${KEY}-message ${error ? `${KEY}-error` : ''}`, text));
     entry.loot.replaceChildren();
   }

   function imageUrl(src, base) {
     if (!src) return null;
     try {
       const u = new URL(src, base);
       return u.origin === location.origin && /^https?:$/.test(u.protocol) ? u.href : null;
     } catch {
       return null;
     }
   }

   function parseBattle(html, url) {
     const doc = new DOMParser().parseFromString(html, 'text/html');

     const damage = number(doc.querySelector('#yourDamageValue')?.textContent);

     const items = [...doc.querySelectorAll('.loot-grid .loot-card')].map(node => {
       const stats = clean(node.querySelector('.loot-stats')?.textContent);
       const requirement = number(stats.match(/DMG\s*req\s*:\s*([\d,]+)/i)?.[1]);

       return {
         name: clean(node.querySelector('.loot-name')?.textContent) || 'Unknown item',
         description: clean(node.querySelector('.loot-desc')?.textContent),
         requirement,
         chance: stats.match(/Drop\s*:\s*([\d.]+%)/i)?.[1] || '',
         image: imageUrl(node.querySelector('img')?.getAttribute('src'), url),
         siteState: node.classList.contains('unlocked')
           ? 'unlocked'
           : node.classList.contains('locked')
             ? 'locked'
             : 'unknown',
         met: damage !== null && requirement !== null ? damage >= requirement : null
       };
     });

     if (damage === null && !items.length) {
       throw new Error('No battle data; game page or login may have changed');
     }

     const stats = {};
     let capDamage = null;

     for (const block of doc.querySelectorAll('.battleinfo-card .stat-block')) {
       const label = clean(block.querySelector('.label')?.textContent).toLowerCase();
       if (!label) continue;

       stats[label] = clean(block.querySelector('strong')?.textContent);

       if (label === 'exp cap') {
         capDamage = number(
           clean(block.textContent).match(/Deal\s*~?\s*([\d,]+)\s*dmg\s*to\s*hit\s*cap/i)?.[1]
         );
       }
     }

     // v0.4.4: exact cap from the battle page's own data (monster max HP x cap fraction),
     // the same source the Active Wave Suite uses; the "Deal ~X dmg" text is rounded.
     const statsNode = doc.querySelector('#yourStats[data-maxhp]');
     const maxHp = decimal(statsNode?.getAttribute('data-maxhp'));
     const capFraction = decimal(statsNode?.getAttribute('data-capfraction'));
     if (maxHp > 0 && capFraction > 0 && capFraction <= 1) {
       capDamage = Math.ceil(maxHp * capFraction);
     }

     return {
       damage,
       items,
       xpRate: decimal(stats['exp / dmg']),
       capPercent: decimal(stats['exp cap']),
       capDamage
     };
   }

   function estimatedBaseXp(entry, report) {
     if (report.damage === null || report.xpRate === null || report.xpRate < 0) return null;

     let cap = report.capDamage;
     if (cap === null && report.capPercent !== null) {
       const hpText = clean(entry.native.textContent);
       const hpMax = number(hpText.match(/\/\s*([\d,]+)\s*HP\b/i)?.[1]);
       if (hpMax !== null) {
         cap = Math.round(hpMax * report.capPercent / 100);
       }
     }

     if (cap === null) return null;


     const eligibleDamage = Math.min(report.damage, cap);

     return {
       value: Math.floor(eligibleDamage * report.xpRate),
       cap,
       eligibleDamage
     };
   }

   function render(entry, report) {
     panels(entry);
     entry.top.replaceChildren();

     const damage = el(
       'div',
       `${KEY}-damage${report.damage === 0 ? ' is-zero' : ''}`
     );
     damage.append(el('span', '', 'My DMG'), el('b', '', report.damage === null ? '—' : fmt.format(report.damage)));
     damage.title = 'Personal damage recorded for this encounter';
     entry.top.append(damage);

     const xp = estimatedBaseXp(entry, report);
     shareXp(entry, xp ? xp.value : null);
     const xpPanel = el('div', `${KEY}-xp`);

     const xpLabel = el('span', `${KEY}-xp-label`, 'EXP');
     const xpValue = el('b', `${KEY}-xp-value`, xp ? `≈ ${fmt.format(xp.value)}` : '—');

     xpPanel.append(xpLabel, xpValue);
     xpPanel.title = xp
       ? `Estimated EXP = min(${fmt.format(report.damage)} DMG, ${fmt.format(xp.cap)} cap) × ${report.xpRate} EXP/dmg. Actual payout may differ due to bonuses, rounding or other game rules.`
       : 'Estimated EXP unavailable: personal damage, EXP/dmg, or cap is missing.';
     entry.top.append(xpPanel);

     const icons = el('div', `${KEY}-icons`);
     let met = 0;
     let known = 0;

     for (const item of report.items) {
       if (item.met !== null) {
         known++;
         if (item.met) met++;
       }

       const state =
         item.met === true ? 'met' :
         item.met === false ? 'locked' :
         item.siteState === 'unlocked' ? 'met' :
         item.siteState === 'locked' ? 'locked' :
         'unknown';

       const icon = el('span', `${KEY}-icon ${state}`);
       icon.title = [
         item.name,
         `DMG required: ${item.requirement === null ? 'Unknown' : fmt.format(item.requirement)}`,
         `MY DMG: ${report.damage === null ? 'Unknown' : fmt.format(report.damage)}`,
         `Threshold: ${item.met === null ? 'Unverified' : item.met ? 'MET' : 'NOT MET'}`,
         `Game state: ${item.siteState}`,
         item.chance ? `Drop chance: ${item.chance}` : '',
         item.description
       ].filter(Boolean).join('\n');

       icon.setAttribute('aria-label', `${item.name}: ${state}`);

       if (item.image) {
         const img = document.createElement('img');
         img.src = item.image;
         img.alt = '';
         img.loading = 'lazy';
         img.decoding = 'async';
         icon.append(img);
       } else {
         icon.textContent = '?';
       }

       icons.append(icon);
     }

     if (!report.items.length) {
       entry.loot.replaceChildren(el('span', `${KEY}-count`, 'No loot entries'));
       return;
     }
     icons.title = (known === report.items.length
       ? `${met}/${report.items.length} thresholds met`
       : `${report.items.filter(i => i.siteState === 'unlocked').length}/${report.items.length} game-unlocked`) +
       '\nMeeting an item threshold only unlocks its drop chance; it does not guarantee a drop.';
     entry.loot.replaceChildren(icons);
   }

   function installToolbar() {
     const bar = el('div');
     bar.id = `${KEY}-toolbar`;

     bar.append(el('strong', `${KEY}-title`, 'Guild Dungeon Suite v0.8.1'));

     statusEl = el('span', `${KEY}-status`, `${joined.length}/${allCards.length} joined`);
     statusEl.setAttribute('role', 'status');
     bar.append(statusEl);

     refreshButton = el('button', '', 'Refresh');
     refreshButton.type = 'button';
     refreshButton.title = 'Reads your damage and the loot tables again';
     refreshButton.addEventListener('click', () => {
       document.dispatchEvent(new CustomEvent('v-gdtl-refresh'));
       if (joined.length) scan(true);
     });
     bar.append(refreshButton);

     stopButton = el('button', 'is-stop', 'Stop');
     stopButton.type = 'button';
     stopButton.addEventListener('click', () => {
       document.dispatchEvent(new CustomEvent('v-gdtl-stop'));
       stop();
     });
     bar.append(stopButton);

     allCards[0].parentElement?.insertBefore(bar, allCards[0]);
   }

   function stop() {
     if (!running) return;

     scanId++;
     for (const controller of controllers) controller.abort();
     controllers.clear();

     running = false;
     refreshButton.disabled = false;
     stopButton.disabled = true;
     statusEl.textContent = 'Stopped · Refresh to restart';
   }

   async function fetchOne(entry, reload, token) {
     if (!reload && cache.has(entry.dgmid)) {
       if (token === scanId) render(entry, cache.get(entry.dgmid));
       return;
     }

     const controller = new AbortController();
     controllers.add(controller);
     const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

     try {
       const res = await fetch(entry.url.href, {
         method: 'GET',
         credentials: 'same-origin',
         cache: 'no-store',
         redirect: 'follow',
         signal: controller.signal
       });

       if (!res.ok) throw new Error(`HTTP ${res.status}`);

       const finalUrl = new URL(res.url || entry.url.href, location.href);   // 0.4.5: empty url from another fetch wrapper
       if (finalUrl.origin !== location.origin || !finalUrl.pathname.endsWith('/battle.php')) {
         throw new Error('Unexpected redirect or login');
       }

       const report = parseBattle(await res.text(), finalUrl.href);
       if (token !== scanId) return;

       cache.set(entry.dgmid, report);
       render(entry, report);
     } finally {
       clearTimeout(timeout);
       controllers.delete(controller);
     }
   }

   async function scan(force = false) {
     if (running) stop();

     const token = ++scanId;
     running = true;
     refreshButton.disabled = true;
     stopButton.disabled = false;

     if (force) cache.clear();

     const queue = [...joined];
     let cursor = 0;
     let done = 0;
     let failed = 0;

     for (const entry of queue) {
       message(entry, 'My DMG · queued');
     }

     const progress = () => {
       statusEl.textContent =
         `${done}/${queue.length} checked` +
         (failed ? ` · ${failed} failed` : '') +
         ` · ${encounters.length - joined.length} skipped`;
     };

     progress();

     async function worker() {
       while (token === scanId && cursor < queue.length) {
         const entry = queue[cursor++];
         message(entry, 'My DMG · loading…');

         try {
           await fetchOne(entry, force, token);
         } catch (e) {
           if (token !== scanId) return;
           failed++;
           message(entry, `My DMG · unavailable (${e.message})`, true);
           console.warn(`[${KEY}] ${entry.dgmid}:`, e.message);
         }

         if (token !== scanId) return;

         done++;
         progress();

         if (cursor < queue.length) await delay(REQUEST_GAP_MS);
       }
     }

     await Promise.all(
       Array.from({ length: Math.min(MAX_CONCURRENT, queue.length) }, worker)
     );

     if (token !== scanId) return;

     running = false;
     refreshButton.disabled = false;
     stopButton.disabled = true;

     statusEl.textContent =
       `${done - failed}/${queue.length} loaded · Done` +
       (failed ? ` · ${failed} failed` : '') +
       ` · ${encounters.length - joined.length} skipped`;
   }

   installCSS();
   installToolbar();

   for (const entry of joined) panels(entry);

   if (!joined.length) {
     statusEl.textContent = `No joined monsters · ${encounters.length} skipped`;
     stopButton.disabled = true;
   } else {
     scan().catch(e => console.warn(`[${KEY}] scan error:`, e));
   }
 })();

 // MODULE 2: Direct Loot v0.3.0 (0.5.0: "Loot these N", one summary for several claims, no reload). The only module that
 // sends a game request, and only after a tap on Loot or Loot these N.
 (() => {
   'use strict';
   const KEY = 'v-gddl';
   const instanceId = new URLSearchParams(location.search).get('instance_id');
   if (!/^\d+$/.test(instanceId || '')) return;
   const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
   const style = document.createElement('style');
   style.textContent = `
     .${KEY}-button {order:-1;padding:8px 12px;margin-left:7px;border:1px solid #c59b48!important;border-radius:10px;background:#302819!important;color:#f2d591!important;font-weight:700!important;cursor:pointer}
     .${KEY}-button:hover:not(:disabled) {background:#44351d!important}
     .${KEY}-button:disabled {opacity:.65;cursor:default}
     .${KEY}-message {flex:1 1 100%;display:block;font:12px/1.35 system-ui,sans-serif;color:#b9bbd1;overflow-wrap:anywhere}
     .${KEY}-message:empty {display:none}
     .${KEY}-message[data-error="true"] {color:#ffaaa5}
   `;
   document.head.appendChild(style);
   const BATCH_GAP_MS = 300;
   const inFlight = new Set();
   const attempted = new Set();

   function getEncounter(card) {
     const link = card.querySelector('a[href*="battle.php"]');
     if (!link) return null;
     let url;
     try { url = new URL(link.href, location.href); } catch { return null; }
     if (url.origin !== location.origin ||
         !url.pathname.endsWith('/battle.php') ||
         url.searchParams.get('instance_id') !== instanceId) return null;
     const dgmid = url.searchParams.get('dgmid');
     if (!/^\d+$/.test(dgmid || '')) return null;
     const pills = [...card.querySelectorAll('.pill')].map(el => clean(el.textContent));
     if (!card.classList.contains('dead') || !pills.includes('dead') ||
         !pills.includes('joined') || !pills.includes('not looted')) return null;
     return {card, link, url, dgmid};
   }

   function message(node, text, error = false) {
     node.textContent = text;
     node.dataset.error = String(error);
   }

   async function inspectBattle(entry) {
     const response = await fetch(entry.url.href, {credentials:'same-origin',cache:'no-store'});
     if (!response.ok) throw new Error(`Battle verification failed (HTTP ${response.status}).`);
     const html = await response.text();
     const doc = new DOMParser().parseFromString(html, 'text/html');
     if (!doc.querySelector('#loot-button')) throw new Error('Native Claim Loot button is unavailable.');
     const scripts = [...doc.querySelectorAll('script')].map(el => el.textContent || '');
     const configScript = scripts.find(text => text.includes('BATTLE_CFG') &&
       text.includes('instanceId:') && text.includes('dgmid:'));
     if (!configScript) throw new Error('Battle configuration not found.');
     const instanceMatch = configScript.match(/\binstanceId\s*:\s*(\d+)/);
     const monsterMatch = configScript.match(/\bdgmid\s*:\s*(\d+)/);
     if (instanceMatch?.[1] !== instanceId || monsterMatch?.[1] !== entry.dgmid)
       throw new Error('Battle identifiers do not match.');
     const handler = scripts.find(text => text.includes("p.set('user_id'") && text.includes("ep('LOOT')"));
     const userMatch = handler?.match(/p\.set\(\s*['"]user_id['"]\s*,\s*['"](\d+)['"]\s*\)/);
     if (!userMatch) throw new Error('Could not verify the current user ID.');
     if (/\bprivateBoss\s*:\s*\{\s*["']?enabled["']?\s*:\s*true/.test(configScript))
       throw new Error('Private-boss loot is not supported.');
     return userMatch[1];
   }

   function safeImageUrl(value) {
     try {
       const url = new URL(String(value), location.href);
       return url.origin === location.origin && ['http:', 'https:'].includes(url.protocol) ? url.href : '';
     } catch { return ''; }
   }

   function normalizeRewards(data) {
     const temp = document.createElement('div');
     temp.innerHTML = String(data.message || '');
     const plainMessage = (temp.textContent || '').replace(/\s+/g, ' ').trim();
     const readNumber = value => {
       if (value === undefined || value === null || value === '') return null;
       const n = Number(String(value).replace(/,/g, ''));
       return Number.isFinite(n) ? n : null;
     };
     const findReward = label => {
       const regex = label === 'exp' ? /([\d,]+)\s*(?:EXP|experience)\b/i : /([\d,]+)\s*gold\b/i;
       const match = plainMessage.match(regex);
       return match ? readNumber(match[1]) : null;
     };
     const exp = readNumber(data.exp ?? data.exp_gained ?? data.rewards?.exp) ?? findReward('exp');
     const gold = readNumber(data.gold ?? data.gold_gained ?? data.rewards?.gold) ?? findReward('gold');
     const items = [];
     function addItems(source) {
       if (!Array.isArray(source)) return;
       for (const item of source) {
         if (!item || typeof item !== 'object') continue;
         const qty = readNumber(item.QTY ?? item.QUANTITY ?? item.quantity);
         items.push({
           NAME: String(item.NAME ?? item.name ?? 'Unknown item'),
           IMAGE_URL: safeImageUrl(item.IMAGE_URL ?? item.image_url ?? ''),
           QTY: qty && qty > 0 ? qty : 1,
           TIER: String(item.TIER ?? item.tier ?? 'COMMON')
         });
       }
     }
     addItems(data.items);
     addItems(data.ranking_rewards);
     return {count:1, exp, gold, items, note:String(data.note || '').trim()};
   }

   // Several claims in one summary: EXP and gold added up (null = the game gave none), the same item counted together.
   function mergeRewards(list) {
     const sum = key => list.every(r => r[key] === null) ? null : list.reduce((n, r) => n + (r[key] ?? 0), 0);
     const items = new Map();
     for (const item of list.flatMap(r => r.items)) {
       const id = JSON.stringify([item.NAME, item.TIER]);
       if (items.has(id)) items.get(id).QTY += item.QTY;
       else items.set(id, {...item});
     }
     return {count:list.length, exp:sum('exp'), gold:sum('gold'), items:[...items.values()],
       note:[...new Set(list.map(r => r.note).filter(Boolean))].join(' ')};
   }

   function openRewardModal(rewards) {
     if (!document.getElementById('lootAllModal') || typeof window.openLootAllModal !== 'function') return false;
     window.openLootAllModal({
       processed:rewards.count, exp:rewards.exp ?? 0, gold:rewards.gold ?? 0
     }, rewards.items, rewards.note);
     const chips = document.querySelectorAll('#lootAllSummary .loot-chip');
     if (chips.length >= 4) {
       const nf = new Intl.NumberFormat();
       chips[0].textContent = `Monsters: ${nf.format(rewards.count)}`;
       chips[1].textContent = rewards.exp === null ? 'EXP: —' : `EXP: ${nf.format(rewards.exp)}`;
       chips[2].textContent = rewards.gold === null ? 'Gold: —' : `Gold: ${nf.format(rewards.gold)}`;
       chips[3].textContent = `Items: ${nf.format(rewards.items.reduce((n, item) => n + item.QTY, 0))}`;
     }
     return true;
   }

   const announce = detail => document.dispatchEvent(new CustomEvent('v-gddl-state', {detail:{instance:instanceId, ...detail}}));

   function markLooted(entry) {
     entry.button.textContent = '✓ Looted';
     const pill = [...entry.card.querySelectorAll('.pill')].find(el => clean(el.textContent) === 'not looted');
     if (pill) {
       pill.textContent = 'looted';
       pill.classList.remove('pill-warn');
       pill.removeAttribute('title');
     }
     message(entry.status, '');
     // Keep the count on the game's own Loot All right, since the page no longer reloads.
     const all = document.getElementById('lootAllBtn');
     const left = Number(all?.textContent.match(/\((\d+)\)/)?.[1]);
     if (all && left > 0) {
       all.textContent = all.textContent.trim().replace(/\(\d+\)/, `(${left - 1})`);
       if (left === 1) all.disabled = true;
     }
     announce({});
   }

   // One claim: verify, send once. Returns 'looted' (with rewards), 'unsent' (nothing was submitted) or 'unsure'
   // (submitted, not confirmed: never sent again from this page).
   async function claim(entry) {
     const {dgmid:id, button, status} = entry;
     if (inFlight.has(id) || attempted.has(id)) return {result:'unsent'};
     inFlight.add(id);
     button.disabled = true;
     button.textContent = 'Checking…';
     message(status, '');
     try {
       const userId = await inspectBattle(entry);
       if (!getEncounter(entry.card)) throw new Error('Encounter is no longer marked lootable.');
       const body = new URLSearchParams();
       body.set('instance_id', instanceId);
       body.set('dgmid', id);
       body.set('user_id', userId);
       button.textContent = 'Looting…';
       attempted.add(id);
       entry.card.classList.add(`${KEY}-tried`);
       const response = await fetch(new URL('/dungeon_loot.php', location.origin).href, {
         method:'POST', credentials:'same-origin',
         headers:{'Content-Type':'application/x-www-form-urlencoded'},
         body:body.toString()
       });
       const raw = await response.text();
       let data;
       try { data = JSON.parse(raw); }
       catch { throw new Error('Unexpected server response. Verify loot status before retrying.'); }
       if (!response.ok || data?.status !== 'success')
         throw new Error(data?.message || `Claim not confirmed (HTTP ${response.status}).`);
       const rewards = normalizeRewards(data);
       markLooted(entry);
       return {result:'looted', rewards};
     } catch (error) {
       const submitted = attempted.has(id);
       button.textContent = submitted ? '⚠ Check' : '🎁 Loot';
       button.disabled = submitted;
       message(status, submitted ? 'Not confirmed. Open View to check.' : 'Not sent. You can try again.', true);
       status.title = error.message;
       console.warn(`[${KEY}] ${id}:`, error.message);
       announce({});
       return {result:submitted ? 'unsure' : 'unsent'};
     } finally { inFlight.delete(id); }
   }

   async function claimOne(entry) {
     const {result, rewards} = await claim(entry);
     if (result === 'looted') openRewardModal(rewards);
   }

   // "Loot these N" (Monster Navigator button): the given encounters one after another, then one summary. A claim that
   // couldn't be confirmed ends the run; so do three in a row that couldn't be sent (offline, logged out).
   const entries = new Map();
   let running = false;
   let stopAsked = false;
   async function claimMany(ids) {
     if (running) return;
     const queue = ids.map(id => entries.get(id)).filter(e => e && getEncounter(e.card) && !attempted.has(e.dgmid));
     if (!queue.length) return;
     running = true;
     stopAsked = false;
     const looted = [];
     let unsent = 0;
     try {
       for (let i = 0; i < queue.length && !stopAsked && unsent < 3; i++) {
         announce({running:true, current:i + 1, total:queue.length});
         const {result, rewards} = await claim(queue[i]);
         if (result === 'unsure') break;
         if (result === 'looted') { looted.push(rewards); unsent = 0; } else unsent++;
         if (i + 1 < queue.length) await new Promise(resolve => setTimeout(resolve, BATCH_GAP_MS));
       }
     } finally {
       running = false;
       announce({running:false});
     }
     if (!looted.length) return;
     const total = mergeRewards(looted);
     if (looted.length < queue.length)
       total.note = `${looted.length} of ${queue.length} looted. The rest are still under Loot Available. ${total.note}`.trim();
     openRewardModal(total);
   }
   document.addEventListener('v-gddl-stop', () => { stopAsked = true; });
   document.addEventListener('v-gddl-batch', event => {
     const d = event.detail;
     if (d?.instance === instanceId && Array.isArray(d.ids)) claimMany(d.ids.map(String));
   });

   document.querySelectorAll('.mon').forEach(card => {
     const entry = getEncounter(card);
     if (!entry || card.querySelector(`.${KEY}-button`)) return;
     const button = document.createElement('button');
     button.type = 'button';
     button.className = `${KEY}-button`;
     button.textContent = '🎁 Loot';
     button.title = 'Claim loot from this encounter only';
     const status = document.createElement('span');
     status.className = `${KEY}-message`;
     status.setAttribute('role', 'status');
     status.setAttribute('aria-live', 'polite');
     entry.link.insertAdjacentElement('afterend', button);
     button.insertAdjacentElement('afterend', status);
     button.addEventListener('click', () => claimOne(entry));
     entry.button = button;
     entry.status = status;
     entries.set(entry.dgmid, entry);
   });
 })();

// MODULE 3: Monster Navigator v0.5.0 (0.7.0: marks in the monster list, heading colours, looted under Dead)
// Moves and restyles the game's own rows; never clones or deletes them. Sends nothing: "Loot these N" only tells
// Direct Loot which encounters are on screen.
(() => {
  'use strict';
  const KEY = 'v-gdmn';
  if (document.getElementById(`${KEY}-root`)) return;
  const params = new URLSearchParams(location.search);
  const instance = params.get('instance_id');
  const hall = params.get('location_id');
  if (!/^\d+$/.test(instance || '') || !/^\d+$/.test(hall || '')) return;

  const encounterId = card => {
    try {
      const u = new URL(card.querySelector('a[href*="battle.php"]').href, location.href);
      const id = u.searchParams.get('dgmid');
      return u.origin === location.origin && u.pathname.endsWith('/battle.php') &&
        u.searchParams.get('instance_id') === instance && /^\d+$/.test(id || '') ? id : null;
    } catch { return null; }
  };
  const cards = [...document.querySelectorAll('.mon')].filter(encounterId);
  if (!cards.length) return;
  const parent = cards[0].parentElement;
  if (!parent || !cards.every(card => card.parentElement === parent)) return;

  const groups = [
    {id:'combat', label:'⚔️ In Combat'},
    {id:'join', label:'🎯 Available to Join'},
    {id:'locked', label:'🔒 Can’t Join'},   // living but not joinable
    {id:'loot', label:'🎁 Loot Available (Dead)'},
    {id:'dead', label:'💀 Dead'}
  ];

  const normalize = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const pillTexts = card => [...card.querySelectorAll('.pill')].map(p => normalize(p.textContent));

  function classify(card) {
    const pills = pillTexts(card);
    const joined = pills.includes('joined');
    if (card.classList.contains('dead') || pills.includes('dead')) {
      return joined && pills.includes('not looted') ? 'loot' : 'dead';
    }
    if (joined) return 'combat';
    return pills.includes('not joined') && !pills.some(p => /ineligible|locked|unavailable|cannot join/.test(p))
      ? 'join' : 'locked';
  }

  // The name is a direct text node of the div holding the pill row (dungeon/floor-contract.md).
  function monsterName(card) {
    for (const pill of card.querySelectorAll('.pill')) {
      for (const node of [pill.parentElement, pill.parentElement?.parentElement]) {
        if (!node) continue;
        const text = [...node.childNodes].filter(n => n.nodeType === Node.TEXT_NODE)
          .map(n => n.textContent.trim()).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (text && !/^(joined|not joined|dead|looted|not looted)$/i.test(text)) return text;
      }
    }
    return 'Unknown Monster';
  }

  // Marks the parts of the game's row so the card CSS can lay them out, and adds the short HP line.
  const STANDARD_PILL = /^((not )?joined|dead|(not )?looted|no loot( \(not joined\))?)$/;
  function dress(card, name) {
    const link = card.querySelector('a[href*="battle.php"]');
    let column = link;
    while (column.parentElement !== card) column = column.parentElement;
    if (column === link) return;
    column.classList.add(`${KEY}-col`);
    let actions = link;
    while (actions.parentElement !== column) actions = actions.parentElement;
    if (actions !== link) actions.classList.add(`${KEY}-act`);
    let title = card.querySelector('.pill');
    while (title && title.parentElement !== column) title = title.parentElement;
    if (title) {
      title.classList.add(`${KEY}-name`);
      title.title = name;
      title.classList.toggle(`${KEY}-odd`, pillTexts(card).some(p => !STANDARD_PILL.test(p)));
    }
    const hp = [...column.children].find(n => n !== actions && n !== title && /\/\s*[\d,]+\s*HP\b/i.test(n.textContent));
    const current = hp?.textContent.match(/([\d,]+)\s*\/\s*[\d,]+\s*HP\b/i)?.[1];
    if (hp && current) {
      hp.classList.add(`${KEY}-native-hp`);
      if (current !== '0') {
        const line = document.createElement('div');
        line.className = `${KEY}-hp`;
        line.textContent = ` ${current} HP left `;   // spaces: other readers match "… / max HP" in the row's text
        line.title = hp.textContent.trim();
        hp.after(line);
      }
    }
  }

  const entries = cards.map((card, order) => ({card, order, id:encounterId(card), name:monsterName(card)}))
    .sort((a, b) => a.name.localeCompare(b.name) || a.order - b.order);
  const typeCounts = new Map();
  for (const e of entries) typeCounts.set(e.name, (typeCounts.get(e.name) || 0) + 1);

  // View preferences: per floor in this tab (sessionStorage). Hide pictures is kept for every floor (localStorage).
  const STORAGE_KEY = `${KEY}:view:v3:${instance}:${hall}`;
  const PICTURES_KEY = `${KEY}:hide-pictures`;
  let hidePictures = false, type = '', filtersOpen = false;
  let lootTarget = '', drops = new Set(), unread = new Set(), low = new Set();   // from Targeted Loot
  let batch = null;
  // Every group starts folded. A floor with a single monster (a boss room) has nothing to sort, so its group opens.
  const startOpen = id => cards.length === 1 && classify(cards[0]) === id;
  const open = Object.fromEntries(groups.map(g => [g.id, startOpen(g.id)]));
  const subOpen = new Set();   // sub-groups that are open, as "group|monster"; folded at first
  try {
    hidePictures = localStorage.getItem(PICTURES_KEY) === '1';
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      for (const g of groups) if (typeof saved.open?.[g.id] === 'boolean') open[g.id] = saved.open[g.id];
      if (typeCounts.has(saved.type)) type = saved.type;
      if (Array.isArray(saved.subs)) for (const key of saved.subs) if (typeof key === 'string') subOpen.add(key);
    }
  } catch { /* storage blocked or damaged: defaults */ }
  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({open, type, subs:[...subOpen]}));
      localStorage.setItem(PICTURES_KEY, hidePictures ? '1' : '0');
    } catch { /* the page works without saved preferences */ }
  }

  const PHONE = '(max-width: 600px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse)';
  const R = `#${KEY}-root`;
  const style = document.createElement('style');
  style.id = `${KEY}-style`;
  // The ids outrank the Mobile Interface's and Desktop Compact's own row styles, which stay for floors without cards.
  style.textContent = `
    ${R} { margin:10px 0 12px; color:#e7e9f6; font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif; }
    ${R} * { box-sizing:border-box; }
    ${R} [hidden], ${R} .${KEY}-items > .mon.${KEY}-off, ${R} .${KEY}-items > .mon.${KEY}-tuck { display:none!important; }
    ${R} .${KEY}-ctl { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
    ${R} button { font:inherit; margin:0; padding:7px 12px; border:1px solid #3a3c55; border-radius:10px; background:#2a2b3a; color:#fff; cursor:pointer; }
    ${R} button:disabled { opacity:.5; cursor:default; }
    ${R} button[aria-pressed="true"] { border-color:#ffd369; color:#ffd369; }
    ${R} select { font:inherit; min-width:0; padding:7px 10px; border:1px solid #3a3c55; border-radius:10px; background:#121522; color:#fff; }
    ${R} .${KEY}-more { display:none; }
    ${R} .${KEY}-pick { position:relative; display:block; min-width:0; }
    ${R} .${KEY}-pick > span { display:none; }
    ${R} .${KEY}-pick > select { width:100%; }
    ${R} .${KEY}-ctl > .${KEY}-pick { flex:1 1 200px; }
    ${R} .${KEY}-tools { flex:1 1 100%; display:flex; flex-wrap:wrap; gap:8px; align-items:center; min-width:0; }
    ${R} button.${KEY}-these { display:block; width:calc(100% - 16px); margin:8px 8px 0; background:#302819; border-color:#c59b48; color:#f2d591; font-weight:700; }

    ${R} .${KEY}-section { margin-top:10px; border:1px solid #343d54; border-radius:10px; background:#151b29; overflow:hidden; }
    ${R} .${KEY}-section > summary { list-style:none; display:flex; align-items:center; gap:8px; min-height:42px; padding:8px 12px; font-weight:700; background:#222a3c; cursor:pointer; }
    ${R} .${KEY}-section > summary::-webkit-details-marker { display:none; }
    ${R} .${KEY}-section > summary::before { content:'▸'; color:#b2bdd8; }
    ${R} .${KEY}-section[open] > summary::before { content:'▾'; }
    ${R} .${KEY}-section[data-tone="good"] > summary { background:#17442c; box-shadow:inset 4px 0 #35d56e; }
    ${R} .${KEY}-section[data-tone="warn"] > summary { background:#4a3c12; box-shadow:inset 4px 0 #ffd24a; }
    ${R} .${KEY}-section[data-tone="none"] > summary { background:#4d1f26; box-shadow:inset 4px 0 #ff6b74; }
    ${R} .${KEY}-section[data-group="loot"] > summary { background:#c9952f; color:#1b1404; }
    ${R} .${KEY}-section[data-group="loot"] > summary::before, ${R} .${KEY}-section[data-group="loot"] .${KEY}-count { color:inherit; }
    ${R} .${KEY}-note { font-size:12px; font-weight:400; }
    ${R} option.is-yes { background:#17442c; color:#d3f8df; }
    ${R} option.is-no { background:#4d1f26; color:#d9a9ae; }
    ${R} .${KEY}-count { margin-left:auto; color:#d5dcef; font-variant-numeric:tabular-nums; }
    ${R} .${KEY}-items { display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:8px; padding:8px; }
    ${R} .${KEY}-section.is-empty .${KEY}-items { display:none; }
    ${R} button.${KEY}-sub { grid-column:1 / -1; display:flex; align-items:center; gap:8px; width:100%; min-width:0; min-height:36px; padding:6px 10px; border-color:#343d54; border-radius:8px; background:#1d2434; color:#e7e9f6; font-weight:600; text-align:left; }
    ${R} .${KEY}-sub::before { content:'▸'; color:#b2bdd8; }
    ${R} .${KEY}-sub[aria-expanded="true"]::before { content:'▾'; }
    ${R} .${KEY}-sub > span:first-child { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    ${R} .${KEY}-sub > .${KEY}-xp { flex:none; margin-left:auto; color:#d6a5ff; font-size:12px; font-weight:400; white-space:nowrap; font-variant-numeric:tabular-nums; }
    ${R} .${KEY}-sub > .${KEY}-xp:not(:empty) + .${KEY}-count { margin-left:0; }
    ${R} .${KEY}-chips { display:none; }

    ${R} .${KEY}-items > .mon { display:flex!important; flex-direction:column!important; flex-wrap:nowrap!important; align-items:stretch!important; gap:4px!important; margin:0!important; padding:6px!important; min-width:0; }
    ${R} .${KEY}-items > .mon.dead { opacity:1; }
    ${R} [data-group="dead"] .mon.dead { opacity:.72; }
    ${R} .${KEY}-items > .mon > img { width:100%!important; height:auto!important; max-width:none!important; aspect-ratio:3/2; align-self:auto!important; object-fit:cover; object-position:50% 22%; border-radius:8px; }
    ${R}.${KEY}-nopics .${KEY}-items > .mon > img { display:none!important; }
    ${R} .${KEY}-col { display:contents!important; }
    ${R} .${KEY}-name { min-width:0; font-size:14px; line-height:1.25; }
    ${R} .${KEY}-name .pill, ${R} .${KEY}-name > .row { display:none!important; }
    ${R} .${KEY}-name.${KEY}-odd .pill { display:inline-block!important; }
    ${R} .${KEY}-name.${KEY}-odd > .row { display:flex!important; margin:0 0 2px!important; }
    ${R} .mon .bar { height:7px; margin:0!important; flex:none; }
    ${R} .${KEY}-native-hp { display:none!important; }
    ${R} .${KEY}-hp { font-size:12px; color:#b9bbd1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
    ${R} .mon .statrow { display:flex; flex-wrap:nowrap!important; gap:7px!important; margin:0!important; overflow:hidden; color:#b9bbd1; }
    ${R} .mon .statpill { flex:none; padding:0!important; gap:3px!important; border:0; background:none; box-shadow:none; transform:none; font-size:12px!important; }
    ${R} .mon .statpill .k { display:none; }
    ${R} .mon .statpill .icon { font-size:11px; }
    ${R} .mon .statpill .v { font-weight:400; }
    ${R} .mon .${KEY}-act { order:2; display:flex!important; flex-wrap:wrap; gap:6px!important; margin:auto 0 0!important; padding-top:4px; }
    ${R} .mon .${KEY}-act > a.btn, ${R} .mon .${KEY}-act > button { flex:1 1 0; display:block!important; min-width:0; min-height:0; margin:0!important; padding:8px 4px!important; font-size:13px; line-height:1.3; text-align:center; white-space:nowrap; }

    /* Desktop: five per row and the wave pages' card width. Before the phone rules: a phone on its side can be this wide. */
    @media (min-width:900px) {
      ${R} .${KEY}-items { grid-template-columns:repeat(5,minmax(0,1fr)); gap:14px; padding:12px; }
      ${R} .${KEY}-items > .mon { gap:6px!important; padding:10px!important; }
      ${R} .${KEY}-name { font-size:16px; }
      ${R} .mon .bar { height:9px; }
      ${R} .${KEY}-hp, ${R} .v-gddlt-summary, ${R} .v-gdtl-annotation, ${R} .v-gddl-message { font-size:14px; }
      ${R} .mon .statpill { font-size:14px!important; }
      ${R} .v-gddlt-summary, ${R} .v-gddlt-top { gap:6px; }
      ${R} .v-gddlt-icon { width:30px; height:30px; }
      ${R} .mon .${KEY}-act > a.btn, ${R} .mon .${KEY}-act > button { padding:9px 6px!important; font-size:14px; }
    }
    @media ${PHONE} {
      ${R} { margin:6px 0 8px; font-size:13px; }
      ${R} .${KEY}-ctl { gap:6px; margin-bottom:6px; }
      ${R} .${KEY}-ctl:not(.is-open) .${KEY}-f { display:none!important; }
      ${R} .${KEY}-more { display:block; }
      ${R} button { padding:8px 11px; }
      ${R} .${KEY}-tools { gap:6px; }
      ${R} .${KEY}-ctl > .${KEY}-pick { display:none; }
      /* The wave pages' type chips (Mobile Interface), same look. */
      ${R} .${KEY}-chips { flex:1 1 100%; min-width:0; display:flex; gap:6px; overflow-x:auto; overscroll-behavior-x:contain; -webkit-overflow-scrolling:touch; scrollbar-width:none; touch-action:manipulation; }
      ${R} .${KEY}-chips::-webkit-scrollbar { display:none; }
      ${R} .${KEY}-chips > button { flex:none; min-height:36px; padding:0 12px; border:1px solid rgba(255,255,255,.22); border-radius:18px; background:rgba(16,18,26,.92); color:#e6e9ff; font-weight:600; line-height:1; white-space:nowrap; }
      ${R} .${KEY}-chips > button > span { margin-left:5px; opacity:.7; font-variant-numeric:tabular-nums; }
      ${R} .${KEY}-chips > button.is-yes { border-color:#35d56e; background:#17442c; }
      ${R} .${KEY}-chips > button.is-no { border-color:#7d3640; background:#33181d; }
      ${R} .${KEY}-chips > button[aria-pressed="true"] { border-color:#e6e9ff; background:#e6e9ff; color:#10121a; }
      ${R} button.${KEY}-sub { min-height:38px; padding:5px 10px; }
      /* iPhones zoom the page into a list with text under 16px. So the real list lies unseen over a small label. */
      ${R} .${KEY}-pick { height:34px; border:1px solid #3a3c55; border-radius:10px; background:#121522; }
      ${R} .${KEY}-pick > span { display:block; padding:0 24px 0 10px; line-height:32px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      ${R} .${KEY}-pick > span::after { content:'▾'; position:absolute; right:9px; color:#b2bdd8; }
      ${R} .${KEY}-pick > select { position:absolute; inset:0; height:100%; opacity:0; font-size:16px; }
      ${R} .${KEY}-pick:focus-within { border-color:#ffd369; }
      ${R} .${KEY}-section { margin-top:6px; }
      ${R} .${KEY}-section > summary { min-height:38px; padding:6px 10px; }
      ${R} .${KEY}-items { gap:6px; padding:6px; }
      ${R} .${KEY}-items > .mon { gap:3px!important; padding:5px!important; }
      ${R} .${KEY}-name { font-size:12.5px; line-height:1.2; }
      ${R} .mon .bar { height:5px; }
      ${R} .${KEY}-hp, ${R} .v-gddlt-summary, ${R} .v-gdtl-annotation { font-size:11px; line-height:1.25; }
      ${R} .mon .statpill { font-size:11px!important; }
      ${R} .mon .statrow { gap:6px!important; }
      ${R} .v-gddlt-summary, ${R} .v-gddlt-top { gap:2px; }
      ${R} .v-gddlt-icon { width:19px; height:19px; }
      ${R} .mon .${KEY}-act { padding-top:2px; }
      ${R} .mon .${KEY}-act > a.btn, ${R} .mon .${KEY}-act > button { padding:8px 2px!important; font-size:12px; }
      ${R} .v-gddl-message { font-size:11px; }
    }
    /* Portrait: one row per monster. Picture | name, HP, stats, damage, icons | buttons one over the other. */
    @media (max-width:600px) {
      ${R} .${KEY}-items { grid-template-columns:minmax(0,1fr); }
      ${R} .${KEY}-items > .mon { display:grid!important; grid-template-columns:auto minmax(0,1fr) auto auto; gap:2px 0!important; align-items:center!important; align-content:center; padding:6px!important; }
      ${R} .${KEY}-items > .mon > img { grid-column:1; grid-row:1 / span 3; width:52px!important; height:52px!important; aspect-ratio:auto; margin-right:8px; }
      ${R} .${KEY}-name { grid-column:2 / 4; grid-row:1; font-size:13px; }
      ${R} .mon .bar { grid-column:2 / 4; grid-row:2; }
      ${R} .${KEY}-hp { grid-column:2; grid-row:3; }
      ${R} .mon .statrow { grid-column:3; grid-row:3; margin-left:8px!important; }
      ${R} .mon.dead .statrow { grid-column:2 / 4; margin-left:0!important; }
      ${R} .v-gdtl-annotation { grid-column:1 / 4; grid-row:4; }
      ${R} .v-gdtl-annotation .tl-text { display:flex; gap:8px; }
      ${R} .v-gdtl-loot { grid-column:1 / 4; grid-row:5; padding-top:3px; }
      ${R} .v-gddlt-summary { grid-column:1 / 4; grid-row:5; display:flex; flex-wrap:wrap; align-items:center; gap:3px 10px; padding-top:3px; }
      ${R} .v-gddlt-top { display:flex; flex-wrap:wrap; gap:0 10px; }
      ${R} .v-gddlt-damage, ${R} .v-gddlt-xp { gap:4px; }
      ${R} .mon .${KEY}-act { grid-column:4; grid-row:1 / span 5; align-self:center; flex-direction:column; flex-wrap:nowrap; width:76px; margin:0 0 0 8px!important; padding:0; }
      ${R} .mon .${KEY}-act > a.btn, ${R} .mon .${KEY}-act > button { flex:none; width:100%; padding:9px 2px!important; }
    }
    /* Portrait: the Loot All total under the heading, so long totals fit. */
    @media (max-width:600px) {
      ${R} .${KEY}-section[data-group="loot"] > summary { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:0 8px; }
      ${R} [data-group="loot"] > summary::before, ${R} [data-group="loot"] > summary > .${KEY}-count { grid-row:1 / span 2; align-self:center; }
      ${R} [data-group="loot"] > summary > .${KEY}-count { grid-column:3; }
      ${R} [data-group="loot"] > summary > .${KEY}-note { grid-column:2; grid-row:2; }
    }
    /* Landscape: a whole card fits between the bars. */
    @media (min-width:601px) and (orientation:landscape) and (max-height:500px) and (pointer:coarse) {
      ${R} .${KEY}-items { grid-template-columns:repeat(auto-fill,minmax(max(130px,18%),1fr)); }
      ${R} .${KEY}-items > .mon > img { aspect-ratio:2/1; }
      ${R} .mon .statrow { gap:4px!important; }
      ${R} .mon .statpill { gap:1px!important; font-size:10px!important; letter-spacing:-.2px; }
      ${R} .mon .statpill .icon { font-size:9px; }
      ${R} .v-gddlt-summary { grid-template-columns:minmax(0,1fr); font-size:10.5px; }
      ${R} .v-gddlt-damage > span { font-size:0; }
      ${R} .v-gddlt-damage > span::after { content:'DMG'; font-size:10.5px; }
    }
  `;
  document.head.append(style);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  const root = el('div');
  root.id = `${KEY}-root`;
  const ctl = el('div', `${KEY}-ctl`);
  const moreButton = el('button', `${KEY}-more`, 'Filters');
  const picturesButton = el('button', `${KEY}-f`, 'Hide pictures');
  const typePick = el('label', `${KEY}-pick`);
  const typeText = el('span');
  const typeSelect = el('select');
  typeSelect.setAttribute('aria-label', 'Monster');
  typePick.append(typeText, typeSelect);
  const tools = el('div', `${KEY}-tools`);
  tools.id = `${KEY}-tools`;   // Targeted Loot puts its item list here
  const resetButton = el('button', `${KEY}-f`, 'Reset view');
  resetButton.title = 'Clears the filters and folds the groups again';
  tools.append(moreButton, picturesButton, resetButton);
  const theseButton = el('button', `${KEY}-these`);
  // Phones show the same choice as chips; the phone styles decide which of the two is seen.
  const chips = el('div', `${KEY}-chips`);
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Monster');
  ctl.append(typePick, chips, tools);

  for (const [name, count] of [['', cards.length], ...typeCounts]) {
    const option = el('option', '', `${name || 'All monsters'} (${count})`);
    option.dataset.text = option.textContent;
    option.value = name;
    typeSelect.append(option);
    const chip = el('button', '', name || 'All');
    chip.dataset.type = name;
    chip.append(el('span', '', String(count)));
    chips.append(chip);
  }
  typePick.hidden = chips.hidden = typeCounts.size < 2;

  // The Tracker's status line sits under the filters.
  const trackerToolbar = document.getElementById('v-gddlt-toolbar');
  parent.insertBefore(root, trackerToolbar?.parentElement === parent ? trackerToolbar : cards[0]);
  if (trackerToolbar) {
    trackerToolbar.classList.add(`${KEY}-f`);
    ctl.append(trackerToolbar);
  }
  root.append(ctl);

  const sections = new Map();
  for (const group of groups) {
    const section = el('details', `${KEY}-section`);
    section.dataset.group = group.id;
    section.open = open[group.id];
    const summary = el('summary');
    const count = el('span', `${KEY}-count`);
    const note = el('span', `${KEY}-note`);
    summary.append(el('span', '', group.label), note, count);
    const items = el('div', `${KEY}-items`);
    section.append(summary, ...(group.id === 'loot' ? [theseButton] : []), items);
    section.addEventListener('toggle', () => {
      if (open[group.id] === section.open) return;
      open[group.id] = section.open;
      save();
    });
    root.append(section);
    sections.set(group.id, {section, items, count, note});
  }

  function matches(entry, group) {
    if (type && entry.name !== type) return false;
    // An item nothing here drops leaves the other groups alone: the choice is kept from floor to floor.
    return !lootTarget || drops.has(entry.id) || (group !== 'join' && !drops.size);
  }

  // Available to Join while a filter is on: [tone, words]. Loot tables still missing: no colour yet.
  function joinTone(ids) {
    if (!type && !lootTarget) return ['', ''];
    if (!ids.length) {
      const waiting = lootTarget && entries.some(e => unread.has(e.id) && (!type || e.name === type));
      return waiting ? ['', 'loot not read yet'] : ['none', 'none left'];
    }
    return lootTarget && ids.every(id => low.has(id)) ? ['warn', 'too little HP left'] : ['good', ''];
  }

  // Marks in the monster list for the picked item: drops it, doesn't, or not known yet (no mark).
  function markTypes() {
    for (const option of typeSelect.options) {
      const mine = entries.filter(e => e.name === option.value);
      const yes = !!lootTarget && mine.some(e => drops.has(e.id));
      const no = !!lootTarget && !!option.value && !yes && !mine.some(e => unread.has(e.id));
      const text = `${yes ? '✓ ' : no ? '✗ ' : ''}${option.dataset.text}`;
      if (option.textContent !== text) option.textContent = text;
      option.className = yes ? 'is-yes' : no ? 'is-no' : '';
      option.disabled = no;
    }
    for (const chip of chips.children) {
      const option = [...typeSelect.options].find(o => o.value === chip.dataset.type);
      chip.className = option.className;
      chip.disabled = option.disabled;
      chip.setAttribute('aria-pressed', String(chip.dataset.type === type));
    }
  }

  // The line above each monster's cards in a group. Folded lines hide their cards (v-gdmn-tuck).
  const subs = new Map();
  function subLine(group, name) {
    const key = `${group}|${name}`;
    if (!subs.has(key)) {
      const line = el('button', `${KEY}-sub`);
      line.dataset.name = name;
      line.append(el('span', '', name), el('span', `${KEY}-xp`), el('span', `${KEY}-count`));
      line.addEventListener('click', () => {
        if (!subOpen.delete(key)) subOpen.add(key);
        changed();
      });
      subs.set(key, line);
    }
    return subs.get(key);
  }

  // Expected EXP of some lootable monsters, from the Tracker's estimate on each card. Says how many are missing.
  const nf = new Intl.NumberFormat('en-US');
  function xpText(ids) {
    const known = ids.map(id => cardOf.get(id).dataset.gddltXp).filter(v => v !== undefined).map(Number);
    if (!known.length) return ids.length ? 'EXP not read yet' : '';
    const missing = ids.length - known.length;
    return `≈ ${nf.format(known.reduce((a, b) => a + b, 0))} EXP${missing ? ` (${missing} not read)` : ''}`;
  }
  const cardOf = new Map(entries.map(e => [e.id, e.card]));
  let lootAllIds = [];              // what the game's Loot All takes: this floor's whole Loot Available group
  const lineIds = new Map();        // monster's line in Loot Available -> its lootable ids on screen
  function paintXp() {
    const all = xpText(lootAllIds), {note} = sections.get('loot');
    note.textContent = all && `Loot All ${all}`;
    note.title = 'Expected EXP, added up from the cards. The payout may differ (bonuses, rounding).';
    for (const [line, ids] of lineIds) line.children[1].textContent = xpText(ids);
    if (!batch) theseButton.textContent = `🎁 Loot these ${lootIds.length} · ${xpText(lootIds)}`;
  }
  let xpTimer = 0;
  document.addEventListener('v-gddlt-xp', () => { if (!xpTimer) xpTimer = setTimeout(() => { xpTimer = 0; paintXp(); }, 100); });

  // Encounters "Loot these N" would claim: lootable, on screen, and not already tried on this page.
  let lootIds = [];
  function redraw() {
    const seen = Object.fromEntries(groups.map(g => [g.id, {total:0, shown:0}]));
    const lootable = [];
    lootIds = [];
    lineIds.clear();
    const joinIds = [];
    const members = Object.fromEntries(groups.map(g => [g.id, new Map()]));
    for (const entry of entries) {   // sorted by name, so each monster's cards stay together
      const names = members[classify(entry.card)];
      if (!names.has(entry.name)) names.set(entry.name, []);
      names.get(entry.name).push(entry);
    }
    for (const {id: group} of groups) {
      const names = members[group], tally = seen[group];
      const total = [...names.values()].reduce((n, list) => n + list.length, 0);
      // No lines when they'd sort nothing: one monster picked or present, or a single card of each.
      const split = !type && names.size > 1 && total > names.size;
      const order = [];
      for (const [name, list] of names) {
        const line = split ? subLine(group, name) : null;
        const folded = split && !subOpen.has(`${group}|${name}`);
        let shown = 0;
        const mine = [];
        if (line) order.push(line);
        if (line && group === 'loot') lineIds.set(line, mine);
        for (const entry of list) {
          const visible = matches(entry, group);
          order.push(entry.card);
          entry.card.classList.toggle(`${KEY}-off`, !visible);
          entry.card.classList.toggle(`${KEY}-tuck`, folded);
          if (visible) shown++;
          if (visible && group === 'join') joinIds.push(entry.id);
          if (group === 'loot' && !entry.card.classList.contains('v-gddl-tried')) {
            lootable.push(entry.id);
            if (visible) mine.push(entry.id);
            if (visible && !folded) lootIds.push(entry.id);
          }
        }
        tally.total += list.length;
        tally.shown += shown;
        if (line) {
          line.lastChild.textContent = shown === list.length ? String(shown) : `${shown} of ${list.length}`;
          line.setAttribute('aria-expanded', String(!folded));
          line.hidden = !shown;
        }
      }
      // Move a card only when it isn't in its place yet, so pictures and scrolling stay put.
      const {items} = sections.get(group);
      for (const node of [...items.children]) if (node.classList.contains(`${KEY}-sub`) && !order.includes(node)) node.remove();
      order.forEach((node, i) => { if (items.children[i] !== node) items.insertBefore(node, items.children[i] || null); });
    }
    const [tone, words] = joinTone(joinIds);
    const filtering = !!(type || lootTarget);
    for (const [id, view] of sections) {
      const {total, shown} = seen[id];
      view.count.textContent = shown === total ? String(total) : `${shown} of ${total}`;
      view.section.classList.toggle('is-empty', !shown);
      view.section.hidden = !total && !(id === 'join' && filtering);
      if (id === 'join') { view.section.dataset.tone = tone; view.note.textContent = words; }
    }
    picturesButton.setAttribute('aria-pressed', String(hidePictures));
    root.classList.toggle(`${KEY}-nopics`, hidePictures);
    markTypes();
    typeSelect.value = type;
    typeText.textContent = typeSelect.selectedOptions[0].textContent;
    moreButton.setAttribute('aria-expanded', String(filtersOpen));
    ctl.classList.toggle('is-open', filtersOpen);
    // All lootable monsters on screen: the game's own Loot All does that, so no second button.
    theseButton.hidden = !batch && (!lootIds.length || lootIds.length === lootable.length);
    theseButton.disabled = !!batch?.stopping;
    if (batch) theseButton.textContent = batch.stopping ? 'Stopping…' : `Looting ${batch.current} of ${batch.total} · tap to stop`;
    lootAllIds = lootable;
    paintXp();
    // Last: Targeted Loot marks its item list for this monster and answers with v-gdtl-filter.
    if (root.dataset.type !== type) {
      root.dataset.type = type;
      document.dispatchEvent(new CustomEvent('v-gdmn-type'));
    }
  }
  function changed() { save(); redraw(); }

  moreButton.addEventListener('click', () => { filtersOpen = !filtersOpen; redraw(); });
  typeSelect.addEventListener('change', () => { type = typeSelect.value; changed(); });
  chips.addEventListener('click', event => {
    const chip = event.target.closest('button');
    if (!chip) return;
    type = chip.dataset.type === type ? '' : chip.dataset.type;   // the chosen chip again: back to All
    changed();
  });
  picturesButton.addEventListener('click', () => { hidePictures = !hidePictures; changed(); });
  resetButton.addEventListener('click', () => {
    type = '';
    subOpen.clear();
    chips.scrollLeft = 0;
    hidePictures = false;
    for (const g of groups) { sections.get(g.id).section.open = open[g.id] = startOpen(g.id); }
    document.dispatchEvent(new CustomEvent('v-gdtl-clear'));
    changed();
  });
  theseButton.addEventListener('click', () => {
    if (batch) {
      batch.stopping = true;
      document.dispatchEvent(new CustomEvent('v-gddl-stop'));
      redraw();
    } else {
      document.dispatchEvent(new CustomEvent('v-gddl-batch', {detail:{instance, ids:[...lootIds]}}));
    }
  });
  // From Direct Loot: a row changed state, or a "Loot these N" run moved on (running:false = over).
  document.addEventListener('v-gddl-state', event => {
    const d = event.detail;
    if (!d || d.instance !== instance) return;
    if (d.running === true) batch = {current:d.current, total:d.total, stopping:batch?.stopping === true};
    else if (d.running === false) batch = null;
    redraw();
  });
  document.addEventListener('v-gdtl-filter', event => {
    const d = event.detail;
    if (!d || d.instance !== instance || d.hall !== hall || ![d.drops, d.unread, d.low].every(Array.isArray)) return;
    lootTarget = typeof d.selected === 'string' ? d.selected : '';
    [drops, unread, low] = [d.drops, d.unread, d.low].map(ids => new Set(ids));
    redraw();
  });

  for (const entry of entries) dress(entry.card, entry.name);
  redraw();
  const chosen = type && chips.querySelector('[aria-pressed="true"]');   // kept over a reload: bring it into view
  if (chosen) chips.scrollLeft = chosen.offsetLeft - chips.offsetLeft - 40;
  document.dispatchEvent(new CustomEvent('v-gdmn-ready', {detail:{instance, hall}}));
})();

// MODULE 4: Targeted Loot v0.4.0 (0.7.2: loot icons on monsters not joined; 0.7.0: marks in the item list for the picked monster; same saved catalog)
(() => {
  'use strict';
  const PREFIX = 'v-gdtl';
  const params = new URLSearchParams(location.search);
  const instance = params.get('instance_id');
  const hall = params.get('location_id');
  if (!/^\d+$/.test(instance || '') || !/^\d+$/.test(hall || '') || document.getElementById(PREFIX + '-root')) return;

  const VERSION = 1;
  const CACHE_KEY = PREFIX + '-catalog-v' + VERSION;
  const CHOICE_KEY = PREFIX + '-choice-v' + VERSION;
  const MAX_CONCURRENT = 2;
  const GAP_MS = 350;
  const TIMEOUT_MS = 15000;
  const MAX_TYPES = 100;
  const MAX_CACHE_BYTES = 750000;
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ');
  const fold = s => norm(s).toLocaleLowerCase();
  const num = s => { if (s == null || String(s).trim() === '') return null; const n = Number(String(s).replace(/,/g, '')); return Number.isFinite(n) ? n : null; };
  const fmt = n => n == null ? 'Unknown' : Math.round(n).toLocaleString();
  // v0.1.3: short numbers for the compact annotation ("10M", "3.2M", "950K").
  const short = n => {
    if (n == null) return '?';
    for (const [unit, suffix] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']]) {
      if (n >= unit) {
        const v = n / unit;
        return `${v.toFixed(v < 100 ? 1 : 0).replace(/\.0$/, '')}${suffix}`;
      }
    }
    return String(Math.round(n));
  };
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const scopedKey = `${location.hostname}|hall:${hall}`;

  function nameOf(card) {
    for (const pill of card.querySelectorAll('.pill')) {
      for (const parent of [pill.parentElement, pill.parentElement?.parentElement]) {
        if (!parent) continue;
        const text = [...parent.childNodes].filter(n => n.nodeType === Node.TEXT_NODE)
          .map(n => norm(n.textContent)).filter(Boolean).join(' ');
        if (text && !/^(joined|not joined|dead|looted|not looted)$/i.test(text)) return text;
      }
    }
    return null;
  }
  function hpOf(card) {
    const m = (card.textContent || '').match(/([\d,]+)\s*\/\s*([\d,]+)\s*HP\b/i);
    return m ? {current:num(m[1]), max:num(m[2])} : {current:null, max:null};
  }
  const encounters = [];
  const seen = new Set();
  for (const card of document.querySelectorAll('.mon')) {
    const a = card.querySelector('a[href*="battle.php"]');
    if (!a) continue;
    let url;
    try { url = new URL(a.href, location.href); } catch { continue; }
    const id = url.searchParams.get('dgmid');
    if (url.origin !== location.origin || !url.pathname.endsWith('/battle.php') ||
        url.searchParams.get('instance_id') !== instance || !/^\d+$/.test(id || '') || seen.has(id)) continue;
    seen.add(id);
    const name = nameOf(card);
    if (!name) continue;
    const pills = [...card.querySelectorAll('.pill')].map(p => fold(p.textContent));
    encounters.push({id, name, card, link:a, url:url.href, hp:hpOf(card),
      dead:card.classList.contains('dead') || pills.includes('dead'),
      joined:pills.includes('joined'), looted:pills.includes('looted')});
  }
  if (!encounters.length) return;

  // Cache by hall, monster name, and maximum HP.
  const fingerprint = e => `${scopedKey}|${fold(e.name)}|hp:${e.hp.max ?? 'unknown'}`;
  const groups = new Map();
  for (const e of encounters) {
    const key = fingerprint(e);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }

  let catalog = {};
  try {
    const stored = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    if (stored && stored.version === VERSION && stored.entries && typeof stored.entries === 'object' && !Array.isArray(stored.entries))
      catalog = stored.entries;
  } catch (e) { console.warn('[Targeted Loot] Cache unavailable', e); }
  const validItems = a => Array.isArray(a) && a.length <= 100 && a.every(x =>
    x && typeof x.name === 'string' && x.name.length <= 200 &&
    (x.threshold === null || (Number.isFinite(x.threshold) && x.threshold >= 0)) &&
    typeof x.chance === 'string');
  for (const [key, value] of Object.entries(catalog)) {
    if (!value || !validItems(value.items)) delete catalog[key];
  }
  function save() {
    try {
      const serialized = JSON.stringify({version:VERSION, entries:catalog});
      if (serialized.length <= MAX_CACHE_BYTES) localStorage.setItem(CACHE_KEY, serialized);
      else console.warn('[Targeted Loot] Cache size limit reached; newest data kept for this page only');
    } catch (e) { console.warn('[Targeted Loot] Unable to save catalog', e); }
  }

  const css = document.createElement('style');
  css.textContent = `
    #${PREFIX}-root{flex:2 1 260px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;min-width:0;font:13px system-ui,-apple-system,"Segoe UI",sans-serif}
    #${PREFIX}-root .v-gdmn-pick{flex:1 1 150px;min-width:0}
    #${PREFIX}-root .v-gdmn-pick > select{width:100%;min-width:0}
    #${PREFIX}-root .tl-note{flex:1 1 100%;color:#a7b3ce;font-size:12px}
    #${PREFIX}-root .tl-note:empty{display:none}
    .${PREFIX}-annotation{min-width:0;font:12px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}
    .${PREFIX}-annotation.tl-loose{flex:1 1 100%}
    .${PREFIX}-annotation .tl-item{display:flex;align-items:center;gap:5px;min-width:0}
    .${PREFIX}-annotation img{width:24px!important;height:24px!important;flex:0 0 24px;border-radius:5px!important;object-fit:contain}
    .${PREFIX}-annotation .tl-text{min-width:0;flex:1 1 auto}
    .${PREFIX}-annotation .tl-text > div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .${PREFIX}-annotation .tl-meta{color:#a9b6d3}
    .${PREFIX}-annotation .tl-good{color:#76df9c}
    .${PREFIX}-annotation .tl-bad{color:#ff8e93}
    .${PREFIX}-annotation .tl-warn{color:#ffd27a}
    .${PREFIX}-annotation .tl-assess{font-weight:700}
  `;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = PREFIX + '-root';
  const label = document.createElement('label'); label.textContent = '🎯 Target item'; label.htmlFor = PREFIX + '-select';
  const select = document.createElement('select'); select.id = PREFIX + '-select';
  const status = document.createElement('div'); status.className = 'tl-note'; status.setAttribute('role','status');
  const pick = document.createElement('div'); pick.className = 'v-gdmn-pick';   // looks: Monster Navigator
  const pickText = document.createElement('span'); pickText.hidden = !document.getElementById('v-gdmn-root');
  pick.append(pickText, select);
  root.append(label,pick,status);
  const tools = document.getElementById('v-gdmn-tools');
  if (tools) tools.prepend(root);
  else document.querySelector('.mon').before(root);

  function parseLoot(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const heading = [...doc.querySelectorAll('strong,h1,h2,h3,h4,h5,h6')]
      .find(el => /possible loot/i.test(el.textContent || ''));
    if (!heading) throw new Error('Possible Loot section missing');
    const section = heading.closest('.panel') || heading.parentElement;
    if (!section) throw new Error('Loot container missing');
    const cards = [...section.querySelectorAll('.loot-card')];
    if (!cards.length) throw new Error('No loot cards found (not cached)');
    return cards.map(el => {
      const name = norm(el.querySelector('.loot-name')?.textContent || el.querySelector('img')?.alt);
      const chips = [...el.querySelectorAll('.chip')].map(chip => norm(chip.textContent));
      const req = chips.find(s => /DMG\s*req\s*:/i.test(s)) || '';
      const drop = chips.find(s => /Drop\s*:/i.test(s)) || '';
      const threshold = num((req.match(/DMG\s*req\s*:\s*([\d,]+)/i) || [])[1]);
      const chance = (drop.match(/Drop\s*:\s*([\d.]+\s*%)/i) || [])[1] || 'Unknown';
      let image = null;
      const src = el.querySelector('img')?.getAttribute('src');
      if (src) {
        try { const u = new URL(src, location.origin + '/'); if (u.origin === location.origin && /^https?:$/.test(u.protocol)) image = u.href; }
        catch { /* Ignore malformed image URLs. */ }
      }
      return {name, threshold, chance, image};
    }).filter(x => x.name);
  }

  let generation = 0;
  let scanning = false;
  const controllers = new Set();
  let nextRequest = 0;
  function cancel() {
    generation++;
    scanning = false;
    for (const c of controllers) c.abort();
    controllers.clear();
  }
  document.addEventListener('v-gdtl-stop', () => { if (scanning) { cancel(); status.textContent = 'Loot tables: stopped'; update(); } });

  function allKnownItems() {
    const items = new Map();
    for (const [key, members] of groups) {
      const data = catalog[key];
      if (!data) continue;
      for (const item of data.items) {
        const id = fold(item.name);
        if (!items.has(id)) items.set(id,{name:item.name, ids:new Set()});
        for (const e of members) items.get(id).ids.add(e.id);
      }
    }
    return [...items.entries()].sort((a,b) => a[1].name.localeCompare(b[1].name));
  }
  let selected = '';
  try { selected = localStorage.getItem(CHOICE_KEY) || ''; } catch {}

  // v0.1.3: place the annotation inside the card's content column (the card child that
  // holds the battle link), just above the row with Fight/View. Fallback: a full-width
  // row at the end of the card.
  function placeAnnotation(e, box) {
    const card = e.card;
    const link = e.link.isConnected && card.contains(e.link) ? e.link : card.querySelector('a[href*="battle.php"]');
    let column = link;
    while (column && column.parentElement && column.parentElement !== card) column = column.parentElement;
    if (link && column && column !== link && column.parentElement === card) {
      let actions = link;
      while (actions.parentElement && actions.parentElement !== column) actions = actions.parentElement;
      box.classList.remove('tl-loose');
      if (box.parentElement !== column || box.nextElementSibling !== actions) column.insertBefore(box, actions);
      return;
    }
    box.classList.add('tl-loose');
    if (box.parentElement !== card) card.append(box);
  }

  // 0.7.2: the monster type's loot on a card you haven't joined, in the Tracker's icon style. A green frame stays
  // reserved for joined monsters (requirement met). Redrawn only when the table was read again.
  function renderLoot(e, table, dead) {
    let box = e.card.querySelector(`.${PREFIX}-loot`);
    if (!table) { box?.remove(); return; }
    if (box?.dataset.read === String(table.savedAt)) return;
    if (!box) {
      box = document.createElement('div');
      box.className = `${PREFIX}-loot v-gddlt-icons`;
      placeAnnotation(e, box);
    }
    box.dataset.read = String(table.savedAt);
    box.replaceChildren(...table.items.map(item => {
      const short = !dead && e.hp.current != null && item.threshold != null && e.hp.current < item.threshold;
      const icon = document.createElement('span');
      icon.className = `v-gddlt-icon${short ? ' locked' : ''}`;
      icon.title = [item.name, `DMG required: ${fmt(item.threshold)}`, `Drop chance: ${item.chance}`,
        dead ? 'Dead, you did not join' : `HP left: ${fmt(e.hp.current)}${short ? ' (too little for this item)' : ''}`].join('\n');
      icon.setAttribute('role', 'img');
      icon.setAttribute('aria-label', icon.title.replace(/\n/g, ', '));
      let src = '';
      try { const u = new URL(item.image || '', location.href); if (item.image && u.origin === location.origin && /^https?:$/.test(u.protocol)) src = u.href; } catch {}
      if (src) {
        const img = document.createElement('img');
        img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        icon.append(img);
      } else icon.textContent = '?';
      return icon;
    }));
  }

  function assess(e, item) {
    if (e.hp.current == null || item.threshold == null)
      return {cls:'', text:'⚪ HP or requirement unknown'};
    if (e.hp.current < item.threshold)
      return {cls:'tl-bad', text:`🔴 only ${short(e.hp.current)} HP left`};
    const pct = e.hp.current > 0 ? 100 * item.threshold / e.hp.current : 0;
    return pct > 50
      ? {cls:'tl-warn', text:`needs ${pct.toFixed(0)}% of HP`}
      : {cls:'tl-good', text:`needs ${pct.toFixed(0)}% of HP`};
  }

  function renderAnnotation(e, items) {
    let box = e.card.querySelector('.' + PREFIX + '-annotation');
    if (!items.length) { box?.remove(); return; }
    if (!box) {
      box = document.createElement('div'); box.className = PREFIX + '-annotation';
    }
    placeAnnotation(e, box);
    box.replaceChildren();
    for (const item of items) {
      const row = document.createElement('div'); row.className = 'tl-item';
      if (item.image) {
        try {
          const url = new URL(item.image,location.href);
          if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
            const img = document.createElement('img'); img.src = url.href; img.alt = '';
            row.append(img);
          }
        } catch {}
      }
      const info = document.createElement('div');
      info.className = 'tl-text';
      const summary = document.createElement('div');
      summary.className = 'tl-meta';
      summary.textContent = `${item.threshold == null ? '?' : short(item.threshold)} DMG · ${item.chance}`;
      const result = assess(e, item);
      const assessment = document.createElement('div');
      assessment.className = `tl-assess ${result.cls}`.trim();
      assessment.textContent = result.text;
      info.append(summary, assessment);
      row.append(info);
      row.title = `${item.name}\n${fmt(item.threshold)} DMG required · ${item.chance} drop\n` +
        `HP left: ${fmt(e.hp.current)}\n${result.text}`;
      box.append(row);
    }
    box.title = 'HP feasibility only: assumes zero prior damage. Other players, damage rate, and battle rules may prevent reaching the threshold. Listed drop chance is not guaranteed.';
  }
  function update() {
    const items = allKnownItems();
    select.replaceChildren();
    const option = (value,text) => {
      const el = document.createElement('option'); el.value=value; el.textContent=text; select.append(el);
    };
    // Marks for the monster picked in the Monster Navigator, once all its loot tables are read.
    const type = document.getElementById('v-gdmn-root')?.dataset.type || '';
    const mine = type ? encounters.filter(e => e.name === type) : [];
    const known = mine.length > 0 && mine.every(e => catalog[fingerprint(e)]);
    option('',`All loot (${items.length} items)`);
    for (const [id,info] of items) {
      const yes = known && mine.some(e => info.ids.has(e.id));
      option(id,`${!known ? '' : yes ? '✓ ' : '✗ '}${info.name} (${info.ids.size} encounters)`);
      const added = select.options[select.options.length - 1];
      added.className = !known ? '' : yes ? 'is-yes' : 'is-no';
      added.disabled = known && !yes;
    }
    if (selected && !items.some(([id]) => id === selected))
      option(selected,`Unavailable in this hall: ${selected}`);
    select.value = selected;
    pickText.textContent = select.selectedOptions[0]?.textContent || '';
    const drops = [], unread = [], low = [];
    for (const e of encounters) {
      const pills = [...e.card.querySelectorAll('.pill')].map(p=>fold(p.textContent));
      const dead = e.card.classList.contains('dead') || pills.includes('dead');
      const fight = !dead &&
        pills.includes('not joined') &&
        !pills.some(p=>/ineligible|locked|unavailable|cannot join/.test(p));
      const table = catalog[fingerprint(e)];
      const loot = table?.items || [];
      const matches = selected ? loot.filter(item => fold(item.name) === selected) : [];
      if (!pills.includes('joined')) renderLoot(e, table, dead);
      renderAnnotation(e, fight ? matches : []);
      if (!table) unread.push(e.id);
      if (matches.length) drops.push(e.id);
      if (matches.length && matches.every(item => assess(e, item).cls === 'tl-bad')) low.push(e.id);
    }
    document.dispatchEvent(new CustomEvent('v-gdtl-filter', {
      detail:{instance,hall,selected,drops,unread,low}
    }));
  }
  select.addEventListener('change', () => {
    selected = select.value;
    try { localStorage.setItem(CHOICE_KEY,selected); } catch {}
    update();
  });
  document.addEventListener('v-gdmn-type', update);
  document.addEventListener('v-gdtl-clear', () => {
    if (!selected) return;
    selected = '';
    try { localStorage.setItem(CHOICE_KEY,''); } catch {}
    update();
  });

  async function discover(force = false) {
    if (scanning) return;
    const missing = [...groups].filter(([key]) => force || !catalog[key]);
    if (!missing.length) { update(); return; }
    if (groups.size > MAX_TYPES) { status.textContent = `Safety limit: ${groups.size} monster types; maximum ${MAX_TYPES}.`; return; }
    scanning = true;
    const token = ++generation;
    let index = 0, done = 0, errors = 0;
    const worker = async () => {
      while (token === generation && index < missing.length) {
        const [key, members] = missing[index++];
        const representative = members[0];
        const wait = Math.max(0, nextRequest - Date.now());
        nextRequest = Math.max(Date.now(), nextRequest) + GAP_MS;
        if (wait) await sleep(wait);
        if (token !== generation) return;
        const controller = new AbortController(); controllers.add(controller);
        const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
          const response = await fetch(representative.url, {method:'GET', credentials:'same-origin', redirect:'follow', signal:controller.signal, cache:'no-store'});
          const finalURL = new URL(response.url || representative.url, location.href);   // 0.4.5
          if (!response.ok || finalURL.origin !== location.origin || !finalURL.pathname.endsWith('/battle.php')) throw new Error('Unexpected battle response');
          const html = await response.text();
          if (token !== generation) return;
          const items = parseLoot(html);
          catalog[key] = {items, savedAt:Date.now()};
          save();
        } catch (error) {
          if (token !== generation) return;
          errors++;
          console.warn('[Targeted Loot] Discovery failed for', representative.name, error);
        } finally { clearTimeout(timeout); controllers.delete(controller); }
        if (token !== generation) return;
        done++;
        status.textContent = `Reading loot tables: ${done} of ${missing.length} monster types`;
        update();
      }
    };
    try {
      await Promise.all(Array.from({length:Math.min(MAX_CONCURRENT,missing.length)}, () => worker()));
      if (token === generation) status.textContent = errors ? `Loot tables: ${errors} of ${missing.length} couldn’t be read. Refresh tries again.` : '';
    } finally {
      if (token === generation) { scanning = false; update(); }
    }
  }
  document.addEventListener('v-gdtl-refresh', () => discover(true));
  update();
  discover(false);
})();

// MODULE 5: Page layout v0.1.0 (0.6.0). Styles and pop-ups only, sends nothing. The game's side column (Location / Party,
// Guild Damage) stays where it is in the page, unmoved: each panel is hidden until its button shows it as a pop-up.
(() => {
  'use strict';
  const KEY = 'v-gdpl';
  const banner = document.querySelector('img.loc-banner');
  const grid = banner?.closest('.grid');
  const row = document.getElementById('lootAllBtn')?.parentElement || banner?.closest('.panel')?.querySelector('.row');
  if (!grid || !row || document.getElementById(`${KEY}-style`)) return;

  const column = [...grid.children].find(n => !n.contains(banner));
  const panels = [...(column?.children || [])].map(node => {
    const heading = node.querySelector('.h')?.textContent || '';
    const label = /location\s*\/\s*party/i.test(heading) ? ['📊 ', 'Location / ', 'Party'] : /guild damage/i.test(heading) ? ['🏅 ', 'Guild ', 'Damage'] : null;
    return {node, heading:heading.trim(), label};
  });
  // Anything unknown in that column (the game changed it): leave the page as the game draws it.
  if (!panels.length || panels.some(p => !p.label)) return;

  const style = document.createElement('style');
  style.id = `${KEY}-style`;
  // The panel rules start at the column, so another script's copy of a panel (the Dagorath Transform's drawer) still shows.
  const OPEN = `.${KEY}-side > .${KEY}-panel.is-open`;
  style.textContent = `
    .${KEY}-grid { grid-template-columns:minmax(0,1fr)!important; }
    .${KEY}-side { display:contents!important; }
    .${KEY}-side > .${KEY}-panel { display:none; }
    button.${KEY}-button { font:inherit; font-size:14px; }
    .${KEY}-shade { position:fixed; inset:0; z-index:10070; background:rgba(0,0,0,.55); }
    ${OPEN} { display:block; position:fixed; z-index:10071; top:50%; left:50%; transform:translate(-50%,-50%); box-sizing:border-box;
      width:min(420px,calc(100vw - 24px)); max-height:86vh; max-height:86dvh; margin:0!important; overflow:auto; overscroll-behavior:contain; box-shadow:0 12px 40px rgba(0,0,0,.6); outline:none; }
    ${OPEN} .h { padding-right:36px; }
    /* The Mobile Interface shows the top 3 with a "Show all" button; in the pop-up there is room for all ten. */
    ${OPEN} .lb-row.lb-row { display:flex!important; }
    ${OPEN} .vmi-gd-lbbtn { display:none!important; }
    .${KEY}-close { display:none; }
    ${OPEN} > .${KEY}-close { all:unset; box-sizing:border-box; position:absolute; top:6px; right:6px; width:36px; height:36px; line-height:36px; text-align:center; font-size:20px; color:#b9bbd1; cursor:pointer; }
    ${OPEN} > .${KEY}-close:focus-visible { outline:2px solid #ffd369; border-radius:8px; }
    @media (min-width:900px) {
      .${KEY}-wrap { max-width:1406px!important; }
      .${KEY}-grid img.loc-banner { height:clamp(180px,34vh,340px); aspect-ratio:auto; object-position:50% 45%; }
    }
    @media (max-width: 600px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse) {
      .${KEY}-row { gap:6px!important; }
      .${KEY}-button > span { display:none; }
      .${KEY}-row .btn { font-size:12px!important; padding:7px 9px!important; }
      ${OPEN} .lb-row { padding:4px 8px!important; margin:3px 0!important; font-size:12px; }
    }
  `;
  document.head.append(style);
  grid.classList.add(`${KEY}-grid`);
  column.classList.add(`${KEY}-side`);
  grid.closest('.wrap')?.classList.add(`${KEY}-wrap`);
  row.classList.add(`${KEY}-row`);

  let shown = null;
  const shade = document.createElement('div');
  shade.className = `${KEY}-shade`;
  function close() {
    if (!shown) return;
    shown.node.classList.remove('is-open');
    shown.button.setAttribute('aria-expanded', 'false');
    shown.button.focus({preventScroll:true});
    shade.remove();
    shown = null;
  }
  shade.addEventListener('click', close);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });

  for (const panel of panels) {
    const {node, heading, label} = panel;
    node.classList.add(`${KEY}-panel`);
    node.tabIndex = -1;
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-label', heading);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = `${KEY}-close`;
    x.textContent = '×';
    x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', close);
    node.append(x);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn ${KEY}-button`;
    const long = document.createElement('span');   // left out on phones, so the row stays on one line
    long.textContent = label[1];
    button.append(label[0], long, label[2]);
    button.setAttribute('aria-label', heading);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      close();
      shown = panel;
      node.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      document.body.append(shade);
      node.focus({preventScroll:true});
    });
    panel.button = button;
    row.append(button);
  }
})();

// MODULE 6: Hidden-suite notice v0.1.0 (0.4.5). Display only, sends nothing.
// Another script's dungeon layout (e.g. the Dagorath Transform) can hide the game's
// monster list with display:none. The Tracker toolbar, Navigator, Collect Loot and
// Targeted Loot all live inside that list, so they vanish with it. Say so once.
(() => {
  'use strict';
  const ID = 'v-gdds-hidden-note';
  const CHECKS_MS = [500, 1500, 3000, 6000, 12000];
  let dismissed = false;

  const toolbar = () => document.getElementById('v-gdmn-root') || document.getElementById('v-gddlt-toolbar')   /* the line folds away on phones */;
  const hidden = node => !!node && node.isConnected && node.getClientRects().length === 0;

  function outermostHidden(node) {
    let found = null;
    for (let n = node.parentElement; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).display === 'none') found = n;
    }
    return found;
  }

  function check() {
    const bar = toolbar();
    const note = document.getElementById(ID);
    if (!hidden(bar) || dismissed) { note?.remove(); return; }
    if (note) return;
    const layout = document.querySelector('.dgt-group-wrapper');
    const anchor = layout && !hidden(layout) ? layout : outermostHidden(bar);
    if (!anchor?.parentElement) return;
    const box = document.createElement('div');
    box.id = ID;
    box.setAttribute('role', 'status');
    box.style.cssText = 'display:flex;gap:8px;align-items:flex-start;margin:8px 0;padding:8px 10px;border:1px solid #6b5a2a;' +
      'border-radius:8px;background:#221d10;color:#f1d98a;font:13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;';
    const text = document.createElement('span');
    text.style.flex = '1';
    text.textContent = layout
      ? 'Guild Dungeon Suite is hidden: the Dagorath Transform layout hides the game’s monster list, where the suite lives (tracker, Collect Loot, Navigator, Targeted Loot). Turn that layout off to use the suite.'
      : 'Guild Dungeon Suite is hidden: another script hides the game’s monster list, where the suite lives.';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.title = 'Close for this page';
    close.style.cssText = 'all:unset;cursor:pointer;padding:0 4px;font-size:16px;line-height:1;';
    close.addEventListener('click', () => { dismissed = true; box.remove(); });
    box.append(text, close);
    anchor.parentElement.insertBefore(box, anchor);
  }

  CHECKS_MS.forEach(ms => setTimeout(check, ms));
})();
