
// ==UserScript==
// @name         Veyra | Guild Dungeon Suite
// @namespace    https://veyragame.com/
// @version      0.4.5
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
// Execution order: Tracker -> Direct Loot -> Navigator -> Targeted Loot.
// Keep existing localStorage and sessionStorage keys for migration.
// Do not enable the three legacy scripts alongside this suite.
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

// MODULE 1: Damage & Loot Tracker v0.2.4 (exact EXP cap from #yourStats data, EXP rounds down)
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
         flex-wrap:wrap;
         align-items:center;
         gap:7px;
         margin:8px 0 12px;
         padding:8px 10px;
         border:1px solid #35405b;
         border-radius:9px;
         background:#181d2c;
         color:#e6ebfa;
         font:11px/1.45 Arial,sans-serif;
       }

       #${KEY}-toolbar .${KEY}-title {
         font-weight:800;
         white-space:nowrap;
       }

       #${KEY}-toolbar .${KEY}-status {
         flex:1 1 125px;
         color:#b1bcdb;
       }

       #${KEY}-toolbar button {
         border:1px solid #495876;
         border-radius:6px;
         background:#2a344f;
         color:#f1f5ff;
         font:inherit;
         padding:5px 9px;
         cursor:pointer;
         margin:0;
         box-shadow:none;
       }

       #${KEY}-toolbar button:disabled {
         opacity:.4;
         cursor:default;
       }

       .mon.${KEY}-enhanced {
         display:grid !important;
         grid-template-columns:36px minmax(0, 1fr) minmax(148px, 42%);
         align-items:stretch !important;
         column-gap:8px !important;
         row-gap:0 !important;
         box-sizing:border-box;
       }

       .mon.${KEY}-enhanced > .${KEY}-portrait {
         grid-column:1;
         grid-row:1;
         min-width:0;
         max-width:100%;
         align-self:center;
       }

       .mon.${KEY}-enhanced > .${KEY}-native {
         grid-column:2;
         grid-row:1;
         min-width:0 !important;
         width:100%;
         display:flex;
         flex-direction:column;
         align-self:stretch;
       }

       .mon.${KEY}-enhanced > .${KEY}-summary {
         grid-column:3;
         grid-row:1;
         min-width:0;
         align-self:stretch;
       }

       .${KEY}-native .${KEY}-native-actions {
         margin-top:auto !important;
         padding-top:7px;
       }

       .${KEY}-native .hp-bar,
       .${KEY}-native .hpbar,
       .${KEY}-native .hp-track,
       .${KEY}-native .health-bar,
       .${KEY}-native .hp-wrap,
       .${KEY}-native .progress {
         max-width:190px !important;
       }

       .${KEY}-summary {
         box-sizing:border-box;
         display:flex;
         flex-direction:column;
         gap:12px;
         padding:0 0 0 10px;
         border-left:1px solid #39425b;
         font:11px/1.35 Arial,sans-serif;
         color:#dce1f1;
       }

       .${KEY}-top {
         display:flex;
         flex-direction:column;
         gap:10px;
       }

       .${KEY}-damage {
         border:1px solid #31845d;
         border-radius:6px;
         padding:6px 8px;
         text-align:center;
         font-size:11px;
         font-weight:800;
         background:#153a30;
         color:#9bf3be;
         font-variant-numeric:tabular-nums;
         overflow-wrap:anywhere;
         white-space:nowrap;
       }

       .${KEY}-damage.is-zero {
         background:#2a2d3c;
         border-color:#565c6b;
         color:#cbd1dc;
       }

       .${KEY}-xp {
         display:flex;
         align-items:center;
         justify-content:center;
         gap:6px;
         padding:6px 8px;
         text-align:center;

         border-radius:7px;
         border:1px solid #685087;
         background:linear-gradient(125deg, rgba(103,56,148,.22), rgba(54,35,84,.24));
         font-size:11px;
         font-weight:800;
         font-variant-numeric:tabular-nums;
         white-space:nowrap;
       }

       .${KEY}-xp-label {
         color:#d6a5ff;
         font-size:11px;
         font-weight:800;
       }

       .${KEY}-xp-value {
         color:#ffffff;
         font-size:11px;
         font-weight:800;
       }

       .${KEY}-message {
         font-size:10px;
         color:#aeb9d8;
         overflow-wrap:anywhere;
       }

       .${KEY}-error {
         color:#ffc0c0;
       }

       .${KEY}-loot {
         margin-top:auto;
         padding-top:10px;
         border-top:1px solid rgba(81,87,120,.55);
         display:flex;
         flex-direction:column;
         align-items:flex-end;
         gap:8px;
         min-width:0;
       }

       .${KEY}-count {
         color:#b4c4e6;
         font-size:10px;
         text-align:right;
         line-height:1.2;
       }

       .${KEY}-icons {
         display:flex;
         flex-wrap:wrap;
         justify-content:flex-end;
         align-items:center;
         gap:4px;
         min-width:0;
         max-width:100%;
       }

       .${KEY}-icon {
         display:inline-flex;
         align-items:center;
         justify-content:center;
         width:28px;
         height:28px;
         box-sizing:border-box;
         flex:0 0 28px;
         position:relative;
         border:1px solid #46516d;
         border-radius:6px;
         background:#141b29;
         overflow:hidden;
       }

       .${KEY}-icon img {
         width:100%;
         height:100%;
         object-fit:cover;
         display:block;
       }

       .${KEY}-icon.met {
         border-color:#35d56e;
         box-shadow:0 0 0 1px rgba(32,153,80,.35);
       }

       .${KEY}-icon.locked {
         border-color:#5a6276;
       }

       .${KEY}-icon.locked img {
         filter:grayscale(1) brightness(.55);
         opacity:.75;
       }

       .${KEY}-icon.unknown {
         border-style:dashed;
       }

       @media (max-width:600px) {
         .mon.${KEY}-enhanced {
           grid-template-columns:36px minmax(0,1fr);
           row-gap:9px !important;
         }

         .mon.${KEY}-enhanced > .${KEY}-summary {
           grid-column:1 / -1;
           grid-row:2;
           border-left:0;
           border-top:1px solid #39425b;
           padding:8px 0 0;
           gap:6px;
         }

         .${KEY}-native .${KEY}-native-actions {
           margin-top:0 !important;
         }

         /* v0.2.3: MY DMG and Expected EXP side by side instead of two stacked bars. */
         .${KEY}-top {
           flex-direction:row;
           gap:6px;
         }

         .${KEY}-top > * {
           flex:1 1 0;
           min-width:0;
           padding:5px 6px;
           overflow:hidden;
           text-overflow:ellipsis;
         }

         /* v0.2.3: "n/m thresholds met" on the same line as the icons. */
         .${KEY}-loot {
           margin-top:0;
           padding-top:6px;
           flex-direction:row;
           align-items:center;
           justify-content:space-between;
           gap:6px;
         }

         .${KEY}-count {
           text-align:left;
           flex:0 0 auto;
         }

         .${KEY}-icons {
           flex-wrap:nowrap;
           overflow-x:auto;
           scrollbar-width:none;
           gap:3px;
         }

         .${KEY}-icons::-webkit-scrollbar {
           display:none;
         }

         .${KEY}-icon {
           width:24px;
           height:24px;
           flex-basis:24px;
         }

         .${KEY}-xp {
           gap:4px;
         }
       }
     `;
     document.head.append(style);
   }

   function panels(entry) {
     if (entry.summary) return entry;

     entry.card.classList.add(`${KEY}-enhanced`);
     entry.native.classList.add(`${KEY}-native`);
     if (entry.portrait) entry.portrait.classList.add(`${KEY}-portrait`);

     const actionBlock = entry.link.parentElement;
     if (actionBlock && entry.native.contains(actionBlock)) {
       actionBlock.classList.add(`${KEY}-native-actions`);
     }

     entry.summary = el('div', `${KEY}-summary`);
     entry.top = el('div', `${KEY}-top`);
     entry.loot = el('div', `${KEY}-loot`);

     entry.top.append(el('span', `${KEY}-message`, 'MY DMG · queued'));
     entry.summary.append(entry.top, entry.loot);
     entry.card.append(entry.summary);

     return entry;
   }

   function message(entry, text, error = false) {
     panels(entry);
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
       `${KEY}-damage${report.damage === 0 ? ' is-zero' : ''}`,
       report.damage === null ? 'MY DMG —' : `MY DMG ${fmt.format(report.damage)}`
     );
     damage.title = 'Personal damage recorded for this encounter';
     entry.top.append(damage);

     const xp = estimatedBaseXp(entry, report);
     const xpPanel = el('div', `${KEY}-xp`);

     const xpLabel = el('span', `${KEY}-xp-label`, 'Expected EXP:');
     const xpValue = el('span', `${KEY}-xp-value`, xp ? `≈ ${fmt.format(xp.value)}` : '—');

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

     const count = el(
       'span',
       `${KEY}-count`,
       !report.items.length
         ? 'No loot entries'
         : known === report.items.length
           ? `${met}/${report.items.length} thresholds met`
           : `${report.items.filter(i => i.siteState === 'unlocked').length}/${report.items.length} game-unlocked`
     );

     count.title = 'Meeting an item threshold only unlocks its drop chance; it does not guarantee a drop.';

     entry.loot.replaceChildren(count, icons);
   }

   function installToolbar() {
     const bar = el('div');
     bar.id = `${KEY}-toolbar`;

     bar.append(el('strong', `${KEY}-title`, 'Guild Dungeon Suite v0.4.5'));

     statusEl = el('span', `${KEY}-status`, `${joined.length}/${allCards.length} joined`);
     statusEl.setAttribute('role', 'status');
     bar.append(statusEl);

     refreshButton = el('button', '', 'Refresh');
     refreshButton.type = 'button';
     refreshButton.addEventListener('click', () => scan(true));
     bar.append(refreshButton);

     stopButton = el('button', '', 'Stop');
     stopButton.type = 'button';
     stopButton.addEventListener('click', stop);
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
       message(entry, 'MY DMG · queued');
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
         message(entry, 'MY DMG · loading…');

         try {
           await fetchOne(entry, force, token);
         } catch (e) {
           if (token !== scanId) return;
           failed++;
           message(entry, `MY DMG · unavailable (${e.message})`, true);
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

 // MODULE 2: Direct Loot v0.2.1 (also reads EXP/gold from a nested `rewards` reply; independent module, shared installation)
 (() => {
   'use strict';
   const KEY = 'v-gddl';
   const instanceId = new URLSearchParams(location.search).get('instance_id');
   if (!/^\d+$/.test(instanceId || '')) return;
   const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
   const style = document.createElement('style');
   style.textContent = `
     .${KEY}-button {display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 11px;margin-left:7px;border:1px solid #80652f;border-radius:9px;background:#302819;color:#f2d591;font:700 12px system-ui,sans-serif;cursor:pointer;vertical-align:middle}
     .${KEY}-button:hover:not(:disabled) {background:#44351d;border-color:#c59b48}
     .${KEY}-button:disabled {opacity:.65;cursor:default}
     .${KEY}-message {display:block;margin-top:7px;font:12px system-ui,sans-serif;color:#b9bbd1}
     .${KEY}-message[data-error="true"] {color:#ffaaa5}
   `;
   document.head.appendChild(style);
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
     return {summary:{processed:1,exp,gold},items,note:String(data.note || '').trim(),plainMessage};
   }

   function openRewardModal(rewards) {
     const modal = document.getElementById('lootAllModal');
     if (!modal || typeof window.openLootAllModal !== 'function' ||
         typeof window.closeLootAllModal !== 'function') return false;
     window.openLootAllModal({
       processed:1, exp:rewards.summary.exp ?? 0, gold:rewards.summary.gold ?? 0
     }, rewards.items, rewards.note);
     const summary = document.getElementById('lootAllSummary');
     if (summary) {
       const chips = summary.querySelectorAll('.loot-chip');
       if (chips.length >= 4) {
         const nf = new Intl.NumberFormat();
         chips[0].textContent = 'Monsters: 1';
         chips[1].textContent = rewards.summary.exp === null ? 'EXP: —' : `EXP: ${nf.format(rewards.summary.exp)}`;
         chips[2].textContent = rewards.summary.gold === null ? 'Gold: —' : `Gold: ${nf.format(rewards.summary.gold)}`;
         chips[3].textContent = `Items: ${nf.format(rewards.items.length)}`;
       }
     }
     try { window.eval('lootAllReloadOnClose = true'); } catch {}
     const closeButton = modal.querySelector('.lootall-actions button');
     if (closeButton && !closeButton.dataset.vGddlReload) {
       closeButton.dataset.vGddlReload = '1';
       closeButton.addEventListener('click', () => location.reload());
     }
     return true;
   }

   function showSuccess(entry, button, status, data) {
     button.textContent = '✓ Loot Claimed';
     button.disabled = true;
     const pill = [...entry.card.querySelectorAll('.pill')]
       .find(el => clean(el.textContent) === 'not looted');
     if (pill) {
       pill.textContent = 'looted';
       pill.classList.remove('pill-warn');
       pill.removeAttribute('title');
     }
     const rewards = normalizeRewards(data);
     message(status, 'Loot claimed. Close the reward dialog to refresh the dungeon.');
     if (!openRewardModal(rewards)) {
       message(status, 'Loot claimed successfully. Refresh the page to update rewards.', true);
       button.textContent = '✓ Claimed — Refresh';
       button.disabled = false;
       button.addEventListener('click', () => location.reload(), {once:true});
     }
   }

   async function claim(entry, button, status) {
     const id = entry.dgmid;
     if (inFlight.has(id) || attempted.has(id)) return;
     inFlight.add(id);
     button.disabled = true;
     button.textContent = 'Verifying...';
     message(status, 'Checking native battle eligibility...');
     try {
       const userId = await inspectBattle(entry);
       if (!getEncounter(entry.card)) throw new Error('Encounter is no longer marked lootable.');
       const body = new URLSearchParams();
       body.set('instance_id', instanceId);
       body.set('dgmid', id);
       body.set('user_id', userId);
       button.textContent = 'Claiming...';
       message(status, 'Submitting individual loot claim...');
       attempted.add(id);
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
       showSuccess(entry, button, status, data);
     } catch (error) {
       const submitted = attempted.has(id);
       button.textContent = submitted ? '⚠ Check Loot' : '🎁 Collect Loot';
       button.disabled = submitted;
       message(status, `${error.message} ${submitted ?
         'Open View to verify the result. No automatic retry.' : 'No claim was submitted.'}`, true);
       if (!submitted) button.disabled = false;
     } finally { inFlight.delete(id); }
   }

   let installed = 0;
   document.querySelectorAll('.mon').forEach(card => {
     const entry = getEncounter(card);
     if (!entry || card.querySelector(`.${KEY}-button`)) return;
     const button = document.createElement('button');
     button.type = 'button';
     button.className = `${KEY}-button`;
     button.textContent = '🎁 Collect Loot';
     button.title = 'Claim loot from this encounter only';
     const status = document.createElement('span');
     status.className = `${KEY}-message`;
     status.setAttribute('role', 'status');
     status.setAttribute('aria-live', 'polite');
     entry.link.insertAdjacentElement('afterend', button);
     button.insertAdjacentElement('afterend', status);
     button.addEventListener('click', () => claim(entry, button, status));
     installed++;
   });
   console.info(`[${KEY}] v0.2.0: ${installed} eligible buttons; instance ${instanceId}.`);
 })();

// MODULE 3: Monster Navigator v0.2.4 (unchanged logic; phone CSS only)
(() => {
  'use strict';
  const KEY = 'v-gdmn';
  if (document.getElementById(`${KEY}-root`)) return;
  const params = new URLSearchParams(location.search);
  if (!/^\d+$/.test(params.get('instance_id') || '') ||
      !/^\d+$/.test(params.get('location_id') || '')) return;

  const cards = [...document.querySelectorAll('.mon')].filter(card => {
    const link = card.querySelector('a[href*="battle.php"]');
    if (!link) return false;
    try {
      const u = new URL(link.href, location.href);
      return u.origin === location.origin &&
        u.pathname.endsWith('/battle.php') &&
        u.searchParams.get('instance_id') === params.get('instance_id') &&
        /^\d+$/.test(u.searchParams.get('dgmid') || '');
    } catch { return false; }
  });
  if (!cards.length) return;

  const parent = cards[0].parentElement;
  if (!parent || !cards.every(card => card.parentElement === parent)) return;

  const groups = [
    {id:'loot', label:'Loot Available', icon:'🎁'},
    {id:'active', label:'Joined / Active', icon:'⚔️'},
    {id:'fight', label:'Available to Fight', icon:'🎯'},
    {id:'complete', label:'Looted / Completed', icon:'✓'},
    {id:'other', label:'Not Eligible / Other', icon:'🔒'}
  ];

  const normalize = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const pillTexts = card =>
    [...card.querySelectorAll('.pill')].map(p => normalize(p.textContent));

  function classify(card) {
    const pills = pillTexts(card);
    const joined = pills.includes('joined');
    const notJoined = pills.includes('not joined');
    const dead = card.classList.contains('dead') || pills.includes('dead');
    const unlooted = pills.includes('not looted');
    const looted = pills.includes('looted');

    if (dead && joined && unlooted) return 'loot';
    if (dead && (looted || joined)) return 'complete';
    if (!dead && joined) return 'active';
    if (!dead && notJoined &&
        !pills.some(p => /ineligible|locked|unavailable|cannot join/.test(p)))
      return 'fight';
    return 'other';
  }

  // Read only the native card's heading; never use status pills or tracker text.
  // Keep a stable name per card so regrouping cannot be affected by injected panels.
  function monsterName(card) {
  // The native monster name is a direct text node inside
  // the same div that contains the status-pill row.
  const pills = [...card.querySelectorAll('.pill')];

  for (const pill of pills) {
    const container = pill.parentElement;

    if (!container) continue;

    // Look for direct text nodes in the pill's parent.
    // Some pills are inside a nested row, so also
    // inspect the row's parent.
    const candidates = [
      container,
      container.parentElement
    ].filter(Boolean);

    for (const element of candidates) {
      const text = [...element.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (text && !/^(joined|not joined|dead|looted|not looted)$/i.test(text)) {
        return text;
      }
    }
  }

  return 'Unknown Monster';
}

  const names = new Map(cards.map(card => [card, monsterName(card)]));
  // Targeted Loot sends encounter IDs, never DOM nodes. Only the fight group filters.
  let lootTarget = '';
  let lootMatches = new Set();
  const encounterId = card => {
    try { return new URL(card.querySelector('a[href*="battle.php"]').href).searchParams.get('dgmid'); }
    catch { return null; }
  };

  // View preferences only. Scoped by origin, dungeon instance, and location.
  // sessionStorage survives reloads in this tab, but not a new browser session.
  const STORAGE_KEY = `${KEY}:view:v1:${params.get('instance_id')}:${params.get('location_id')}`;
  const allowedGroups = new Set(groups.map(g => g.id));
  function readPreferences() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw || raw.length > 12000) return null;
      const value = JSON.parse(raw);
      if (!value || value.version !== 1 || !['all', 'grouped'].includes(value.mode)) return null;
      const statusOpen = {};
      for (const id of allowedGroups)
        if (typeof value.statusOpen?.[id] === 'boolean') statusOpen[id] = value.statusOpen[id];
      const subgroupOpen = {};
      if (value.subgroupOpen && typeof value.subgroupOpen === 'object') {
        for (const [key, open] of Object.entries(value.subgroupOpen).slice(0, 250))
          if (key.length <= 180 && typeof open === 'boolean') subgroupOpen[key] = open;
      }
      return {mode:value.mode, allOpen:value.allOpen !== false, statusOpen, subgroupOpen};
    } catch { return null; }
  }
  let preferences = readPreferences();
  const openSubgroups = new Map(Object.entries(preferences?.subgroupOpen || {}));
  let restoring = true;
  function subgroupKey(groupId, name) { return JSON.stringify([groupId, name]); }
  function savePreferences() {
    if (restoring) return;
    const statusOpen = {};
    for (const [id, view] of sections) statusOpen[id] = view.section.open;
    const subgroupOpen = Object.fromEntries([...openSubgroups].slice(-250));
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        version:1, mode, allOpen:allSection.open, statusOpen, subgroupOpen
      }));
    } catch { /* Storage blocked/full: navigator remains usable without persistence. */ }
  }

  const style = document.createElement('style');
  style.id = `${KEY}-style`;
  style.textContent = `
    #${KEY}-root {
      margin:10px 0 12px;
      color:#e7e9f6;
      font:12px/1.4 system-ui,sans-serif;
    }
    #${KEY}-root .${KEY}-toolbar {
      display:flex;
      flex-wrap:wrap;
      align-items:center;
      gap:7px;
      padding:9px;
      border:1px solid #3d4660;
      border-radius:9px;
      background:#1b2031;
    }
    #${KEY}-root .${KEY}-title {
      font-weight:800;
      margin-right:auto;
    }
    #${KEY}-root button {
      font:inherit;
      color:#e7e9f6;
      background:#2c354c;
      border:1px solid #4a5675;
      border-radius:6px;
      padding:5px 9px;
      cursor:pointer;
    }
    #${KEY}-root button[aria-pressed="true"] {
      background:#344c6c;
      border-color:#759acb;
    }
    #${KEY}-root .${KEY}-section {
      margin-top:8px;
      border:1px solid #343d54;
      border-radius:9px;
      background:#151b29;
      overflow:hidden;
    }
    #${KEY}-root .${KEY}-section > summary {
      list-style:none;
      display:flex;
      align-items:center;
      gap:8px;
      cursor:pointer;
      padding:9px 11px;
      font-weight:700;
      background:#222a3c;
    }
    #${KEY}-root .${KEY}-section > summary::-webkit-details-marker,
    #${KEY}-root .${KEY}-subgroup > summary::-webkit-details-marker {
      display:none;
    }
    #${KEY}-root .${KEY}-section > summary::before,
    #${KEY}-root .${KEY}-subgroup > summary::before {
      content:'▸';
      color:#b2bdd8;
    }
    #${KEY}-root .${KEY}-section[open] > summary::before,
    #${KEY}-root .${KEY}-subgroup[open] > summary::before {
      content:'▾';
    }
    #${KEY}-root .${KEY}-count {
      margin-left:auto;
      color:#b6c2dd;
      font-variant-numeric:tabular-nums;
    }
    #${KEY}-root .${KEY}-items {
      padding:8px;
    }
    #${KEY}-root .${KEY}-items > .mon {
      margin-bottom:8px!important;
    }
    #${KEY}-root .${KEY}-subgroup {
      border:1px solid #343d54;
      border-radius:7px;
      margin-bottom:7px;
      overflow:hidden;
      background:#111726;
    }
    #${KEY}-root .${KEY}-subgroup > summary {
      list-style:none;
      display:flex;
      align-items:center;
      gap:8px;
      cursor:pointer;
      padding:8px 10px;
      font-weight:650;
      background:#1b2436;
    }
    #${KEY}-root .${KEY}-subgroup > .${KEY}-items {
      padding:7px;
    }
    #${KEY}-root .${KEY}-empty {
      padding:10px;
      color:#8c98b3;
      font-size:11px;
    }
    #${KEY}-root .${KEY}-hint {
      color:#9daac6;
      font-size:11px;
      margin:7px 2px 0;
    }
    /* v0.2.4: phones get tighter sections and no help line. */
    @media (max-width:600px) {
      #${KEY}-root .${KEY}-hint { display:none; }
      #${KEY}-root .${KEY}-toolbar { padding:7px; gap:5px; }
      #${KEY}-root .${KEY}-section { margin-top:6px; }
      #${KEY}-root .${KEY}-section > summary { padding:8px 10px; }
      #${KEY}-root .${KEY}-subgroup > summary { padding:7px 9px; }
      #${KEY}-root .${KEY}-items { padding:5px; }
      #${KEY}-root .${KEY}-subgroup > .${KEY}-items { padding:5px; }
      #${KEY}-root .${KEY}-items > .mon { margin-bottom:6px!important; }
    }
  `;
  document.head.append(style);

  const root = document.createElement('div');
  root.id = `${KEY}-root`;

  const toolbar = document.createElement('div');
  toolbar.className = `${KEY}-toolbar`;

  const title = document.createElement('strong');
  title.className = `${KEY}-title`;
  title.textContent = 'Monster Navigator v0.2.4';

  const allButton = document.createElement('button');
  allButton.type = 'button';
  allButton.textContent = 'All Monsters';

  const groupedButton = document.createElement('button');
  groupedButton.type = 'button';
  groupedButton.textContent = 'Grouped';
  groupedButton.setAttribute('aria-pressed', 'true');

  const refreshButton = document.createElement('button');
  refreshButton.type = 'button';
  refreshButton.textContent = 'Recount';

  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.textContent = 'Reset View';
  resetButton.title = 'Forget saved view for this dungeon location';
  toolbar.append(title, allButton, groupedButton, refreshButton, resetButton);
  root.append(toolbar);

  const hint = document.createElement('div');
  hint.className = `${KEY}-hint`;
  hint.textContent =
    'Read-only organization. Cards and their original buttons are preserved.';
  root.append(hint);

  const sections = new Map();

  for (const group of groups) {
    const section = document.createElement('details');
    section.className = `${KEY}-section`;
    section.open = preferences?.statusOpen[group.id] ?? (group.id === 'loot');

    const summary = document.createElement('summary');
    const name = document.createElement('span');
    name.textContent = `${group.icon} ${group.label}`;

    const count = document.createElement('span');
    count.className = `${KEY}-count`;
    summary.append(name, count);

    const items = document.createElement('div');
    items.className = `${KEY}-items`;
    section.append(summary, items);
    root.append(section);

    sections.set(group.id, {section, items, count, subgroups:new Map()});
    section.addEventListener('toggle', savePreferences);
  }

  // Hidden parking area retains nonmatching native cards without deleting or cloning them.
  const parked = document.createElement('div');
  parked.hidden = true;
  parked.style.display = 'none';
  root.append(parked);

  const allSection = document.createElement('details');
  allSection.className = `${KEY}-section`;
  allSection.open = preferences?.allOpen ?? true;
  allSection.addEventListener('toggle', savePreferences);

  const allSummary = document.createElement('summary');
  allSummary.textContent = 'All Monsters';

  const allItems = document.createElement('div');
  allItems.className = `${KEY}-items`;

  allSection.append(allSummary, allItems);
  root.append(allSection);

  // Keep the suite toolbar outside all collapsible sections.
  const trackerToolbar = document.getElementById('v-gddlt-toolbar');

  if (trackerToolbar && trackerToolbar.parentElement === parent)
    trackerToolbar.insertAdjacentElement('afterend', root);
  else
    parent.insertBefore(root, cards[0]);
  let mode = preferences?.mode || 'grouped';

  function makeSubgroup(view, groupId, name) {
    const section = document.createElement('details');
    section.className = `${KEY}-subgroup`;
    // Reapply the saved state even if this subgroup was removed during a recount.
    const key = subgroupKey(groupId, name);
    section.open = openSubgroups.get(key) === true;
    section.addEventListener('toggle', () => {
      if (restoring) return;
      openSubgroups.set(key, section.open);
      savePreferences();
    });

    const summary = document.createElement('summary');
    const label = document.createElement('span');
    label.textContent = name;
    const count = document.createElement('span');
    count.className = `${KEY}-count`;
    summary.append(label, count);

    const items = document.createElement('div');
    items.className = `${KEY}-items`;
    section.append(summary, items);
    view.items.append(section);
    const subgroup = {section, items, count};
    view.subgroups.set(name, subgroup);
    return subgroup;
  }

  function redraw() {
    const totals = Object.fromEntries(groups.map(g => [g.id, 0]));
    const usedNames = new Map(groups.map(g => [g.id, new Set()]));

    for (const card of cards) {
      const group = classify(card);
      const visible = group !== 'fight' || !lootTarget || lootMatches.has(encounterId(card));
      if (visible || mode === 'all') totals[group]++;
      if (mode === 'grouped' && !visible) {
        parked.append(card);
        continue;
      }

      if (mode === 'all') {
        allItems.append(card);
      } else {
        const view = sections.get(group);
        const name = names.get(card);
        let subgroup = view.subgroups.get(name);
        if (!subgroup) subgroup = makeSubgroup(view, group, name);
        subgroup.items.append(card);
        usedNames.get(group).add(name);
      }
    }

    for (const group of groups) {
      const view = sections.get(group.id);
      view.count.textContent = totals[group.id];
      view.section.hidden = mode === 'all';

      if (mode === 'grouped') {
        // Retain each existing subgroup node and its expanded/collapsed state.
        // Remove only groups that no longer contain any cards.
        for (const [name, subgroup] of view.subgroups) {
          if (!usedNames.get(group.id).has(name)) {
            subgroup.section.remove();
            view.subgroups.delete(name);
          } else {
            subgroup.count.textContent = subgroup.items.children.length;
          }
        }
      }

      // Empty groups retain their saved expansion preference.
    }

    allSection.hidden = mode !== 'all';
    allButton.setAttribute('aria-pressed', String(mode === 'all'));
    groupedButton.setAttribute('aria-pressed', String(mode === 'grouped'));

    title.textContent =
      `Monster Navigator v0.2.4 · ${cards.length} monsters`;
  }

  allButton.addEventListener('click', () => {
    mode = 'all';
    redraw();
    savePreferences();
  });

  groupedButton.addEventListener('click', () => {
    mode = 'grouped';
    redraw();
    savePreferences();
  });

  refreshButton.addEventListener('click', redraw);
  document.addEventListener('v-gdtl-filter', event => {
    const detail = event.detail;
    if (!detail || detail.instance !== params.get('instance_id') ||
        detail.hall !== params.get('location_id') ||
        !Array.isArray(detail.matches)) return;
    lootTarget = typeof detail.selected === 'string' ? detail.selected : '';
    lootMatches = new Set(detail.matches.filter(x => /^\d+$/.test(String(x))).map(String));
    redraw();
  });
  resetButton.addEventListener('click', () => {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    openSubgroups.clear();
    restoring = true;
    mode = 'grouped';
    for (const [id, view] of sections) {
      view.section.open = id === 'loot';
      for (const subgroup of view.subgroups.values()) subgroup.section.open = false;
    }
    allSection.open = true;
    redraw();
    restoring = false;
    savePreferences();
  });

  redraw();
  document.dispatchEvent(new CustomEvent('v-gdmn-ready', {
    detail:{instance:params.get('instance_id'), hall:params.get('location_id')}
  }));
  // toggle events are asynchronous; wait one task before allowing writes,
  // so initial construction cannot overwrite the restored preferences.
  setTimeout(() => { restoring = false; }, 0);

  console.info(
    `[${KEY}] Organized ${cards.length} original monster cards into nested name groups without cloning.`
  );
})();

// MODULE 4: Targeted Loot v0.1.3 (same logic; compact in-card annotation)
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
    #${PREFIX}-root{margin:10px 0;padding:10px;border:1px solid #34415e;border-radius:9px;background:#171d2d;color:#e9edff;font:12px system-ui,sans-serif}
    #${PREFIX}-root .tl-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px}
    #${PREFIX}-root select{flex:1;min-width:130px}
    #${PREFIX}-root select,#${PREFIX}-root button{background:#283750;color:#eaf0ff;border:1px solid #4b6288;border-radius:5px;padding:6px;font:inherit}
    #${PREFIX}-root button{cursor:pointer}#${PREFIX}-root button:disabled{opacity:.45}
    #${PREFIX}-root .tl-note{color:#a7b3ce;font-size:11px;margin:5px 0}
    /* v0.1.3: the annotation lives in the card's content column, one compact row per item. */
    .${PREFIX}-annotation{box-sizing:border-box;width:100%;max-width:420px;margin:6px 0 2px;padding:4px 6px;border:1px solid #3a4964;border-radius:6px;background:#111c2b;color:#e9edff;font:11px/1.3 system-ui,sans-serif;text-align:left}
    .${PREFIX}-annotation.tl-loose{flex:1 1 100%;max-width:none}
    .${PREFIX}-annotation .tl-item{display:flex;align-items:center;gap:6px;margin:2px 0;min-width:0}
    .${PREFIX}-annotation img{width:24px;height:24px;flex:0 0 24px;object-fit:contain}
    .${PREFIX}-annotation .tl-text{min-width:0;flex:1 1 auto}
    .${PREFIX}-annotation .tl-text > div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .${PREFIX}-annotation .tl-meta{color:#a9b6d3}
    .${PREFIX}-annotation .tl-good{color:#76df9c}
    .${PREFIX}-annotation .tl-bad{color:#ff8e93}
    .${PREFIX}-annotation .tl-warn{color:#ffd27a}
    .${PREFIX}-annotation .tl-assess{font-weight:700}
    #${PREFIX}-root .tl-availability{display:inline-block;padding:4px 8px;border-radius:6px;font-weight:750;border:1px solid #54617b;margin:2px 0}
    #${PREFIX}-root .tl-availability.tl-zero{color:#ff9da5;background:#3a1e2a;border-color:#8c4351}
    #${PREFIX}-root .tl-availability.tl-found{color:#8de8aa;background:#19362c;border-color:#377957}
    #${PREFIX}-root .tl-availability.tl-all{color:#b6c6e7;background:#253147;border-color:#435676}
    #v-gdmn-root .v-gdmn-count.tl-zero{color:#ff9da5;font-weight:800}
    #v-gdmn-root .v-gdmn-count.tl-found{color:#8de8aa;font-weight:800}
    @media (max-width:600px){
      #${PREFIX}-root{padding:8px}
      #${PREFIX}-root .tl-line{margin-bottom:5px}
      #${PREFIX}-root .tl-hint{display:none}
      #${PREFIX}-root .tl-note{margin:3px 0}
    }
  `;
  document.head.appendChild(css);
  const root = document.createElement('section'); root.id = PREFIX + '-root';
  const header = document.createElement('div'); header.className = 'tl-line';
  const heading = document.createElement('strong'); heading.textContent = '🎯 Targeted Loot v0.1.3';
  const refresh = document.createElement('button'); refresh.textContent = 'Refresh Catalog';
  const stop = document.createElement('button'); stop.textContent = 'Stop'; stop.disabled = true;
  header.append(heading, refresh, stop);
  const controls = document.createElement('div'); controls.className = 'tl-line';
  const label = document.createElement('label'); label.textContent = 'Target item';
  const select = document.createElement('select'); select.setAttribute('aria-label','Target loot item');
  const clear = document.createElement('button'); clear.textContent = 'Clear';
  controls.append(label,select,clear);
  const status = document.createElement('div'); status.className = 'tl-note'; status.setAttribute('role','status');
  const hint = document.createElement('div'); hint.className = 'tl-note tl-hint';
  hint.textContent = 'Filters Available to Fight only · Cached loot tables · HP from this page';
  const availability = document.createElement('div'); availability.className = 'tl-availability tl-all';
  root.append(header,controls,status,availability,hint);
  const nav = document.getElementById('v-gdmn-root');
  if (nav?.parentElement) nav.before(root);
  else {
    const first = document.querySelector('.mon');
    if (!first?.parentElement) return;
    first.parentElement.before(root);
  }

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
    stop.disabled = true;
    refresh.disabled = false;
  }
  stop.addEventListener('click', () => { cancel(); status.textContent = 'Discovery stopped. Cached results remain available.'; update(); });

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

  function assess(e, item) {
    if (e.hp.current == null || item.threshold == null)
      return {cls:'', text:'⚪ Can’t assess (HP or requirement unknown)'};
    if (e.hp.current < item.threshold)
      return {cls:'tl-bad', text:`🔴 Only ${short(e.hp.current)} HP left`};
    const pct = e.hp.current > 0 ? 100 * item.threshold / e.hp.current : 0;
    return pct > 50
      ? {cls:'tl-warn', text:`🟡 Tight · needs ${pct.toFixed(1)}% of HP left`}
      : {cls:'tl-good', text:`🟢 Needs ${pct.toFixed(1)}% of HP left`};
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
      const name = document.createElement('b');
      name.textContent = item.name;
      const meta = document.createElement('span');
      meta.className = 'tl-meta';
      meta.textContent = ` · ${item.threshold == null ? '?' : short(item.threshold)} DMG · ${item.chance}`;
      summary.append(name, meta);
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
    option('',`All discovered loot (${items.length} items)`);
    for (const [id,info] of items) option(id,`${info.name} (${info.ids.size} encounters)`);
    if (selected && !items.some(([id]) => id === selected))
      option(selected,`Unavailable in this hall: ${selected}`);
    select.value = selected;
    clear.disabled = !selected;
    const matching = [];
    for (const e of encounters) {
      const pills = [...e.card.querySelectorAll('.pill')].map(p=>fold(p.textContent));
      const fight = !(e.card.classList.contains('dead') || pills.includes('dead')) &&
        pills.includes('not joined') &&
        !pills.some(p=>/ineligible|locked|unavailable|cannot join/.test(p));
      const loot = catalog[fingerprint(e)]?.items || [];
      const matches = selected ? loot.filter(item => fold(item.name) === selected) : [];
      renderAnnotation(e, fight ? matches : []);
      if (fight && matches.length) matching.push(e.id);
    }
    document.dispatchEvent(new CustomEvent('v-gdtl-filter', {
      detail:{instance,hall,selected,matches:matching}
    }));
    const state = !selected ? 'tl-all' : matching.length ? 'tl-found' : 'tl-zero';
    availability.className = 'tl-availability ' + state;
    availability.textContent = !selected ? 'No filter · All available encounters' :
      matching.length ? `✓ ${matching.length} available matches` : '✕ 0 available matches';

    // Decorate the existing Navigator count without modifying its logic.
    const navRoot = document.getElementById('v-gdmn-root');
    if (navRoot) {
      const fightSection = [...navRoot.querySelectorAll('details.v-gdmn-section')]
        .find(section => section.querySelector(':scope > summary')?.textContent.includes('Available to Fight'));
      const count = fightSection?.querySelector(':scope > summary .v-gdmn-count');
      if (count) {
        count.classList.remove('tl-zero','tl-found');
        if (selected) count.classList.add(matching.length ? 'tl-found' : 'tl-zero');
      }
    }
    hint.textContent = selected
      ? `Available to Fight: ${matching.length} matches · Other groups unaffected · HP is a snapshot`
      : 'No filter · Select an item to filter Available to Fight';
  }
  select.addEventListener('change', () => {
    selected = select.value;
    try { localStorage.setItem(CHOICE_KEY,selected); } catch {}
    update();
  });
  clear.addEventListener('click', () => {
    selected = '';
    try { localStorage.setItem(CHOICE_KEY,''); } catch {}
    update();
  });
  document.addEventListener('v-gdmn-ready',update);


  async function discover(force = false) {
    if (scanning) return;
    const missing = [...groups].filter(([key]) => force || !catalog[key]);
    if (!missing.length) { status.textContent = `Catalog ready · ${groups.size} monster types · ${encounters.length} current encounters · no requests needed`; update(); return; }
    if (groups.size > MAX_TYPES) { status.textContent = `Safety limit: ${groups.size} monster types; maximum ${MAX_TYPES}.`; return; }
    scanning = true;
    const token = ++generation;
    refresh.disabled = true;
    stop.disabled = false;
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
        status.textContent = `Discovering ${done}/${missing.length} monster types · ${errors} errors`;
        update();
      }
    };
    try {
      await Promise.all(Array.from({length:Math.min(MAX_CONCURRENT,missing.length)}, () => worker()));
      if (token === generation) status.textContent = `Catalog ${errors ? 'partially ' : ''}ready · ${groups.size - errors}/${groups.size} types · ${errors} errors · ${encounters.length} encounters`;
    } finally {
      if (token === generation) { scanning = false; refresh.disabled = false; stop.disabled = true; update(); }
    }
  }
  refresh.addEventListener('click', () => discover(true));
  update();
  discover(false);
})();

// MODULE 5: Hidden-suite notice v0.1.0 (0.4.5). Display only, sends nothing.
// Another script's dungeon layout (e.g. the Dagorath Transform) can hide the game's
// monster list with display:none. The Tracker toolbar, Navigator, Collect Loot and
// Targeted Loot all live inside that list, so they vanish with it. Say so once.
(() => {
  'use strict';
  const ID = 'v-gdds-hidden-note';
  const CHECKS_MS = [500, 1500, 3000, 6000, 12000];
  let dismissed = false;

  const toolbar = () => document.getElementById('v-gddlt-toolbar') || document.getElementById('v-gdmn-root');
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
