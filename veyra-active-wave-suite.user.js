// ==UserScript==
// @name         Veyra - Active Wave Suite
// @namespace    veyra-local-tools
// @version      0.12.0
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-active-wave-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-active-wave-suite.user.js
// @author       Onponmon
// @description  MY DMG, expected EXP, loot thresholds, expiry timers and Loot X EXP total for active_wave.php, plus one-tap Claim on graveyard cards with a Loot Gained popup (Close & refresh) and a 1000-stamina button in Wave Multi Targets. Replaces the five standalone wave scripts.
// @match        https://demonicscans.org/active_wave.php*
// @match        https://www.demonicscans.org/active_wave.php*
// @match        https://veyragame.com/active_wave.php*
// @match        https://www.veyragame.com/active_wave.php*
// @run-at       document-idle
// @grant        none
// @noframes
// ==/UserScript==

/*
 * Replaces (DISABLE these; they must not run alongside the suite):
 *   Global Wave Loot Damage 0.1.1
 *   Global Wave Expected EXP (Companion) 0.2.0
 *   Global Wave Loot X EXP Preview 0.3.0
 *   Global Active Wave Living Encounter Intelligence 0.1.0
 *   Global Wave Living Expiry Timers 0.4.0
 *
 * Read-only (same-origin GET battle.php?id=) EXCEPT the "Claim" button on graveyard
 * cards (on by default since 0.11.0; can be turned off in the gear panel): one user tap
 * loads that card's battle page in a hidden frame and presses the game's own "Claim Loot"
 * button there, so the game sends its own request. Inside that frame only, the game's
 * loot response is read (passed through unchanged) to fill the Loot Gained popup.
 * One claim per tap, queued one at a time.
 * 0.12.0: Wave Multi Targets gets a sixth button, "Quick Join & Attack (1000)", and the six
 * wrap their text to share one row on desktop. One user tap presses the game's own 200 button
 * with the 1000 values (World Breaker Slash, skill -5), so the game sends its own join and
 * attack requests. Not added when a 1000 button is already there (the game's own, or the
 * Mobile Interface's). No other joins or attacks, no automation.
 * The popup's "Close & refresh" reloads the page (EXP bar, counts); nothing else reloads.
 * Never reorders or clones .monster-card nodes (native Loot X uses DOM order).
 * No page globals on the wave page, no GM_* APIs.
 *
 * Slot contract for the mobile layout (Handoff 2). All are direct children of .monster-card:
 *   .vws-slot-timer    living cards. Desktop: absolute, centred on the image bottom via
 *                      --vws-timer-x / --vws-timer-y. States: is-estimated, is-warning,
 *                      is-urgent, is-reached, is-unknown.
 *   .vws-slot-metrics  living and dead cards: span.vws-dmg + span.vws-exp
 *                      (exp states: is-ok, is-zero, is-capped, is-loading, is-unavailable, is-unknown).
 *                      .is-dead on graveyard cards (desktop: top-right overlay).
 *   .vws-slot-claim    dead cards (Claim setting, on by default): button.vws-claim-btn + span.vws-claim-msg;
 *                      states is-queued / is-working / is-done / is-error / is-unsure. Claimed cards
 *                      get .vws-claimed and data-eligible="0".
 *   .vws-slot-loot     living cards: .vws-loot-head, .vws-loot-items > button.vws-item
 *                      (is-met / is-locked / is-unknown), optional .vws-detail.
 * Override desktop placement with higher specificity plus !important.
 * <html data-vws-suite="<version>"> marks that the suite is running.
 * #vws-settings is inserted once above .monster-container; if moved elsewhere it stays put.
 * #vws-lootx always follows #btnLootX; #vws-warning is re-inserted only if disconnected.
 * #vws-loot-modal (body child, z-index 10080): the Loot Gained popup after a claim.
 *   .vws-lm-box > .vws-lm-title, .vws-lm-sub, .vws-lm-chips, .vws-lm-grid > .vws-lm-item,
 *   .vws-lm-note, .vws-lm-actions > button.vws-lm-close ("Close & refresh").
 */

(() => {
    'use strict';

    const VERSION = '0.12.0';
    const P = 'vws';
    if (!document.body || document.getElementById(`${P}-style`)) return;

    const CARD = '.monster-card[data-monster-id], .monster-card[data-userdmg]';
    const ELIGIBLE = '.monster-card[data-eligible="1"]';
    const OWN = `.${P}-slot, #${P}-settings, #${P}-lootx, #${P}-warning, #${P}-loot-modal`;
    const MAX_CONCURRENT = 2;
    const START_GAP_MS = 400;
    const TIMEOUT_MS = 18000;
    const MAX_SELECTED = 10;
    const MAX_ATTEMPTS_PER_TYPE = 2;
    const SETTINGS_KEY = `${P}-settings`;
    const DEFAULTS = Object.freeze({ timers: true, loot: true, exp: true, claim: true });
    // Bumped when a default changes on purpose: saved values from older revisions are
    // ignored for the changed keys. Rev 2 (0.11.0): Claim on by default.
    const SETTINGS_REV = 2;
    const REV_RESET = { 2: ['claim'] };
    const CLAIM_LOAD_MS = 25000;
    const CLAIM_RESULT_MS = 15000;
    const CLAIM_GAP_MS = 300;
    const CAP_DMG_RE = /Deal\s*~?\s*([\d,]+)\s*dmg\s*to\s*hit\s*cap/i;
    const LEGACY = [
        '.veyra-my-dmg-badge', '#veyra-my-dmg-style',
        '.veyra-expected-exp-badge', '#veyra-expected-exp-style',
        '#veyra-lootx-exp-preview',
        '.vaw-living-expiry', '#vaw-living-expiry-css', '#vaw-selected-expiry-warning',
        '.vawli-panel', '#vawli-style'
    ].join(', ');

    // ---------------------------------------------------------------- helpers

    const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const clean = v => String(v ?? '').replace(/\s+/g, ' ').trim();
    const num = v => {
        const s = clean(v).replace(/,/g, '');
        if (!s) return null;
        const n = Number(s);
        return Number.isFinite(n) && n >= 0 ? n : null;
    };
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };
    const setText = (node, t) => { if (node.textContent !== t) node.textContent = t; };
    const setTitle = (node, t) => { if (node.title !== t) node.title = t; };
    const secondsLeft = ms => ms == null ? null : Math.max(0, Math.floor((ms - Date.now()) / 1000));
    const clock = s => [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60]
        .map(n => String(n).padStart(2, '0')).join(':');
    const log = (...a) => console.info('[Veyra Wave Suite]', ...a);
    const warn = (...a) => console.warn('[Veyra Wave Suite]', ...a);

    // --------------------------------------------------------------- settings

    function loadSettings() {
        const out = { ...DEFAULTS };
        try {
            const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
            const rev = Number(saved?._rev) || 1;
            const reset = new Set();
            for (let r = rev + 1; r <= SETTINGS_REV; r++) (REV_RESET[r] || []).forEach(k => reset.add(k));
            for (const k of Object.keys(DEFAULTS)) {
                if (!reset.has(k) && typeof saved?.[k] === 'boolean') out[k] = saved[k];
            }
        } catch (_) { /* storage blocked or corrupt: use defaults */ }
        return out;
    }
    function saveSettings() {
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...S, _rev: SETTINGS_REV })); } catch (_) { /* ignore */ }
    }
    const S = loadSettings();

    // ------------------------------------------------------------------ state

    const typeData = new Map();       // typeKey -> battle-page metadata shared by the type
    const typeErrors = new Map();     // typeKey -> message (gave up)
    const typeAttempts = new Map();   // typeKey -> failed attempts
    const deadlines = new Map();      // encounter id -> epoch ms, VERIFIED for that id
    const deadlineErrors = new Map(); // encounter id -> message
    const deadlineVersions = new Map();
    const fetchFailed = new Map();    // encounter id -> message (whole request failed)
    const groupFailures = new Map();  // typeKey -> failed living deadline attempts
    const inFlight = new Map();       // encounter id -> job
    let wanted = new Map();           // encounter id -> job {id, key, living, priority}
    let nextStart = 0;
    let pumpTimer = null;
    let scanTimer = null;
    let revision = 0;
    const stats = { requests: 0, failed: 0, lootMismatch: 0, claims: 0, ratios: [] };
    const claims = new Map();         // encounter id -> {state, text, title, est}
    const claimQueue = [];
    let claimBusy = false;
    const relabeled = new Map();      // native text node -> original text

    let entries = [];
    const entryOf = new Map();        // card -> entry (rebuilt per scan)
    let groups = new Map();           // typeKey -> {name, living: [entry]}
    const timers = new Map();         // card -> {id, key, node, image}
    const positioned = new WeakSet();
    const observedCards = new WeakSet();
    const visible = new Set();
    let lastSelection = '';
    let legacyWarned = false;
    let modalObserved = null;

    // ------------------------------------------------------------ card reading

    const monsterId = card => /^\d+$/.test(card?.dataset.monsterId || '') ? card.dataset.monsterId : null;

    function damageOf(card) {
        const raw = card.getAttribute('data-userdmg');
        return raw === null ? null : num(raw);
    }

    function isDead(card) {
        if (card.dataset.dead === '1') return true;
        if (card.dataset.dead === '0') return false;
        if (/\bHP\s*0\s*\/\s*[\d,]+/i.test(card.textContent || '')) return true;
        return [...card.querySelectorAll('a, button, input[type="button"], input[type="submit"]')]
            .some(node => !node.closest(OWN) &&
                /\b(?:claim\s+)?loot\b/i.test((node.textContent || node.value || '').trim()));
    }

    function maxHpOf(card) {
        for (const row of card.querySelectorAll('.stat-row')) {
            if (!/^HP$/i.test(clean(row.querySelector('.stat-label')?.textContent))) continue;
            const m = clean(row.querySelector('.stat-value')?.textContent).match(/\/\s*([\d,]+)/);
            if (m) return num(m[1]);
        }
        const m = (card.textContent || '').match(/\bHP\s*[\d,]+\s*\/\s*([\d,]+)/i);
        return m ? num(m[1]) : null;
    }

    function readCard(card) {
        const id = monsterId(card);
        const name = clean(card.dataset.name || card.querySelector('h3')?.textContent);
        const maxHp = maxHpOf(card);
        const boss = card.dataset.boss || '0';
        // One normalized key for every feature. Incomplete identity never shares a formula.
        const key = name && maxHp > 0
            ? `${name.toLowerCase()}|boss:${boss}|hp:${maxHp}`
            : id ? `id:${id}` : null;
        return {
            card, id, key, maxHp,
            name: name || 'Unknown',
            dead: isDead(card),
            damage: damageOf(card),
            eligible: card.dataset.eligible ?? null,
            joined: card.dataset.joined === '1'
        };
    }

    function selectedCards() {
        return [...document.querySelectorAll('.pickMonster:checked')]
            .slice(0, MAX_SELECTED)
            .map(cb => cb.closest('.monster-card'))
            .filter(Boolean);
    }

    // ------------------------------------------------------------ battle page

    function sameOriginImage(src, base) {
        if (!src) return null;
        try {
            const url = new URL(src, base);
            return url.origin === location.origin && /^https?:$/.test(url.protocol) ? url.href : null;
        } catch (_) { return null; }
    }

    function hiddenInDoc(node) {
        for (let n = node; n && n.nodeType === 1; n = n.parentElement) {
            if (n.hasAttribute('hidden')) return true;
            const style = (n.getAttribute('style') || '').replace(/\s+/g, '').toLowerCase();
            if (style.includes('display:none') || style.includes('visibility:hidden')) return true;
        }
        return false;
    }

    // Live banner (2026-11-22): "⚠ You're above this monster's reward cap (no EXP/Gold on kill)".
    // Matched loosely so apostrophe entities and small wording changes still hit.
    function detectRewardCap(doc, html) {
        const re = /\babove\b[^<>]{0,40}?\breward\s*cap\b/i;
        if (!re.test(html) || !doc.body) return false;
        return [...doc.body.querySelectorAll('*')]
            .filter(n => re.test(n.textContent || '') &&
                ![...n.children].some(c => re.test(c.textContent || '')))
            .some(n => !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(n.tagName) && !hiddenInDoc(n));
    }

    function parseBattle(html, base) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        let rate = null, capFraction = null, capDamage = null;

        for (const block of doc.querySelectorAll('.stat-block')) {
            const label = clean(block.querySelector('.label, .stat-label')?.textContent);
            const value = clean(block.querySelector('strong, .stat-value')?.textContent);
            if (/^EXP\s*\/\s*DMG$/i.test(label)) {
                if (rate === null) rate = num(value);
            } else if (/^EXP\s*Cap$/i.test(label)) {
                const pct = num(value.replace('%', ''));
                if (pct > 0 && pct <= 100) capFraction = pct / 100;
                const m = clean(block.textContent).match(CAP_DMG_RE);
                if (m) capDamage = num(m[1]);
            }
        }

        // Text fallbacks for alternate layouts (from Loot X EXP Preview).
        const region = clean((doc.querySelector('.battleinfo-card, #battleInfo, .battle-info') ||
            doc.body)?.textContent);
        if (rate === null) {
            const m = region.match(/EXP\s*\/\s*DMG\s*:?\s*([\d.]+)/i);
            if (m) rate = num(m[1]);
        }
        if (capFraction === null) {
            const m = region.match(/EXP\s*Cap\s*:?\s*([\d.]+)\s*%/i);
            const pct = m ? num(m[1]) : null;
            if (pct > 0 && pct <= 100) capFraction = pct / 100;
        }
        if (capDamage === null) {
            const m = region.match(CAP_DMG_RE);
            if (m) capDamage = num(m[1]);
        }

        // data-maxhp is the MONSTER's max HP; cap damage = maxhp x capfraction.
        const statsNode = doc.querySelector('#yourStats[data-maxhp]');
        const maxHp = num(statsNode?.getAttribute('data-maxhp'));
        const dataFraction = num(statsNode?.getAttribute('data-capfraction'));
        if (dataFraction > 0 && dataFraction <= 1) capFraction = dataFraction;
        if (maxHp > 0 && capFraction > 0) capDamage = Math.ceil(maxHp * capFraction);
        if (!(capDamage > 0)) capDamage = null;

        // Loot from the site's own grid. The game shows "Locked" while alive,
        // so met/not-met is computed from DMG req instead.
        const grid = doc.querySelector('.loot-grid');
        const items = grid ? [...grid.querySelectorAll('.loot-card')].map(node => {
            const text = clean(node.querySelector('.loot-stats')?.textContent);
            const req = text.match(/DMG\s*req\s*:?\s*([\d,]+)/i);
            const drop = text.match(/Drop\s*:?\s*([\d.]+\s*%)/i);
            return {
                name: clean(node.querySelector('.loot-name')?.textContent) || 'Unknown item',
                description: clean(node.querySelector('.loot-desc')?.textContent),
                requirement: req ? num(req[1]) : null,
                drop: drop ? drop[1].replace(/\s+/g, '') : '',
                image: sameOriginImage(node.querySelector('img')?.getAttribute('src'), base),
                tier: clean(node.querySelector('.tierchip')?.textContent)
            };
        }) : [];

        let deadline = null;
        const dm = html.match(
            /startNoDamageCountdown\s*\(\s*['"]nodmgCountdown['"]\s*,\s*(\d{10,13})\s*\)/);
        if (dm) {
            const n = Number(dm[1]);
            if (Number.isSafeInteger(n) && n >= 1e9) deadline = n >= 1e12 ? n : n * 1000;
        }

        // A login/error page is never mistaken for an empty encounter.
        if (rate === null && !grid && deadline === null) {
            throw new Error('Battle page had no EXP rate, loot table or deadline');
        }
        return {
            rate, capFraction, capDamage, maxHp, items, deadline,
            hasLootGrid: !!grid,
            rewardCapped: detectRewardCap(doc, html)
        };
    }

    async function fetchBattle(id) {
        const url = new URL('/battle.php', location.origin);
        url.searchParams.set('id', id);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            const res = await fetch(url.href, {
                method: 'GET', credentials: 'same-origin', cache: 'no-store',
                redirect: 'follow', signal: controller.signal
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const finalUrl = new URL(res.url || url.href);
            if (finalUrl.origin !== location.origin || !finalUrl.pathname.endsWith('/battle.php')) {
                throw new Error('Unexpected redirect (login page?)');
            }
            return parseBattle(await res.text(), finalUrl.href);
        } catch (err) {
            if (err?.name === 'AbortError') throw new Error('Timed out');
            throw err;
        } finally {
            clearTimeout(timer);
        }
    }

    // ------------------------------------------------------------- scheduler

    const lootSignature = r => r.items.map(i => `${i.name}:${i.requirement}`).join('|');

    function applyResult(job, version, result) {
        const { deadline, ...meta } = result;
        if ((deadlineVersions.get(job.id) || 0) === version) {
            if (deadline !== null) {
                deadlines.set(job.id, deadline);
                deadlineErrors.delete(job.id);
            } else if (job.living) {
                deadlineErrors.set(job.id, 'Auto-death deadline not found on battle page');
                if (job.key) groupFailures.set(job.key, (groupFailures.get(job.key) || 0) + 1);
            }
        }
        if (!job.key) return;

        const signature = lootSignature(meta);
        const known = typeData.get(job.key);
        if (!known) {
            typeData.set(job.key, {
                ...meta, sourceId: job.id, lootSig: signature,
                lootVaries: false, samples: 1, revision: ++revision
            });
            typeErrors.delete(job.key);
            return;
        }
        known.samples++;
        if (known.rate === null && meta.rate !== null) {
            Object.assign(known, {
                rate: meta.rate, capFraction: meta.capFraction, capDamage: meta.capDamage,
                revision: ++revision
            });
        }
        // Open question 1: is the loot table identical across encounters of a type?
        // Any extra fetch of the same type (selected targets) doubles as a check.
        if (meta.hasLootGrid && known.hasLootGrid && signature !== known.lootSig && !known.lootVaries) {
            known.lootVaries = true;
            known.revision = ++revision;
            stats.lootMismatch++;
            warn(`Loot table differs between encounters of "${job.key}"`,
                { sample: known.sourceId, other: job.id });
        }
    }

    function applyFailure(job, version, err) {
        const message = err?.message || 'Unknown error';
        stats.failed++;
        fetchFailed.set(job.id, message);
        if ((deadlineVersions.get(job.id) || 0) === version) deadlineErrors.set(job.id, message);
        if (job.living && job.key) groupFailures.set(job.key, (groupFailures.get(job.key) || 0) + 1);
        if (job.key && !typeData.has(job.key)) {
            const tries = (typeAttempts.get(job.key) || 0) + 1;
            typeAttempts.set(job.key, tries);
            const another = entries.some(e => e.key === job.key && e.id &&
                e.id !== job.id && !fetchFailed.has(e.id));
            if (tries >= MAX_ATTEMPTS_PER_TYPE || !another) typeErrors.set(job.key, message);
        }
        warn('Battle page unavailable:', job.id, job.key, message);
    }

    function start(job) {
        wanted.delete(job.id);
        const version = deadlineVersions.get(job.id) || 0;
        inFlight.set(job.id, job);
        nextStart = Date.now() + START_GAP_MS;
        stats.requests++;
        fetchBattle(job.id)
            .then(result => applyResult(job, version, result))
            .catch(err => applyFailure(job, version, err))
            .finally(() => {
                inFlight.delete(job.id);
                scheduleScan();
                pump();
            });
    }

    function nextJob() {
        let best = null;
        for (const job of wanted.values()) {
            if (inFlight.has(job.id)) continue;
            if (!best || job.priority < best.priority) best = job;
        }
        return best;
    }

    function pump() {
        if (pumpTimer !== null || inFlight.size >= MAX_CONCURRENT) return;
        const job = nextJob();
        if (!job) return;
        const wait = nextStart - Date.now();
        if (wait > 0) {
            pumpTimer = setTimeout(() => { pumpTimer = null; pump(); }, wait);
            return;
        }
        start(job);
        pump();
    }

    function invalidate(id) {
        if (!id) return;
        deadlineVersions.set(id, (deadlineVersions.get(id) || 0) + 1);
        deadlines.delete(id);
        deadlineErrors.delete(id);
        fetchFailed.delete(id);
    }

    function groupDeadlineFailed(key) {
        const living = groups.get(key)?.living || [];
        return (groupFailures.get(key) || 0) >= MAX_ATTEMPTS_PER_TYPE ||
            (living.length > 0 && living.every(e => deadlineErrors.has(e.id)));
    }

    const isVisible = card => io ? visible.has(card) : true;

    // Priority: 0 = selected targets (verified per ID), 1 = visible types and
    // Loot X targets, 2 = everything else. One request per type, then per-ID
    // checks for selected targets only.
    function plan(lootxKeys) {
        const next = new Map();
        const add = (e, priority) => {
            if (!e?.id || inFlight.has(e.id)) return;
            const current = next.get(e.id);
            if (!current || priority < current.priority) {
                next.set(e.id, { id: e.id, key: e.key, living: !e.dead, priority });
            }
        };

        if (S.timers) {
            for (const card of selectedCards()) {
                const e = entryOf.get(card);
                if (e && !e.dead && e.id && !deadlines.has(e.id) && !deadlineErrors.has(e.id)) add(e, 0);
            }
        }

        const byKey = new Map();
        for (const e of entries) {
            if (!e.id || !e.key) continue;
            if (!byKey.has(e.key)) byKey.set(e.key, []);
            byKey.get(e.key).push(e);
        }
        const busyKeys = new Set([...inFlight.values()].map(j => j.key));
        const pick = (list, ok) => {
            const c = list.filter(ok);
            return c.find(e => !e.dead && isVisible(e.card)) || c.find(e => !e.dead) ||
                c.find(e => isVisible(e.card)) || c[0] || null;
        };

        for (const [key, list] of byKey) {
            if (busyKeys.has(key)) continue;
            const needType = !typeData.has(key) && !typeErrors.has(key) && list.some(e => e.dead
                ? S.exp && e.damage > 0 && e.eligible !== '0'
                : S.loot || (S.exp && e.damage > 0));
            const living = list.filter(e => !e.dead);
            const needDeadline = S.timers && living.length > 0 &&
                !living.some(e => deadlines.has(e.id)) && !groupDeadlineFailed(key);
            if (!needType && !needDeadline) continue;

            const priority = list.some(e => isVisible(e.card)) || lootxKeys.has(key) ? 1 : 2;
            const rep = needDeadline
                ? pick(living, e => !deadlineErrors.has(e.id) && !fetchFailed.has(e.id))
                : pick(list, e => !fetchFailed.has(e.id));
            if (rep) add(rep, priority);
            else if (needType) typeErrors.set(key, 'Every encounter of this type failed to load');
        }

        wanted = next;
        pump();
    }

    // ---------------------------------------------------------------- styles

    function installStyle() {
        if (document.getElementById(`${P}-style`)) return;
        const style = el('style');
        style.id = `${P}-style`;
        style.textContent = `
.${P}-slot{box-sizing:border-box!important;text-align:left!important;
  font:700 11px/1.3 Arial,sans-serif!important;font-variant-numeric:tabular-nums!important;}

.${P}-slot-timer{position:absolute!important;left:var(--${P}-timer-x,50%)!important;
  top:var(--${P}-timer-y,34px)!important;transform:translate(-50%,-100%)!important;
  z-index:6!important;max-width:calc(100% - 12px)!important;padding:4px 7px!important;
  border:1px solid #467b72!important;border-radius:6px!important;
  background:rgba(7,24,26,.94)!important;color:#c9f4ed!important;
  box-shadow:0 2px 7px rgba(0,0,0,.5)!important;white-space:nowrap!important;
  pointer-events:none!important;}
.${P}-slot-timer.is-estimated{border-style:dashed!important;}
.${P}-slot-timer.is-warning{color:#ffdda5!important;border-color:#ab7733!important;background:rgba(48,31,11,.96)!important;}
.${P}-slot-timer.is-urgent{color:#ffc3c3!important;border-color:#c95555!important;background:rgba(61,16,22,.96)!important;}
.${P}-slot-timer.is-unknown,.${P}-slot-timer.is-reached{color:#c8cbd3!important;border-color:#667082!important;background:rgba(25,28,36,.95)!important;}

.${P}-slot-metrics{display:flex!important;flex-wrap:wrap!important;gap:5px!important;
  align-items:center!important;margin:8px 0 0!important;}
.${P}-slot-metrics>span{display:inline-block!important;box-sizing:border-box!important;
  max-width:100%!important;padding:4px 6px!important;border-radius:6px!important;
  white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
  font:700 10px/1.3 Arial,sans-serif!important;}
.${P}-dmg{background:#102b24!important;color:#bef5d5!important;border:1px solid #347c5c!important;}
.${P}-exp{background:#241435!important;color:#e1c0ff!important;border:1px solid #895ab6!important;}
.${P}-dmg.is-zero,.${P}-exp.is-zero{opacity:.72!important;}
.${P}-exp.is-unavailable{border-style:dashed!important;}
.${P}-exp.is-capped{border-style:dashed!important;color:#ffdda5!important;border-color:#ab7733!important;background:rgba(48,31,11,.96)!important;}
.${P}-slot-metrics.is-dead{position:absolute!important;top:8px!important;right:8px!important;
  z-index:5!important;flex-direction:column!important;align-items:stretch!important;
  gap:3px!important;margin:0!important;max-width:calc(100% - 16px)!important;
  pointer-events:none!important;}
.${P}-slot-metrics.is-dead>span{font-size:11px!important;text-align:center!important;
  box-shadow:0 2px 7px rgba(0,0,0,.45)!important;}

.${P}-slot-loot{margin:6px 0 4px!important;padding:6px 7px!important;
  border:1px solid rgba(90,99,133,.6)!important;border-radius:8px!important;
  background:rgba(12,18,32,.92)!important;color:#dae2f3!important;}
.${P}-loot-head{display:flex;justify-content:space-between;gap:6px;margin:0 0 5px;
  color:#acb9d4;font-size:10px;}
.${P}-loot-items{display:flex;flex-wrap:wrap;gap:4px;align-items:center;}
.${P}-item{position:relative;display:inline-flex;align-items:center;justify-content:center;
  box-sizing:border-box;width:32px;height:32px;margin:0;padding:0;overflow:hidden;
  border:1px solid #536079;border-radius:6px;background:#182136;color:#dae2f3;
  font:700 12px/1 Arial,sans-serif;cursor:pointer;-webkit-appearance:none;appearance:none;}
.${P}-item img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;}
.${P}-item.is-met{border-color:#39a578;box-shadow:inset 0 0 0 1px #26714f;}
.${P}-item.is-locked img{filter:grayscale(1) brightness(.6);opacity:.72;}
.${P}-item.is-locked::after{content:'×';position:absolute;bottom:0;right:1px;padding:0 2px;
  border-radius:3px;background:#591e29;color:#ffd7dd;font:bold 11px/12px Arial,sans-serif;}
.${P}-item.is-unknown{border-style:dashed;}
.${P}-item[aria-expanded="true"]{outline:2px solid #e1c0ff;outline-offset:1px;}
.${P}-note{margin-top:5px;color:#9caaca;font-size:10px;font-weight:400;}
.${P}-detail{position:relative;margin-top:6px;padding:6px 22px 6px 7px;border-radius:6px;
  border:1px solid #536079;background:rgba(24,33,54,.96);font:400 11px/1.35 Arial,sans-serif;
  white-space:normal;}
.${P}-detail b{display:block;margin-bottom:2px;color:#fff;}
.${P}-detail .is-met{color:#8be3b8;} .${P}-detail .is-locked{color:#ffb3bf;}
.${P}-detail-close{position:absolute;top:3px;right:3px;width:18px;height:18px;padding:0;
  border:0;border-radius:4px;background:transparent;color:#acb9d4;font:700 13px/18px Arial;cursor:pointer;}


#${P}-lootx{display:inline-flex!important;align-items:center!important;gap:5px!important;
  flex-wrap:wrap!important;vertical-align:middle!important;margin:4px 0 4px 9px!important;
  padding:5px 9px!important;box-sizing:border-box!important;max-width:100%!important;
  border:1px solid #9160be!important;border-radius:7px!important;
  background:rgba(30,15,47,.95)!important;box-shadow:0 2px 7px rgba(0,0,0,.3)!important;
  font:700 11px/1.35 Arial,sans-serif!important;color:#ead2ff!important;}
#${P}-lootx .${P}-lx-name{color:#c9a4ed!important;}
#${P}-lootx .${P}-lx-total{color:#f4ddff!important;font-variant-numeric:tabular-nums;}
#${P}-lootx .${P}-lx-status{color:#b7a4c9!important;font-size:10px!important;}
#${P}-lootx.is-partial{border-style:dashed!important;}
#waveQolPanel .qol-attacks .btnQuickJoinAttack{white-space:normal;min-width:0;text-align:center;line-height:1.25;}
@media (min-width:601px){#waveQolPanel .qol-attacks .btnQuickJoinAttack{flex:1 1 0;max-width:220px;}}

#${P}-warning{display:flex!important;flex-wrap:wrap!important;gap:4px 10px!important;
  align-items:center!important;justify-content:space-between!important;box-sizing:border-box!important;
  max-width:100%!important;margin:6px 0 9px!important;padding:7px 10px!important;
  border:1px solid #467b72!important;border-radius:8px!important;background:rgba(9,27,29,.94)!important;
  color:#c9f4ed!important;text-align:left!important;font:700 11px/1.35 Arial,sans-serif!important;
  font-variant-numeric:tabular-nums!important;pointer-events:none!important;}
#${P}-warning .${P}-w-detail{font-weight:400!important;color:#adc3c6!important;font-size:10px!important;}
#${P}-warning.is-warning{border-color:#ab7733!important;background:rgba(48,31,11,.96)!important;color:#ffdda5!important;}
#${P}-warning.is-urgent,#${P}-warning.is-reached{border-color:#c95555!important;background:rgba(61,16,22,.96)!important;color:#ffc3c3!important;}
#${P}-warning.is-unknown{border-color:#667082!important;}

/* claim (opt-in) */
.${P}-slot-claim{display:flex!important;flex-wrap:wrap!important;align-items:center!important;
  gap:6px!important;margin:8px 0 0!important;}
.${P}-claim-btn{min-height:36px!important;padding:6px 14px!important;border-radius:8px!important;
  border:1px solid #39a578!important;background:#123524!important;color:#c8f7d8!important;
  font:700 12px/1.2 Arial,sans-serif!important;cursor:pointer!important;}
.${P}-claim-btn:disabled{opacity:.6!important;cursor:wait!important;}
.${P}-claim-msg{font:600 11px/1.3 Arial,sans-serif!important;color:#c8f7d8!important;white-space:normal!important;}
.${P}-slot-claim.is-done .${P}-claim-msg{color:#8be3b8!important;}
.${P}-slot-claim.is-error .${P}-claim-msg{color:#ffb3bf!important;}
.${P}-slot-claim.is-unsure .${P}-claim-msg{color:#ffdda5!important;}
.monster-card.${P}-claimed{opacity:.6!important;}
/* Loot Gained popup */
#${P}-loot-modal{position:fixed!important;inset:0!important;z-index:10080!important;display:flex!important;
 align-items:center!important;justify-content:center!important;padding:16px!important;box-sizing:border-box!important;
 background:rgba(5,6,12,.72)!important;font-family:Arial,sans-serif!important;}
#${P}-loot-modal[hidden]{display:none!important;}
.${P}-lm-box{width:min(420px,94vw)!important;max-height:86dvh!important;display:flex!important;flex-direction:column!important;
 background:#1a1b25!important;border:1px solid #3a3d5a!important;border-radius:14px!important;
 box-shadow:0 18px 48px rgba(0,0,0,.6)!important;color:#e6e8f5!important;overflow:hidden!important;}
.${P}-lm-title{font:800 20px/1.2 Georgia,serif!important;color:#ffd369!important;text-align:center!important;padding:16px 14px 2px!important;}
.${P}-lm-sub{font:600 12px/1.35 Arial,sans-serif!important;color:#aab0cc!important;text-align:center!important;padding:0 14px 10px!important;}
.${P}-lm-chips{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:6px!important;padding:0 12px 12px!important;}
.${P}-lm-chip{font:700 13px/1 Arial,sans-serif!important;padding:7px 10px!important;border-radius:999px!important;
 background:#24263a!important;border:1px solid #3a3d5a!important;white-space:nowrap!important;}
.${P}-lm-chip.is-exp{color:#c9b3ff!important;border-color:#6a4fc0!important;}
.${P}-lm-chip.is-gold{color:#ffd369!important;border-color:#a98340!important;}
.${P}-lm-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;
 padding:4px 12px 12px!important;overflow-y:auto!important;min-height:0!important;}
.${P}-lm-item{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:6px!important;
 padding:8px 4px!important;border-radius:10px!important;background:#12131a!important;border:1px solid #2b2d44!important;text-align:center!important;}
.${P}-lm-item img{width:56px!important;height:56px!important;object-fit:contain!important;border-radius:8px!important;}
.${P}-lm-icon{width:56px!important;height:56px!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:26px!important;}
.${P}-lm-name{font:600 12px/1.25 Arial,sans-serif!important;color:#e6e8f5!important;overflow-wrap:anywhere!important;}
.${P}-lm-qty{position:absolute!important;top:4px!important;right:6px!important;font:800 11px/1 Arial,sans-serif!important;color:#8be3b8!important;}
.${P}-lm-empty{grid-column:1/-1!important;font:600 13px/1.4 Arial,sans-serif!important;color:#aab0cc!important;text-align:center!important;padding:6px!important;}
.${P}-lm-note{font:12px/1.4 Arial,sans-serif!important;color:#c8cce8!important;padding:0 14px 10px!important;white-space:pre-line!important;}
.${P}-lm-actions{display:flex!important;justify-content:center!important;padding:10px 12px 14px!important;border-top:1px solid #2b2d44!important;}
.${P}-lm-close{min-height:44px!important;min-width:180px!important;padding:8px 18px!important;border-radius:10px!important;border:0!important;
 background:#4b5ef5!important;color:#fff!important;font:700 15px/1 Arial,sans-serif!important;cursor:pointer!important;}
.${P}-lm-close:disabled{opacity:.7!important;cursor:wait!important;}

#${P}-settings{box-sizing:border-box;max-width:100%;margin:6px 0 8px;padding:4px 8px;
  border:1px solid rgba(90,99,133,.6);border-radius:8px;background:rgba(12,18,32,.92);
  color:#dae2f3;text-align:left;font:11px/1.4 Arial,sans-serif;}
#${P}-settings summary{cursor:pointer;font-weight:700;color:#acb9d4;}
#${P}-settings .${P}-legacy{margin-left:6px;color:#ffb3bf;}
#${P}-settings .${P}-opts{display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0 4px;}
#${P}-settings label{display:inline-flex;align-items:center;gap:5px;min-height:28px;cursor:pointer;}
#${P}-settings button{padding:3px 8px;border:1px solid #536079;border-radius:5px;
  background:#182136;color:#dae2f3;font:700 11px Arial,sans-serif;cursor:pointer;}
#${P}-settings .${P}-diag{margin-top:4px;color:#9caaca;font-size:10px;}

@media(max-width:600px){
  .${P}-slot-timer{font-size:10px!important;padding:3px 5px!important;}
  #${P}-lootx{margin-left:5px!important;padding:5px 6px!important;}
  #${P}-warning{padding:6px 8px!important;}
}`;
        (document.head || document.documentElement).appendChild(style);
    }

    // ----------------------------------------------------------------- slots

    const getSlot = (card, name) => card.querySelector(`:scope > .${P}-slot-${name}`);

    function ensureSlot(card, name) {
        let node = getSlot(card, name);
        if (node) return node;
        node = el('div', `${P}-slot ${P}-slot-${name}`);
        if (name === 'timer' || name === 'claim') {
            card.append(node);
        } else {
            const stats = card.querySelector(':scope > .monster-stats');
            const anchor = name === 'loot' ? getSlot(card, 'metrics') || stats : stats;
            if (anchor) anchor.insertAdjacentElement('afterend', node);
            else card.append(node);
        }
        return node;
    }

    function removeSlot(card, name) {
        getSlot(card, name)?.remove();
        if (name === 'timer') untrackTimer(card);
    }

    function ensurePositioned(card) {
        if (positioned.has(card)) return;
        positioned.add(card);
        if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    }

    // --------------------------------------------------------------- metrics

    function computeExp(damage, t, cardMaxHp) {
        const cap = t.capDamage > 0 ? t.capDamage
            : t.capFraction > 0 && cardMaxHp > 0 ? Math.ceil(cardMaxHp * t.capFraction) : null;
        const counted = cap === null ? damage : Math.min(damage, cap);
        return { exp: Math.max(0, Math.floor(counted * t.rate)), cap, capped: cap !== null && damage >= cap };
    }

    function expInfo(e) {
        if (e.damage === null) {
            return { text: '—', state: 'unknown', title: 'Personal damage not present on the card' };
        }
        if (e.damage === 0) {
            return { text: '0', state: 'zero', title: 'No recorded damage; expected EXP is zero.' };
        }
        const t = e.key ? typeData.get(e.key) : null;
        if (t && t.rewardCapped) {
            const r = t.rate !== null ? computeExp(e.damage, t, e.maxHp) : null;
            return {
                text: '0 ⚠', state: 'capped',
                title: [
                    "Battle page: you're above this monster's reward cap (no EXP/Gold on kill).",
                    r ? `Without the reward cap the formula would give ~${fmt.format(r.exp)}.` : ''
                ].filter(Boolean).join('\n')
            };
        }
        if (t && t.rate !== null) {
            const r = computeExp(e.damage, t, e.maxHp);
            const lines = [
                `Estimated EXP: ~${fmt.format(r.exp)}`,
                `Recorded damage: ${fmt.format(e.damage)}`,
                `EXP / DMG: ${t.rate}`,
                r.cap === null ? 'EXP cap unknown; estimate could be overstated.'
                    : `Damage cap: ${fmt.format(r.cap)}${r.capped ? ' (reached)' : ''}`,
                'Approximation: server bonuses, level soft-cap scaling and rounding are not applied.'
            ];
            return {
                text: `~${fmt.format(r.exp)}`,
                state: 'ok',
                title: lines.filter(Boolean).join('\n')
            };
        }
        const error = e.key ? typeErrors.get(e.key) : 'Encounter ID missing';
        if (t || error) {
            return {
                text: '—', state: 'unavailable',
                title: `${error || 'EXP / DMG not found on the battle page'}. Use ⚙ Wave Suite → Retry failed, or refresh.`
            };
        }
        return { text: '…', state: 'loading', title: 'Loading EXP formula in the background…' };
    }

    function renderMetrics(e) {
        const node = ensureSlot(e.card, 'metrics');
        node.classList.toggle('is-dead', e.dead);
        // Dead + ineligible: MY DMG only (Loot Damage showed it; the Companion skipped EXP).
        const exp = S.exp && !(e.dead && e.eligible === '0') ? expInfo(e) : null;
        const sig = [e.dead, e.damage, e.joined, exp?.text, exp?.state, exp?.title].join('|');
        if (node.dataset.sig === sig) return;
        node.dataset.sig = sig;
        node.replaceChildren();

        const dmgText = e.damage === null ? '—' : fmt.format(e.damage);
        const dmg = el('span', `${P}-dmg`, `MY DMG ${dmgText}`);
        dmg.classList.toggle('is-zero', e.damage === 0);
        dmg.title = e.dead || e.joined
            ? `Your recorded damage: ${dmgText}`
            : `Not joined; personal damage as shown by the game: ${dmgText}`;
        node.append(dmg);

        if (exp) {
            const x = el('span', `${P}-exp is-${exp.state}`, `EXP ${exp.text}`);
            x.title = exp.title;
            node.append(x);
        }
        node.setAttribute('aria-label', [dmg.textContent, exp ? `EXP ${exp.text}` : ''].filter(Boolean).join(', '));
    }

    // ------------------------------------------------------------------ loot

    function qualifies(item, damage) {
        return item.requirement === null || damage === null ? null : damage >= item.requirement;
    }

    function itemDetail(item, damage) {
        const q = qualifies(item, damage);
        return {
            q,
            lines: [
                item.tier ? `Tier: ${item.tier}` : '',
                item.requirement === null ? 'Damage requirement: unknown'
                    : `Damage requirement: ${fmt.format(item.requirement)}`,
                `My damage: ${damage === null ? '—' : fmt.format(damage)}`,
                q === true ? 'Threshold met: eligible for a drop roll'
                    : q === false ? 'Threshold not met' : 'Eligibility unknown',
                item.drop ? `Drop chance: ${item.drop}` : '',
                item.description
            ].filter(Boolean)
        };
    }

    function renderLoot(e) {
        const node = ensureSlot(e.card, 'loot');
        const t = typeData.get(e.key);
        const error = typeErrors.get(e.key);
        const open = node.dataset.open || '';
        const sig = [e.damage, t?.revision || 0, error || '', open].join('|');
        if (node.dataset.sig === sig) return;
        node.dataset.sig = sig;
        node.replaceChildren();

        const head = el('div', `${P}-loot-head`);
        const count = el('span', `${P}-loot-count`);
        head.append(el('span', `${P}-loot-label`, 'LOOT'), count);
        node.append(head);

        if (!t || !t.hasLootGrid) {
            count.textContent = t || error ? 'Unavailable' : 'Loading…';
            if (error) node.append(el('div', `${P}-note`, `Cannot load loot info: ${error}`));
            else if (t) node.append(el('div', `${P}-note`, 'Battle page did not show a loot table.'));
            return;
        }
        if (!t.items.length) {
            count.textContent = 'No items';
            return;
        }

        const strip = el('div', `${P}-loot-items`);
        let met = 0, known = 0;
        t.items.forEach((item, index) => {
            const { q, lines } = itemDetail(item, e.damage);
            if (q !== null) { known++; if (q) met++; }
            const state = q === true ? 'is-met' : q === false ? 'is-locked' : 'is-unknown';
            const button = el('button', `${P}-item ${state}`);
            button.type = 'button';
            button.dataset.index = String(index);
            button.title = [item.name, ...lines].join('\n');
            button.setAttribute('aria-expanded', String(open === String(index)));
            button.setAttribute('aria-label',
                `${item.name}: ${q === true ? 'threshold met' : q === false ? 'threshold not met' : 'unknown threshold'}`);
            if (item.image) {
                const img = el('img');
                img.src = item.image;
                img.alt = '';
                img.loading = 'lazy';
                img.decoding = 'async';
                button.append(img);
            } else {
                button.textContent = '?';
            }
            strip.append(button);
        });
        count.textContent = known === t.items.length
            ? `${met}/${t.items.length} met` : `${met}/${known} known met`;
        count.title = 'Damage thresholds met for this encounter';
        node.append(strip);

        if (t.lootVaries) {
            node.append(el('div', `${P}-note`,
                '⚠ Loot differs between encounters of this type; showing one sample.'));
        }

        const item = open !== '' ? t.items[Number(open)] : null;
        if (item) {
            const { q, lines } = itemDetail(item, e.damage);
            const box = el('div', `${P}-detail`);
            box.append(el('b', '', item.name));
            for (const line of lines) {
                const row = el('div', '', line);
                if (/^Threshold/.test(line)) row.className = q ? 'is-met' : 'is-locked';
                box.append(row);
            }
            const close = el('button', `${P}-detail-close`, '×');
            close.type = 'button';
            close.setAttribute('aria-label', 'Close item details');
            box.append(close);
            node.append(box);
        }
    }

    function toggleLoot(slot, index) {
        slot.dataset.open = slot.dataset.open === index ? '' : index;
        const card = slot.closest('.monster-card');
        if (card) renderLoot(readCard(card));
    }

    // ---------------------------------------------------------------- timers

    const resizer = typeof ResizeObserver === 'function'
        ? new ResizeObserver(list => {
            for (const entry of list) {
                const card = entry.target.closest('.monster-card');
                if (card) positionTimer(card);
            }
        })
        : null;

    function positionTimer(card) {
        const t = timers.get(card);
        if (!t || !card.isConnected) return;
        const img = t.image?.isConnected ? t.image.getBoundingClientRect() : null;
        if (!img || !img.width || !img.height) return;
        const box = card.getBoundingClientRect();
        t.node.style.setProperty(`--${P}-timer-x`,
            `${Math.round(img.left + img.width / 2 - box.left - card.clientLeft)}px`);
        t.node.style.setProperty(`--${P}-timer-y`,
            `${Math.round(img.bottom - box.top - card.clientTop - 6)}px`);
    }

    function trackTimer(e) {
        const node = ensureSlot(e.card, 'timer');
        if (!node.firstChild) {
            node.append(document.createTextNode('⏳ …'));
            node.setAttribute('aria-label', 'Monster auto-death countdown');
        }
        const image = e.card.querySelector(':scope > img.monster-img') ||
            e.card.querySelector('img.monster-img');
        let t = timers.get(e.card);
        const fresh = !t;
        if (!t) {
            t = { image: null };
            timers.set(e.card, t);
            resizer?.observe(e.card);
        }
        Object.assign(t, { id: e.id, key: e.key, node });
        if (t.image !== image) {
            if (t.image) resizer?.unobserve(t.image);
            t.image = image;
            if (image) {
                resizer?.observe(image);
                if (!image.complete) {
                    image.addEventListener('load', () => positionTimer(e.card), { once: true });
                }
            }
        }
        if (fresh && !resizer) positionTimer(e.card);
    }

    function untrackTimer(card) {
        const t = timers.get(card);
        if (!t) return;
        resizer?.unobserve(card);
        if (t.image) resizer?.unobserve(t.image);
        timers.delete(card);
    }

    // Shared type estimate: earliest verified deadline of this type that is still
    // in the future (conservative); if all have passed, the latest one.
    function sampleDeadline(key) {
        const known = (groups.get(key)?.living || [])
            .map(e => deadlines.get(e.id)).filter(ms => ms != null);
        if (!known.length) return null;
        const now = Date.now();
        const future = known.filter(ms => ms > now);
        return future.length ? Math.min(...future) : Math.max(...known);
    }

    function tick() {
        const selection = selectedCards().map(monsterId).join(',');
        if (selection !== lastSelection) {
            lastSelection = selection;
            scheduleScan();
        }
        if (!S.timers) return;

        const samples = new Map();
        for (const key of groups.keys()) samples.set(key, sampleDeadline(key));

        for (const [card, t] of timers) {
            if (!card.isConnected) continue;
            const exact = deadlines.get(t.id) ?? null;
            const sample = exact === null ? samples.get(t.key) ?? null : null;
            const ms = exact ?? sample;
            const estimated = exact === null && ms !== null;
            const left = secondsLeft(ms);
            const failed = deadlineErrors.has(t.id) || groupDeadlineFailed(t.key);

            const label = left === null
                ? (failed ? '⏳ Unavailable' : '⏳ Loading…')
                : left === 0
                    ? (estimated ? '⏳ ~Time reached' : '⏳ Time reached')
                    : `⏳ ${estimated ? '~' : ''}${clock(left)}`;
            const text = t.node.firstChild;
            if (text && text.nodeValue !== label) text.nodeValue = label;

            const cl = t.node.classList;
            cl.toggle('is-estimated', estimated);
            cl.toggle('is-unknown', left === null);
            cl.toggle('is-reached', left === 0);
            cl.toggle('is-urgent', left !== null && left > 0 && left <= 120);
            cl.toggle('is-warning', left !== null && left > 120 && left <= 300);

            const group = groups.get(t.key);
            setTitle(t.node, ms === null
                ? (failed ? `Deadline unavailable: ${deadlineErrors.get(t.id) || 'type sample failed'}`
                    : 'Fetching a deadline for this monster type…')
                : `${estimated ? 'ESTIMATED from another encounter of this type' : 'VERIFIED for this encounter'}\n` +
                  `Monster type: ${group?.name || 'Unknown'} (${group?.living.length || 0} living on page)\n` +
                  `Auto-death: ${new Date(ms).toLocaleString()}\n` +
                  `Encounter ID: ${t.id}`);
        }
        updateWarning();
    }

    // ------------------------------------------------------ page-level widgets

    let warning = null, warningLabel = null, warningDetail = null;

    function ensureWarning() {
        const buttons = [...document.querySelectorAll('.btnQuickJoinAttack')];
        if (!S.timers || !buttons.length) {
            warning?.remove();
            return;
        }
        if (!warning) {
            warning = el('div');
            warning.id = `${P}-warning`;
            warning.setAttribute('role', 'status');
            warning.setAttribute('aria-live', 'off');
            const main = el('strong');
            const detail = el('span', `${P}-w-detail`);
            warningLabel = document.createTextNode('⏳ Selected: 0/10');
            warningDetail = document.createTextNode('Loading deadlines…');
            main.append(warningLabel);
            detail.append(warningDetail);
            warning.append(main, detail);
            warning.title = 'Unselected timers are estimates. Selected encounters are verified individually.';
        }
        if (!warning.isConnected) {
            const parent = buttons[0].parentElement;
            const anchor = parent && buttons.every(b => b.parentElement === parent) ? parent : buttons[0];
            anchor.insertAdjacentElement('beforebegin', warning);
        }
    }

    // ------------------------------------------------ 1000-stamina button (0.12.0)

    let quickLock = null;

    function ensureQuick1000() {
        const panel = document.getElementById('waveQolPanel');
        const lender = panel?.querySelector('.btnQuickJoinAttack[data-skill-id="-4"]');
        if (!lender || panel.querySelector('.btnQuickJoinAttack[data-skill-id="-5"]')) return;
        const b = el('button', 'btn btnQuickJoinAttack', '⚡ Quick Join & Attack (1000)');
        b.type = 'button';
        b.dataset.skillId = '-5';
        b.dataset.stam = '1000';
        b.style.cssText = lender.style.cssText;
        b.addEventListener('click', event => {
            event.stopImmediatePropagation();
            if (lender.disabled) return;
            // Up to 10 targets at 1000 each: ask first when the shown stamina can't cover them all.
            const n = Math.min(document.querySelectorAll('.pickMonster:checked').length, MAX_SELECTED);
            const have = num(document.getElementById('stamina_span')?.textContent);
            if (n && have !== null && have < n * 1000 &&
                !window.confirm(`${n} × 1,000 stamina = ${fmt.format(n * 1000)}, but you have ${fmt.format(have)}. Attack anyway?`)) return;
            // The game's handler reads these two values before its first await, so they can go straight back.
            const { skillId, stam } = lender.dataset;
            try {
                lender.dataset.skillId = '-5';
                lender.dataset.stam = '1000';
                lender.click();
            } finally {
                lender.dataset.skillId = skillId;
                lender.dataset.stam = stam;
            }
        });
        lender.insertAdjacentElement('afterend', b);
        // The game disables only its own buttons while it works through the targets; follow them.
        const sync = () => { b.disabled = lender.disabled; b.style.opacity = lender.style.opacity; };
        quickLock?.disconnect();
        quickLock = new MutationObserver(sync);
        quickLock.observe(lender, { attributes: true, attributeFilter: ['disabled', 'style'] });
        sync();
    }

    function updateWarning() {
        if (!warning?.isConnected) return;
        const items = selectedCards().map(card => {
            const id = monsterId(card);
            return { card, ms: id ? deadlines.get(id) ?? null : null };
        });
        const known = items.filter(i => i.ms !== null);
        const missing = items.length - known.length;
        const passed = items.filter(i => i.card.dataset.dead === '1' ||
            (i.ms !== null && secondsLeft(i.ms) === 0)).length;
        const earliest = known.length ? Math.min(...known.map(i => i.ms)) : null;
        const left = secondsLeft(earliest);

        warning.classList.remove('is-warning', 'is-urgent', 'is-reached', 'is-unknown');

        if (!items.length) {
            const total = [...groups.values()].reduce((sum, g) => sum + g.living.length, 0);
            warningLabel.nodeValue = `⏳ 0/${MAX_SELECTED} selected · ${total} encounters / ${groups.size} types`;
            warningDetail.nodeValue = 'Unselected timers estimated · Select targets for exact verification';
            return;
        }
        warningLabel.nodeValue = `⏳ ${items.length}/${MAX_SELECTED} selected · Earliest verified: ${
            left === null ? 'checking…' : left === 0 ? 'deadline reached' : clock(left)}`;

        if (passed) {
            warning.classList.add('is-reached');
            warningDetail.nodeValue = `${passed} verified deadline(s) reached · Refresh to confirm state`;
        } else if (left !== null && left <= 30) {
            warning.classList.add('is-urgent');
            warningDetail.nodeValue = `HIGH RISK · ${known.length}/${items.length} verified · Sequential attacks`;
        } else if (left !== null && left <= 60) {
            warning.classList.add('is-warning');
            warningDetail.nodeValue = `CAUTION · ${known.length}/${items.length} verified · May expire mid-batch`;
        } else if (missing) {
            warning.classList.add('is-unknown');
            warningDetail.nodeValue = `${known.length}/${items.length} verified · Cannot assess all targets yet`;
        } else {
            warningDetail.nodeValue = 'All selected deadlines individually verified · Batch timing varies';
        }
    }

    let lootx = null;

    function ensureLootX() {
        const button = document.getElementById('btnLootX');
        const input = document.getElementById('lootCount');
        if (!S.exp || !button || !input) {
            lootx?.remove();
            return false;
        }
        if (!lootx) {
            lootx = el('span');
            lootx.id = `${P}-lootx`;
            lootx.setAttribute('role', 'status');
            lootx.setAttribute('aria-live', 'polite');
            lootx.append(
                el('span', `${P}-lx-name`, '✦ Expected EXP:'),
                el('span', `${P}-lx-total`),
                el('span', `${P}-lx-status`)
            );
        }
        if (lootx.previousElementSibling !== button) button.insertAdjacentElement('afterend', lootx);
        return true;
    }

    // Mirrors native Loot X: the first N eligible cards in DOM order.
    function renderLootX() {
        const keys = new Set();
        if (!ensureLootX()) return keys;
        const entered = Number.parseInt(document.getElementById('lootCount').value || '1', 10);
        const count = Number.isFinite(entered) ? Math.max(1, entered) : 1;
        const targets = [...document.querySelectorAll(ELIGIBLE)]
            .slice(0, count)
            .filter(card => Boolean(Number.parseInt(card.dataset.monsterId, 10)));

        let total = 0, known = 0, flagged = 0;
        const problems = [];
        for (const card of targets) {
            const e = entryOf.get(card) || readCard(card);
            if (e.damage === 0) { known++; continue; }
            if (e.damage === null) { problems.push('A monster has no valid damage value'); continue; }
            const t = e.key ? typeData.get(e.key) : null;
            if (t && t.rewardCapped) {
                known++;
                flagged++;
            } else if (t && t.rate !== null) {
                total += computeExp(e.damage, t, e.maxHp).exp;
                known++;
            } else if (e.key && typeErrors.has(e.key)) {
                problems.push(`${e.name}: ${typeErrors.get(e.key)}`);
            } else if (t) {
                problems.push(`${e.name}: EXP / DMG not found on battle page`);
            } else if (e.key) {
                keys.add(e.key);
            }
        }

        const n = targets.length;
        const complete = known === n;
        const [, totalLabel, statusLabel] = lootx.children;
        setText(totalLabel, !n ? '—' : !known ? 'Calculating…'
            : `~${fmt.format(total)}${complete ? '' : '+'} EXP${flagged ? ' ⚠' : ''}`);
        setText(statusLabel, !n ? '(no eligible monsters)' : `(${known}/${n} ready)`);
        lootx.classList.toggle('is-partial', !complete);
        setTitle(lootx, [
            `Native Loot X quantity: ${count}`,
            `Eligible monsters counted: ${n}`,
            `EXP calculations ready: ${known}/${n}`,
            flagged ? `⚠ ${flagged} target(s) above your reward cap, counted as 0 EXP.` : '',
            ...[...new Set(problems)],
            'Read-only estimate; Veyra may apply additional EXP modifiers.'
        ].filter(Boolean).join('\n'));
        return keys;
    }

    // -------------------------------------------------------------- settings UI

    let settingsBox = null;

    function ensureSettings() {
        const anchor = document.querySelector('.monster-container');
        if (!anchor) return;
        if (!settingsBox) {
            settingsBox = el('details');
            settingsBox.id = `${P}-settings`;
            const summary = el('summary', '', '⚙ Wave Suite');
            const legacy = el('span', `${P}-legacy`, '⚠ An old wave script is still enabled — disable it');
            legacy.hidden = true;
            summary.append(legacy);
            const opts = el('div', `${P}-opts`);
            for (const [key, label] of [['timers', 'Expiry timers'], ['loot', 'Loot thresholds'],
                ['exp', 'Expected EXP'], ['claim', 'Claim buttons on dead cards']]) {
                const wrap = el('label');
                const box = el('input');
                box.type = 'checkbox';
                box.dataset.setting = key;
                box.checked = S[key];
                wrap.append(box, document.createTextNode(label));
                opts.append(wrap);
            }
            const retry = el('button', '', 'Retry failed');
            retry.type = 'button';
            retry.dataset.action = 'retry';
            opts.append(retry);
            settingsBox.append(summary, opts, el('div', `${P}-diag`));
        }
        // Placed once. If another script (the mobile layout) moves it, leave it there.
        if (!settingsBox.isConnected) anchor.insertAdjacentElement('beforebegin', settingsBox);

        const diag = settingsBox.querySelector(`.${P}-diag`);
        setText(diag, [
            `v${VERSION}`,
            `${typeData.size} type(s) loaded${typeErrors.size ? `, ${typeErrors.size} failed` : ''}`,
            `${stats.requests} request(s)${stats.failed ? `, ${stats.failed} failed` : ''}`,
            `${inFlight.size} running, ${wanted.size} queued`,
            stats.lootMismatch ? `loot-table mismatches: ${stats.lootMismatch}` : '',
            claimSummary(),
            rewardCapSummary()
        ].filter(Boolean).join(' · '));
    }

    // Open question 3: what does the card's native data-rewardcap mean? Show its
    // values next to how many types the battle page flagged, so the two can be compared.
    function rewardCapSummary() {
        const counts = new Map();
        for (const e of entries) {
            const v = e.card.getAttribute('data-rewardcap');
            if (v !== null) counts.set(v, (counts.get(v) || 0) + 1);
        }
        const flagged = [...typeData.values()].filter(t => t.rewardCapped).length;
        if (!counts.size && !flagged) return '';
        const attr = [...counts].map(([v, n]) => `${v || '""'}×${n}`).join(', ');
        return `reward cap: ${flagged} type(s) flagged${attr ? `; data-rewardcap ${attr}` : ''}`;
    }

    function applySettings() {
        if (!S.claim) restoreLabels();
        settingsBox?.querySelectorAll('input[data-setting]').forEach(box => { box.checked = S[box.dataset.setting]; });
        for (const card of [...timers.keys()]) untrackTimer(card);
        document.querySelectorAll(`.${P}-slot`).forEach(node => node.remove());
        scan();
    }

    function retryFailed() {
        for (const map of [typeErrors, typeAttempts, deadlineErrors, fetchFailed, groupFailures]) map.clear();
        document.querySelectorAll(`.${P}-slot`).forEach(node => { delete node.dataset.sig; });
        scan();
    }

    function checkLegacy() {
        const found = !!document.querySelector(LEGACY);
        const badge = settingsBox?.querySelector(`.${P}-legacy`);
        if (badge) badge.hidden = !found;
        if (found && !legacyWarned) {
            legacyWarned = true;
            warn('An old standalone wave script is still running. Disable it: the suite replaces it, ' +
                'and running both duplicates badges and battle.php requests.');
        }
    }

    // ------------------------------------------------------------ claim
    // One tap = the game's own "Claim Loot" button pressed on that card's battle page,
    // loaded in a hidden same-origin frame. The suite never builds the loot request.

    const SUCCESS_RE = /Loot processed[^]{0,40}?earned\s+([\d,]+)\s*EXP(?:\s*and\s*([\d,]+)\s*Gold)?/i;
    const FAIL_RE = /\b(already (?:claimed|looted)|not eligible|cannot (?:claim|loot)|failed|error|expired|too late)\b[^\n]{0,80}/i;

    const cardById = id => document.querySelector(`.monster-card[data-monster-id="${id}"]`);

    function claimSummary() {
        if (!stats.claims) return '';
        const r = stats.ratios;
        const avg = r.length ? r.reduce((a, b) => a + b, 0) / r.length : null;
        return `claims: ${stats.claims}` + (avg === null ? '' :
            `, real EXP vs estimate ${avg >= 1 ? '+' : ''}${((avg - 1) * 100).toFixed(1)}% avg (${r.length})`) +
            (lootRecon.endpoint || lootRecon.fields
                ? ` · game loot request: ${lootRecon.endpoint || '?'} (${lootRecon.fields || '?'})` : '');
    }

    function relabelNative(card) {
        // The native dead-card button opens the battle page; once Claim exists it's a "View".
        for (const node of card.querySelectorAll('a, button')) {
            if (node.closest(OWN) || !/^\W*loot\W*$/i.test(clean(node.textContent))) continue;
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            for (let t = walker.nextNode(); t; t = walker.nextNode()) {
                if (!/\bLoot\b/.test(t.nodeValue) || relabeled.has(t)) continue;
                relabeled.set(t, t.nodeValue);
                t.nodeValue = t.nodeValue.replace(/\bLoot\b/, 'View');
            }
        }
    }

    function restoreLabels() {
        for (const [t, original] of relabeled) if (t.isConnected) t.nodeValue = original;
        relabeled.clear();
    }

    function renderClaim(e) {
        const node = ensureSlot(e.card, 'claim');
        const c = claims.get(e.id);
        const sig = c ? `${c.state}|${c.text}` : 'idle';
        if (node.dataset.sig === sig) return;
        node.dataset.sig = sig;
        node.replaceChildren();
        node.className = `${P}-slot ${P}-slot-claim${c ? ` is-${c.state}` : ''}`;
        if (!c || c.state === 'error' || c.state === 'queued' || c.state === 'working') {
            const label = !c ? '🎁 Claim' : c.state === 'error' ? 'Try again'
                : c.state === 'queued' ? 'Queued…' : 'Claiming…';
            const b = el('button', `${P}-claim-btn`, label);
            b.type = 'button';
            b.dataset.claimId = e.id;
            b.disabled = !!c && c.state !== 'error';
            b.title = 'Claims this card\'s loot by pressing the game\'s own Claim Loot button on its battle page';
            node.append(b);
        }
        if (c && c.text && c.state !== 'queued' && c.state !== 'working') {
            // is-unsure: message only, no button (see runClaims)
            const msg = el('span', `${P}-claim-msg`, c.text);
            if (c.title) msg.title = c.title;
            node.append(msg);
        }
    }

    function rerenderClaim(id) {
        const card = cardById(id);
        if (card) renderCard(readCard(card));
    }

    function queueClaim(id) {
        if (!/^\d+$/.test(id || '') || !S.claim) return;
        const c = claims.get(id);
        if (c && c.state !== 'error') return; // one claim per card; 'unsure' never retries
        const card = cardById(id);
        const e = card ? readCard(card) : null;
        const t = e?.key ? typeData.get(e.key) : null;
        const est = e && e.damage > 0 && t && t.rate !== null && !t.rewardCapped
            ? computeExp(e.damage, t, e.maxHp).exp : null;
        claims.set(id, { state: 'queued', text: '', est });
        claimQueue.push(id);
        rerenderClaim(id);
        runClaims();
    }

    async function runClaims() {
        if (claimBusy || !claimQueue.length) return;
        claimBusy = true;
        const id = claimQueue.shift();
        const record = claims.get(id);
        record.state = 'working';
        rerenderClaim(id);
        try {
            const r = await claimViaPage(id);
            const parts = [];
            if (r.exp !== null) parts.push(`+${fmt.format(r.exp)} EXP`);
            if (r.gold !== null) parts.push(`+${fmt.format(r.gold)} Gold`);
            const itemsText = r.items.length
                ? r.items.map(i => i.qty > 1 ? `${i.name} ×${i.qty}` : i.name).join(', ')
                : r.itemsKnown ? 'no item' : '';
            if (itemsText) parts.push(itemsText);
            record.state = 'done';
            record.text = `✓ ${parts.join(' · ') || 'Claimed'}`;
            record.title = [
                r.message,
                r.note,
                record.est !== null && r.exp !== null
                    ? `Estimate was ~${fmt.format(record.est)} (${r.exp >= record.est ? '+' : ''}${((r.exp / record.est - 1) * 100).toFixed(1)}%)` : ''
            ].filter(Boolean).join('\n');
            stats.claims++;
            if (record.est > 0 && r.exp !== null) stats.ratios.push(r.exp / record.est);
            const card = cardById(id);
            if (card) {
                card.classList.add(`${P}-claimed`);
                // Keeps native Loot X, the EXP total and the mobile #n badges off this card.
                card.setAttribute('data-eligible', '0');
            }
            log('Claimed', id, r);
            showLootModal(r, cardById(id)?.getAttribute('data-name') || '');
        } catch (err) {
            if (err?.already) {
                record.state = 'done';
                record.text = '✓ Already claimed';
                record.title = 'The battle page shows this loot as already claimed.';
                const card = cardById(id);
                if (card) { card.classList.add(`${P}-claimed`); card.setAttribute('data-eligible', '0'); }
                return;
            }
            if (err?.submitted) {
                record.state = 'unsure';
                record.text = `⚠ ${err.message || 'Not confirmed'}: check with View`;
                record.title = 'Claim Loot was pressed but no result was confirmed. No retry is offered, so it can\'t be claimed twice. Open View to check.';
            } else {
                record.state = 'error';
                record.text = `✗ ${err?.message || 'Claim failed'} (nothing was sent)`;
                record.title = 'Claim Loot was never pressed, so it is safe to try again.';
            }
            warn('Claim failed', id, err);
        } finally {
            claimBusy = false;
            rerenderClaim(id);
            ensureSettings();
            if (claimQueue.length) setTimeout(runClaims, CLAIM_GAP_MS);
            else if (reloadPending) location.reload();
        }
    }

    function findClaimButton(doc) {
        // The battle page's own Claim Loot button is #loot-button (same template as guild
        // dungeons; the Guild Dungeon Suite checks for it). Text match is the fallback.
        const native = doc.getElementById('loot-button');
        if (native && !native.disabled && !native.classList.contains('disabled')) return native;
        return [...doc.querySelectorAll('button, a, input[type="button"], input[type="submit"]')]
            .find(b => /claim\s*loot/i.test(clean(b.textContent || b.value)) &&
                !b.disabled && !b.classList.contains('disabled'));
    }

    // Records which endpoint and field names the game's Claim Loot handler uses, so a
    // later version could send the request directly. Names only, never values.
    const lootRecon = { endpoint: '', fields: '' };
    function reconLoot(win, doc) {
        if (lootRecon.endpoint && lootRecon.fields) return;
        try {
            const eps = win.BATTLE_CFG?.endpoints;
            if (eps && typeof eps === 'object') {
                const key = Object.keys(eps).find(k => /^loot$/i.test(k)) || Object.keys(eps).find(k => /loot/i.test(k));
                const value = key ? eps[key] : null;
                if (typeof value === 'string') lootRecon.endpoint = new URL(value, win.location.href).pathname;
            }
        } catch (_) { /* page config unavailable */ }
        const script = [...doc.querySelectorAll('script')].map(n => n.textContent || '')
            .find(t => /ep\(\s*['"]LOOT['"]\s*\)/.test(t));
        if (script) {
            const at = script.search(/ep\(\s*['"]LOOT['"]\s*\)/);
            const near = script.slice(Math.max(0, at - 1500), at + 300);
            const names = [...near.matchAll(/\.set\(\s*['"]([\w-]{1,40})['"]/g)].map(m => m[1]);
            if (names.length) lootRecon.fields = [...new Set(names)].join(', ');
        }
        if (lootRecon.endpoint || lootRecon.fields) {
            log('Game loot request (names only):', lootRecon);
        }
    }

    function pageText(doc) {
        try { return doc.body ? (doc.body.innerText || '') : ''; } catch (_) { return ''; }
    }

    const safeImg = (src, base) => {
        if (!src || typeof src !== 'string') return '';
        try {
            const u = new URL(src, base || location.href);
            return u.origin === location.origin && /^https?:$/.test(u.protocol) ? u.href : '';
        } catch (_) { return ''; }
    };

    // The battle page's own "Loot Gained" popup: tiles of icon + name. Fallback when
    // the loot response couldn't be read. itemsKnown = the popup was found.
    function lootModalItems(doc) {
        const heading = [...doc.querySelectorAll('h1, h2, h3, h4, strong, b, div, span')]
            .find(n => /^\W*loot gained\W*$/i.test(clean(n.textContent)));
        if (!heading) return { items: [], known: false };
        const box = heading.closest('[role="dialog"], [class*="modal"], [class*="popup"]') || heading.parentElement;
        if (!box) return { items: [], known: false };
        const items = [];
        for (const img of box.querySelectorAll('img')) {
            const tile = img.parentElement;
            const caption = clean(tile?.innerText || tile?.textContent || '');
            const name = clean(img.alt) || caption.replace(/\s*[x×]\s*\d+\s*$/i, '');
            if (!name || /^\W*loot gained\W*$/i.test(name)) continue;
            const q = caption.match(/[x×]\s*(\d+)\b|\b(\d+)\s*[x×]/i);
            items.push({ name, img: safeImg(img.getAttribute('src'), doc.baseURI), qty: q ? Number(q[1] || q[2]) : 1, tier: '' });
        }
        return { items, known: true };
    }

    // The game's loot response (JSON), read inside the claim frame only. Field names follow
    // the guild dungeon loot response (exp, gold, items[] of NAME/IMAGE_URL/QTY/TIER, note).
    function fromLootJson(d, base) {
        const pick = (...v) => { for (const x of v) { const n = typeof x === 'object' ? null : num(x); if (n !== null) return n; } return null; };
        const items = [];
        for (const src of [d.items, d.drops, d.loot, d.rewards?.items, d.ranking_rewards]) {
            if (!Array.isArray(src)) continue;
            for (const it of src) {
                if (typeof it === 'string') { if (clean(it)) items.push({ name: clean(it), img: '', qty: 1, tier: '' }); continue; }
                if (!it || typeof it !== 'object') continue;
                const name = clean(it.NAME ?? it.name ?? it.item_name ?? it.title);
                if (!name) continue;
                const qty = pick(it.QTY, it.QUANTITY, it.qty, it.quantity, it.amount);
                items.push({
                    name, qty: qty && qty > 0 ? qty : 1,
                    img: safeImg(it.IMAGE_URL ?? it.image_url ?? it.image ?? it.img ?? it.icon, base),
                    tier: clean(it.TIER ?? it.tier ?? it.rarity)
                });
            }
        }
        const status = clean(d.status ?? d.result).toLowerCase();
        return {
            ok: status === 'success' || status === 'ok' || d.success === true || d.ok === true,
            failed: status === 'error' || status === 'fail' || status === 'failed' || d.success === false,
            exp: pick(d.exp, d.exp_gained, d.expGained, d.rewards?.exp, d.summary?.exp),
            gold: pick(d.gold, d.gold_gained, d.goldGained, d.rewards?.gold, d.summary?.gold),
            items, hasItems: [d.items, d.drops, d.loot, d.rewards?.items].some(Array.isArray),
            note: clean(d.note), message: clean(d.message ?? d.msg)
        };
    }

    // Wraps fetch/XHR in the hidden claim frame only (never the wave page): requests pass
    // through untouched; a JSON response from a URL with "loot" in its path is handed to onJson.
    function watchLootResponse(win, onJson) {
        const isLoot = u => { try { return /loot/i.test(new URL(String(u), win.location.href).pathname); } catch (_) { return false; } };
        try {
            const orig = win.fetch;
            if (typeof orig === 'function') {
                win.fetch = function (input, init) {
                    const p = orig.call(this, input, init);
                    try {
                        if (isLoot(typeof input === 'string' || input instanceof win.URL ? input : input?.url)) {
                            p.then(r => r.clone().json()).then(d => { if (d && typeof d === 'object') onJson(d); }).catch(() => {});
                        }
                    } catch (_) { /* observation only */ }
                    return p;
                };
            }
        } catch (_) { /* fetch not patchable */ }
        try {
            const X = win.XMLHttpRequest?.prototype;
            if (X) {
                const open = X.open, send = X.send;
                X.open = function (m, u, ...rest) { try { this.__vwsLoot = isLoot(u); } catch (_) { /* ignore */ } return open.call(this, m, u, ...rest); };
                X.send = function (...a) {
                    if (this.__vwsLoot) {
                        this.addEventListener('load', () => {
                            try { const d = JSON.parse(this.responseText); if (d && typeof d === 'object') onJson(d); } catch (_) { /* not JSON */ }
                        });
                    }
                    return send.apply(this, a);
                };
            }
        } catch (_) { /* XHR not patchable */ }
    }

    function claimViaPage(id) {
        return new Promise((resolve, reject) => {
            const frame = document.createElement('iframe');
            frame.className = `${P}-claim-frame`;
            frame.setAttribute('aria-hidden', 'true');
            frame.tabIndex = -1;
            frame.style.cssText = 'position:fixed!important;left:-10000px!important;top:0!important;' +
                'width:420px!important;height:900px!important;border:0!important;opacity:0!important;pointer-events:none!important;';
            const url = new URL('/battle.php', location.origin);
            url.searchParams.set('id', id);

            let done = false, clicked = false, preText = '', observer = null, checkTimer = null, json = null;
            let timer = setTimeout(() => finish(new Error('Battle page took too long to load')), CLAIM_LOAD_MS);
            const finish = (err, value) => {
                if (done) return;
                done = true;
                // After the click the claim may have gone through: never offer a retry then.
                if (err && clicked && !err.already) err.submitted = true;
                clearTimeout(timer);
                clearTimeout(checkTimer);
                try { observer?.disconnect(); } catch (_) { /* frame gone */ }
                setTimeout(() => frame.remove(), 400);
                if (err) reject(err); else resolve(value);
            };

            // Toast numbers win (proven live); the loot response adds items, icons and note;
            // the battle page's own popup is the fallback for items.
            const result = (doc, ok) => {
                const j = json ? fromLootJson(json, frame.contentWindow?.location.href) : null;
                const dom = lootModalItems(doc);
                const useJson = j && (j.items.length || j.hasItems);
                return {
                    exp: ok ? num(ok[1]) : j?.exp ?? null,
                    gold: ok && ok[2] ? num(ok[2]) : j?.gold ?? null,
                    items: useJson ? j.items : dom.items,
                    itemsKnown: !!useJson || dom.known,
                    note: j?.note || '',
                    message: ok ? clean(ok[0]) : (j?.message || 'Loot claimed')
                };
            };
            let settle = null;
            const check = (doc) => {
                const text = pageText(doc);
                const ok = text.match(SUCCESS_RE);
                if (ok && !SUCCESS_RE.test(preText)) {
                    // Give the "Loot Gained" popup a moment to fill in.
                    clearTimeout(settle);
                    settle = setTimeout(() => finish(null, result(doc, ok)), 500);
                    return true;
                }
                const bad = text.match(FAIL_RE);
                if (bad && !preText.includes(bad[0])) {
                    finish(new Error(clean(bad[0]).slice(0, 90)));
                    return true;
                }
                return false;
            };

            frame.addEventListener('load', () => {
                if (done) return;
                let win, doc;
                try { win = frame.contentWindow; doc = frame.contentDocument; } catch (_) { /* cross-origin */ }
                if (!doc || !win) return finish(new Error('Battle page not readable'));
                const here = new URL(win.location.href);
                if (here.origin !== location.origin || here.pathname !== '/battle.php' ||
                    here.searchParams.get('id') !== id) {
                    return finish(new Error('Battle page redirected (login?)'));
                }
                if (clicked) {
                    // The page reloaded after the click: read the new page once.
                    if (!check(doc)) {
                        finish(findClaimButton(doc)
                            ? new Error('Page reloaded; loot still unclaimed')
                            : null, { ...result(doc, null), message: 'Page reloaded after Claim Loot' });
                    }
                    return;
                }
                const button = findClaimButton(doc);
                if (!button) {
                    const already = /already\s+(?:claimed|looted)|loot(?:ed)?\s+claimed/i.test(pageText(doc));
                    const err = new Error(already ? 'Already claimed' : 'No Claim Loot button on the battle page');
                    err.already = already;
                    return finish(err);
                }
                reconLoot(win, doc);
                preText = pageText(doc);
                watchLootResponse(win, d => {
                    if (done) return;
                    json = d;
                    const j = fromLootJson(d, win.location.href);
                    if (j.failed && j.message) {
                        const err = new Error(j.message.slice(0, 90));
                        err.already = /already\s+(?:claimed|looted)/i.test(j.message);
                        return finish(err);
                    }
                    // If the toast never shows, the response alone confirms the claim.
                    if (j.ok) setTimeout(() => { if (!done && !settle) finish(null, result(doc, null)); }, 1500);
                });
                clicked = true;
                clearTimeout(timer);
                timer = setTimeout(() => finish(new Error('No confirmation')), CLAIM_RESULT_MS);
                observer = new win.MutationObserver(() => {
                    clearTimeout(checkTimer);
                    checkTimer = setTimeout(() => { if (!done) check(doc); }, 150);
                });
                observer.observe(doc.body, { childList: true, subtree: true, characterData: true });
                button.click();
            });

            frame.src = url.href;
            document.body.appendChild(frame);
        });
    }

    // ------------------------------------------------------------ Loot Gained popup
    // One popup for all claims since the last refresh. "Close & refresh" reloads the page
    // so the EXP bar, gold and counts update; if a claim is still running it waits for it.

    const session = { monsters: 0, exp: 0, gold: 0, expUnknown: false, goldUnknown: false,
        items: new Map(), notes: new Set(), names: [] };
    let lootModal = null;
    let reloadPending = false;

    function closeAndRefresh() {
        if (claimBusy || claimQueue.length) {
            reloadPending = true;
            const b = lootModal?.querySelector(`.${P}-lm-close`);
            if (b) { b.disabled = true; b.textContent = 'Refreshing after current claim…'; }
            return;
        }
        location.reload();
    }

    function showLootModal(r, name) {
        session.monsters++;
        if (r.exp === null) session.expUnknown = true; else session.exp += r.exp;
        if (r.gold === null) session.goldUnknown = true; else session.gold += r.gold;
        for (const it of r.items) {
            const k = `${it.name}|${it.img}`;
            const prev = session.items.get(k);
            session.items.set(k, prev ? { ...prev, qty: prev.qty + it.qty } : { ...it });
        }
        if (r.note) session.notes.add(r.note);
        if (name) session.names.push(name);
        renderLootModal(r);
    }

    function renderLootModal(last) {
        if (!lootModal) {
            lootModal = el('div');
            lootModal.id = `${P}-loot-modal`;
            lootModal.setAttribute('role', 'dialog');
            lootModal.setAttribute('aria-modal', 'true');
            lootModal.setAttribute('aria-labelledby', `${P}-lm-title`);
            // Taps on the backdrop do nothing: only the button closes (it reloads).
            lootModal.addEventListener('click', e => {
                e.stopPropagation();
                if (e.target.closest(`.${P}-lm-close`)) closeAndRefresh();
            });
            document.addEventListener('keydown', e => {
                if (e.key === 'Escape' && lootModal?.isConnected && !lootModal.hidden) closeAndRefresh();
            });
        }
        const box = el('div', `${P}-lm-box`);
        const title = el('div', `${P}-lm-title`, '🎁 Loot Gained');
        title.id = `${P}-lm-title`;
        const n = session.monsters;
        const sub = el('div', `${P}-lm-sub`, n === 1
            ? (session.names[0] || 'Claimed')
            : `${n} monsters claimed · latest: ${session.names[session.names.length - 1] || '?'}`);
        const chips = el('div', `${P}-lm-chips`);
        const chip = (cls, text) => chips.append(el('span', `${P}-lm-chip ${cls}`, text));
        if (n > 1) chip('', `Monsters: ${n}`);
        chip('is-exp', `EXP: +${fmt.format(session.exp)}${session.expUnknown ? '+?' : ''}`);
        chip('is-gold', `Gold: +${fmt.format(session.gold)}${session.goldUnknown ? '+?' : ''}`);
        const itemCount = [...session.items.values()].reduce((a, i) => a + i.qty, 0);
        chip('', `Items: ${fmt.format(itemCount)}`);

        const grid = el('div', `${P}-lm-grid`);
        for (const it of session.items.values()) {
            const tile = el('div', `${P}-lm-item`);
            if (it.tier) tile.title = it.tier;
            if (it.img) {
                const img = el('img');
                img.src = it.img; img.alt = ''; img.loading = 'lazy';
                tile.append(img);
            } else {
                tile.append(el('span', `${P}-lm-icon`, '🎁'));
            }
            tile.append(el('span', `${P}-lm-name`, it.name));
            if (it.qty > 1) tile.append(el('span', `${P}-lm-qty`, `×${fmt.format(it.qty)}`));
            grid.append(tile);
        }
        if (!session.items.size) {
            grid.append(el('div', `${P}-lm-empty`,
                last && !last.itemsKnown ? 'Items not readable this time: check your inventory.' : 'No items dropped.'));
        }
        box.append(title, sub, chips, grid);
        if (session.notes.size) box.append(el('div', `${P}-lm-note`, [...session.notes].join('\n')));
        const actions = el('div', `${P}-lm-actions`);
        const close = el('button', `${P}-lm-close`, reloadPending ? 'Refreshing after current claim…' : 'Close & refresh');
        close.type = 'button';
        close.disabled = reloadPending;
        actions.append(close);
        box.append(actions);
        lootModal.replaceChildren(box);
        lootModal.hidden = false;
        if (!lootModal.isConnected) document.body.append(lootModal);
        if (!reloadPending) close.focus({ preventScroll: true });
    }

    // ------------------------------------------------------------ visibility

    const io = typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(list => {
            let changed = false;
            for (const entry of list) {
                const was = visible.has(entry.target);
                if (entry.isIntersecting) visible.add(entry.target);
                else visible.delete(entry.target);
                if (was !== entry.isIntersecting) changed = true;
            }
            if (changed && wanted.size) scheduleScan();
        }, { rootMargin: '600px 0px' })
        : null;

    // ------------------------------------------------------------ batch modal

    const modalOpen = modal => modal.isConnected && !modal.hidden &&
        getComputedStyle(modal).display !== 'none';

    function attachModal() {
        const modal = document.getElementById('batchAttackModal');
        if (!modal || modal === modalObserved) return;
        modalObserved = modal;
        let wasOpen = modalOpen(modal);
        new MutationObserver(() => {
            const open = modalOpen(modal);
            if (open === wasOpen) return;
            wasOpen = open;
            // Attacks move deadlines: re-verify the selected IDs shortly after the
            // batch starts and again when the modal closes.
            const ids = selectedCards().map(monsterId).filter(Boolean);
            setTimeout(() => { ids.forEach(invalidate); scheduleScan(); }, open ? 1000 : 300);
        }).observe(modal, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    }

    // ------------------------------------------------------------------ scan

    function renderCard(e) {
        const { card } = e;
        ensurePositioned(card);
        if (!e.dead && S.timers && e.id) trackTimer(e);
        else removeSlot(card, 'timer');
        if (e.dead && e.damage === null) removeSlot(card, 'metrics');
        else renderMetrics(e);
        if (!e.dead && S.loot && e.id && e.key) renderLoot(e);
        else removeSlot(card, 'loot');
        if (S.claim && e.dead && e.id && (e.eligible === '1' || claims.has(e.id))) {
            renderClaim(e);
            relabelNative(card);
        } else {
            removeSlot(card, 'claim');
        }
    }

    let groupReport = '';

    function scan() {
        scanTimer = null;
        installStyle();
        const cards = [...document.querySelectorAll(CARD)].filter(card => !card.closest(OWN));
        const current = new Set(cards);
        entries = cards.map(readCard);
        entryOf.clear();
        groups = new Map();
        for (const e of entries) {
            entryOf.set(e.card, e);
            if (e.dead || !e.id || !e.key) continue;
            if (!groups.has(e.key)) groups.set(e.key, { name: e.name, living: [] });
            groups.get(e.key).living.push(e);
        }

        for (const card of cards) {
            if (io && !observedCards.has(card)) { observedCards.add(card); io.observe(card); }
        }
        for (const card of [...visible]) if (!current.has(card)) visible.delete(card);
        for (const card of [...timers.keys()]) if (!current.has(card)) untrackTimer(card);

        for (const e of entries) renderCard(e);

        ensureSettings();
        ensureQuick1000();
        ensureWarning();
        attachModal();
        const lootxKeys = renderLootX();
        plan(lootxKeys);
        tick();
        ensureSettings(); // refresh diagnostics after planning
        checkLegacy();

        const report = [...groups].map(([k, g]) => `${k}=${g.living.length}`).sort().join(';');
        if (report !== groupReport) {
            groupReport = report;
            log(`v${VERSION}: ${entries.length} card(s), ${groups.size} living type(s)`);
        }
    }

    function scheduleScan() {
        if (scanTimer !== null) return;
        scanTimer = setTimeout(scan, 140);
    }

    // --------------------------------------------------------------- wiring

    const WATCH = '.monster-card, .monster-container, .btnQuickJoinAttack, #btnLootX, #lootCount, #batchAttackModal';

    function relevant(records) {
        for (const r of records) {
            const target = r.target.nodeType === 1 ? r.target : r.target.parentElement;
            if (!target || target.closest(OWN)) continue;
            if (r.type === 'attributes') {
                if (target.matches('.monster-card')) return true;
                continue;
            }
            const nodes = [...r.addedNodes, ...r.removedNodes];
            if (nodes.length && nodes.every(n => n.nodeType === 1 && n.matches(OWN))) continue;
            if (target.closest('.monster-card')) {
                if (target.closest('.death-timer')) continue; // native countdown ticks
                return true;
            }
            if (nodes.some(n => n.nodeType === 1 && !n.matches(OWN) &&
                (n.matches(WATCH) || n.querySelector(WATCH)))) return true;
        }
        return false;
    }

    document.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        const item = target.closest(`.${P}-item`);
        const close = target.closest(`.${P}-detail-close`);
        if (item || close) {
            event.preventDefault();
            event.stopPropagation();
            const slot = (item || close).closest(`.${P}-slot-loot`);
            if (slot) toggleLoot(slot, item ? item.dataset.index : slot.dataset.open || '');
            return;
        }
        const claimBtn = target.closest(`.${P}-claim-btn`);
        if (claimBtn) {
            event.preventDefault();
            event.stopPropagation();
            queueClaim(claimBtn.dataset.claimId);
            return;
        }
        if (target.closest(`#${P}-settings [data-action="retry"]`)) {
            retryFailed();
            return;
        }
        if (target.closest('#btnSelectVisible, #btnClearSelect')) setTimeout(scheduleScan, 0);
    }, true);

    document.addEventListener('change', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        if (target.matches(`#${P}-settings input[data-setting]`)) {
            S[target.dataset.setting] = target.checked;
            saveSettings();
            applySettings();
        } else if (target.matches('.pickMonster') || target.id === 'lootCount') {
            scheduleScan();
        }
    });

    document.addEventListener('input', event => {
        if (event.target instanceof Element && event.target.id === 'lootCount') scheduleScan();
    });

    window.addEventListener('resize', () => {
        for (const card of timers.keys()) positionTimer(card);
    }, { passive: true });

    document.documentElement.classList.remove(`${P}-compact`); // left over from 0.9.0
    // Lets other scripts (the mobile layout) detect the suite without waiting for slots.
    document.documentElement.dataset.vwsSuite = VERSION;
    scan();
    setInterval(tick, 1000);

    new MutationObserver(records => {
        if (relevant(records)) scheduleScan();
    }).observe(document.body, {
        subtree: true, childList: true, attributes: true,
        attributeFilter: ['data-dead', 'data-userdmg', 'data-eligible', 'data-joined',
            'data-name', 'data-boss', 'data-monster-id']
    });
})();
