// ==UserScript==
// @name         Veyra - Desktop Compact
// @namespace    veyra-local-tools
// @version      0.2.10
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-desktop-compact.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-desktop-compact.user.js
// @author       Onponmon
// @description  Computer layout for Veyra, borrowed from the Mobile Interface: items, rewards, shops, pets, expeditions and the other lists as short rows with small pictures; smaller tiles on the home page. ☰ menu: links to Guild Dungeons, Olympus, Black Merchant, Legendary Forge, Weekly Leaderboard and Shadow Army. Merchant: a Max button for the quantity. Only the look changes; nothing is sent to the game. Does nothing on phones.
// @match        https://demonicscans.org/*
// @match        https://www.demonicscans.org/*
// @match        https://veyragame.com/*
// @match        https://www.veyragame.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==
/*
 * 0.2.10 (2026-12-30, owner request) Pets & Eggs: each egg shows its rarity (Legendary, Epic ...) in the game's colours. The game
 *   only says it on the player page: 13 known eggs are built in, others are remembered when a player page showing them is open.
 * 0.2.9 (2026-12-30, owner request) PvP season shop: the shopkeeper as a wide banner and five large cards per row
 *   instead of slim rows. Party members before Leaderboards. Party Management and Party Invitations pages compact;
 *   long names stay in their formation slot, no empty box for a party picture that doesn't load.
 * 0.2.8 (2026-12-30, owner request) party PvP match compact: fighters about a quarter of their height, the formation
 *   keeps its shape, the team's name sits in its empty corner. Your own team is always blue and the other red, on the
 *   cards and in the log (the game calls the attackers "ally", so the log had it the wrong way round when you defended,
 *   solo too); the result line is green for a win, red for a loss.
 * 0.2.7 (2026-12-30, owner request) PvP season page rearranged: achievements in one line (what is ready to claim, what is next),
 *   the recent battles bar below it with Solo and Party results, both ladders side by side, the shop as short rows, three or more
 *   per row. Attack patterns, leaderboards, party members and recent battles open in a window over the dimmed page.
 * 0.2.6 (2026-12-30, owner request) PvP season page: "Recent battles" button at the top (latest solo results on it) opens the
 *   game's Solo and Party lists in a pop-up; wins green, losses red, "View battle" on finished matches. PvP match: the battle
 *   log shows whole sentences, each side in its colour, a line between turns, damage highlighted; a finished match shows the
 *   log at its full length.
 * 0.2.5 (2026-12-29, owner request) "Skip animation" removed; the winter event page has its own skip toggle now.
 * 0.2.4 (2026-12-29, owner request) ☰ menu, every page: links to Olympus, Shadow Army, Guild Dungeons, Black Merchant, Legendary
 *   Forge and Weekly Leaderboard. Merchant: "Max" fills the game's quantity box; Buy and its confirmation are the game's.
 *   Max also in Damon's shop (Olympus, weekly limits) and the Merchant Quarter (Dragon Realm, Dragon Silver); those two buy
 *   without asking again.
 * 0.2.3 (2026-12-23, owner's screenshots) Pets: every card shows everything (info, Links, Promote, Ascend, sigils), four per
 *   row, no click to open; eggs, orbs and ascension items five or six per row. Power Crystals: slots three per row with four
 *   small crystal places, crystals four or more per row. Every other list that was two per row takes as many as fit.
 * 0.2.2 (2026-12-23, owner's screenshots) Home page: gem shop tiers one per row again (click a tier for its bonus and buy
 *   buttons), Game Menu at most eight per row. All Gates is the game's own again. PvP: only the Season Shop rows and shorter
 *   banners that keep the faces in view; the rest is the game's. Inventory: four items per row (five where there is nothing to
 *   press), text wrapped, button under the picture; Crystals are rows too.
 * 0.2.1 (2026-12-23, owner's desktop test) Wave pages are the game's own again. Home page: the game's own tiles (picture, text
 *   below), only smaller and as many per row as fit; the gem shop is the game's own again.
 * 0.2.0 (2026-12-23) Dragon Realm expeditions: Hunters' Lodge, guild services, Sanctuary popups and the dialogs of a run
 *   (loot, votes, powers, enemy details) as rows, at most two per row. The run's map and battle board stay the game's.
 * 0.1.0 (2026-12-23) First version. Page styles taken from the Mobile Interface 0.4.25 (its landscape layout is already
 *   two per row) and adapted for a mouse and a wide window; wave, battle and dungeon floor rows written for the desktop.
 *
 * Layout only. Pages without a layout here are left as the game draws them (only the ☰ menu links are added). Undone when the window is narrower than
 * 900px or the main pointer is a finger (phones and tablets: that is the Mobile Interface's side).
 */

(() => {
    'use strict';

    const VERSION = '0.2.10';
    const P = 'vdc';
    const DESKTOP = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const clean = v => String(v ?? '').replace(/\s+/g, ' ').trim();
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };

    // Side menu links (owner, 12/29): pages the game's ☰ menu leaves out, each after a related entry: [after, page, icon, label].
    // Plain links in the game's own style. A page the menu already has is skipped. data-veyra-link is the mark Dagorath-UI puts
    // on its own menu links: it clears those before adding its set, so the two never show the same page twice.
    const MENU_LINKS = [['gates', 'olympus', '🏛️', 'Olympus'], ['pets', 'shadow_army', '💀', 'Shadow Army'],
        ['guild_dash', 'guild_dungeon', '🗝️', 'Guild Dungeons'], ['merchant', 'black_merchant', '🕯️', 'Black Merchant'],
        ['blacksmith', 'legendary_forge', '🔨', 'Legendary Forge'], ['achievements', 'weekly', '🏅', 'Weekly Leaderboard']];
    function addMenuLinks() {
        const nav = $('#sideDrawer .side-nav') || $('.side-drawer .side-nav');
        if (!nav) return;
        const find = page => $$('a[href]', nav).find(a => a.pathname.toLowerCase() === `/${page}.php`);
        for (const [after, page, icon, label] of MENU_LINKS) {
            if (find(page)) continue;
            const a = el('a', `side-nav-item ${P}-nav`);
            a.href = `/${page}.php`;
            a.dataset.veyraLink = 'true';
            if (a.pathname === location.pathname) a.classList.add('active');
            a.append(el('span', 'side-icon', icon), el('span', 'side-label', label));
            const near = find(after);
            if (near) near.after(a); else nav.append(a);
        }
    }
    function removeMenuLinks() { $$(`.${P}-nav`).forEach(n => n.remove()); }
    function syncMenuLinks() { if (DESKTOP.matches) addMenuLinks(); else removeMenuLinks(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(syncMenuLinks, 0));
    else syncMenuLinks();
    DESKTOP.addEventListener('change', syncMenuLinks);

    // Page name -> layout classes on <body>. A page that isn't listed is not touched.
    const PAGE = (location.pathname.match(/\/(\w+)\.php$/i) || [])[1]?.toLowerCase() || '';
    const LAYOUT = new Map(Object.entries({
        game_dash: 'dash', battle: 'battle', collections: 'cards', achievements: 'cards',
        creative_contest: 'contest', olympus: 'oly', inventory: 'items inv', pets: 'items petp', blacksmith: 'smith', merchant: 'shop',
        power_crystals: 'crys', pvp: 'pvp', pvp_battle: 'pvpb', pvp_party: 'pty', pvp_party_invitations: 'pty', adventurers_guild: 'hub adv', battle_pass: 'bp', player: 'prof', guild_join_create: 'gdir',
        black_merchant: 'bmer', legendary_forge: 'forge', legendary_decraft: 'decr', relics: 'relic', weekly_deals: 'deal', world_map: 'map',
        event_page: 'evt', event_hunt: 'hunt', guild_dungeon: 'gd-hall', guild_dungeon_location: 'gd-floor', guild_dash: 'gd-guild' })).get(PAGE);
    if (!LAYOUT) return;
    const classes = LAYOUT.split(' ').map(c => `${P}-${c}`);

    // As many equal columns as fit, none narrower than n px.
    const fill = n => `repeat(auto-fill,minmax(min(100%,${n}px),1fr))`;

    const style = el('style');
    style.id = `${P}-style`;
    style.textContent = `
/* ---------- home page, game_dash.php ---------- */
/* The game's own tiles (picture on top, text below), smaller, as many per row as fit. The rest of the page is the game's. */
body.${P}-dash .gates-flex{gap:12px!important;}
body.${P}-dash .gates-flex .gate-card{width:130px!important;}
body.${P}-dash .gates-flex .gate-card-name{padding:7px 4px 8px!important;font-size:13px!important;line-height:1.25!important;}
/* At most eight per row. */
body.${P}-dash .gates-flex{max-width:1124px!important;margin-left:auto!important;margin-right:auto!important;}
body.${P}-dash .hero-grid{gap:12px!important;}
body.${P}-dash .hero-grid .event-card{width:200px!important;}
body.${P}-dash .hero-grid .event-body{padding:9px 10px 11px!important;}
body.${P}-dash .hero-grid .event-title{font-size:15px!important;line-height:1.25!important;margin:0 0 6px!important;}
body.${P}-dash .hero-grid .event-body > div{font-size:13px!important;line-height:1.35!important;margin:0 0 8px!important;}
body.${P}-dash .hero-grid .event-cta{padding:6px 10px!important;font-size:13px!important;}
/* Gem shop (.ny-gems-shop, now the Winter Vault): one row per tier; a click shows the game's own bonus lines and buy
   buttons. Nothing here is ever clicked by the script. */
body.${P}-dash .ny-gems-shop .vault-sigil,body.${P}-dash .ny-gems-shop .vault-stamp{display:none!important;}
body.${P}-dash .ny-gems-shop .ny-shop-header{display:block!important;margin:6px 0 10px!important;}
body.${P}-dash .ny-gems-shop .ny-shop-text h2{font-size:24px!important;line-height:1.1!important;margin:2px 0!important;letter-spacing:0!important;}
body.${P}-dash .ny-gems-shop .ny-subtext{margin:2px 0 0!important;font-size:13px!important;}
body.${P}-dash .ny-gems-shop .ny-packs-grid{display:flex!important;flex-direction:column!important;gap:6px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto 16px;align-items:center;column-gap:10px;row-gap:8px;min-height:0!important;padding:10px 12px!important;cursor:pointer;transform:none!important;}
body.${P}-dash .ny-gems-shop .ny-pack-card::after{content:"▸";grid-column:3;grid-row:1;font-size:14px;opacity:.75;text-align:right;}
body.${P}-dash .ny-gems-shop .ny-pack-card.${P}-open::after{content:"▾";}
body.${P}-dash .ny-gems-shop .ny-pack-ribbon{position:static!important;grid-column:1;grid-row:1;padding:0!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block!important;}
body.${P}-dash .ny-gems-shop .ny-pack-meta{grid-column:2;grid-row:1;display:flex!important;align-items:baseline;gap:10px!important;margin:0!important;white-space:nowrap;}
body.${P}-dash .ny-gems-shop .ny-pack-gems{font-size:15px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-price{font-size:15px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-card > :not(.ny-pack-ribbon):not(.ny-pack-meta){grid-column:1/-1;}
body.${P}-dash .ny-gems-shop .ny-pack-card:not(.${P}-open) > :not(.ny-pack-ribbon):not(.ny-pack-meta){display:none!important;}
body.${P}-dash .ny-gems-shop .ny-shop-foot{margin-top:8px!important;}
body.${P}-dash .ny-gems-shop .ny-tiny{font-size:12px!important;}
body.${P}-dash .hero-grid .event-badge{font-size:10px!important;padding:3px 7px!important;top:6px!important;left:6px!important;}
/* Collections and Achievements: one short row per card: name and count, a thin bar, reward and button. A tap on the
   row opens the needed items / the description. Claimed ones are dimmed, claimable ones get a gold edge. */
/* The game leaves 0 on the left and 20px on the right of the page here. */
body.${P}-cards{padding-left:8px!important;padding-right:8px!important;}
body.${P}-cards .wrap > br{display:none;}
body.${P}-cards .notice{padding:6px 10px!important;margin:4px 0 8px!important;font-size:13px;line-height:1.4;}
body.${P}-cards .panel > .desc{font-size:13px!important;line-height:1.4!important;margin:0 0 8px!important;}
body.${P}-cards .gate-menu{gap:6px!important;margin:6px 0 8px!important;padding:2px 1px!important;}
body.${P}-cards .gate-tab{min-height:36px!important;padding:0 10px!important;gap:6px!important;font-size:14px;}
body.${P}-cards .gate-count{font-size:12px!important;padding:1px 5px!important;min-width:0!important;}
body.${P}-cards .gate-selection{margin:0 0 6px!important;font-size:13px!important;}
body.${P}-cards .grid{gap:6px!important;}
body.${P}-cards .${P}-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;align-content:start;column-gap:10px!important;row-gap:4px!important;padding:8px 10px!important;border-radius:10px!important;cursor:pointer;}
body.${P}-cards .${P}-card > .title{grid-column:1;grid-row:1;font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-cards .${P}-card > .title::before{content:"▸";display:inline-block;width:14px;font-size:12px;opacity:.6;}
body.${P}-cards .${P}-card.${P}-open > .title::before{content:"▾";}
body.${P}-cards .${P}-card.${P}-open > .title{white-space:normal;}
body.${P}-cards .${P}-card > .row:has(+ .bar){grid-column:2;grid-row:1;margin:0!important;gap:8px!important;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap;}
body.${P}-cards .${P}-card > .row[data-vdc-min]::before{content:"≥ " attr(data-vdc-min) " dmg";color:#9295ac;}
body.${P}-cards .${P}-card > .bar{grid-column:1/-1;grid-row:2;height:4px!important;}
body.${P}-cards .${P}-card > .bar + .row{grid-column:1/-1;grid-row:3;margin:0!important;}
body.${P}-cards .${P}-card > .bar + .row > :first-child{min-width:0;font-size:13px!important;line-height:1.35!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-cards .${P}-card.${P}-open > .bar + .row > :first-child{white-space:normal;}
body.${P}-cards .${P}-card .btn{flex:none;min-height:36px;padding:5px 14px!important;font-size:14px;}
body.${P}-cards .${P}-card .btn[disabled]{min-height:0;padding:2px 8px!important;font-size:12px;}
body.${P}-cards .${P}-card:has(.claim-btn:not([disabled])){border-color:#ffd369!important;}
body.${P}-cards .${P}-card.${P}-done{opacity:.6;}
body.${P}-cards .${P}-card.${P}-done.${P}-open{opacity:1;}
body.${P}-cards .${P}-card > .desc,body.${P}-cards .${P}-card > .req-list{grid-column:1/-1;grid-row:4;font-size:13px!important;line-height:1.4!important;}
body.${P}-cards .${P}-card:not(.${P}-open) > .desc,body.${P}-cards .${P}-card:not(.${P}-open) > .req-list{display:none!important;}
body.${P}-cards .req-list{gap:4px!important;}
body.${P}-cards .req-item{padding:4px 8px 4px 4px!important;gap:8px!important;border-radius:8px!important;}
body.${P}-cards .req-img{width:32px!important;height:32px!important;border-radius:6px!important;}
body.${P}-cards .req-item > div{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;column-gap:8px;}
/* Creative contest (creative_contest.php): short cover, two ads per row. */
body.${P}-contest .wrap > .bar{padding:6px 0!important;}
body.${P}-contest .coverart{height:64px!important;}
body.${P}-contest .intro{padding:10px 12px!important;}
body.${P}-contest .intro h1{font-size:22px!important;letter-spacing:0!important;margin:4px 0!important;}
body.${P}-contest .intro p{font-size:13px!important;line-height:1.45!important;margin:4px 0!important;}
body.${P}-contest .intro .label{margin-top:6px!important;}
body.${P}-contest nav{margin:4px 0 10px!important;}
body.${P}-contest h2{font-size:18px!important;margin:2px 0 8px!important;}
body.${P}-contest h3{font-size:15px!important;margin:2px 0 6px!important;}
body.${P}-contest .entry-heading{margin-bottom:8px!important;gap:6px 12px!important;}
body.${P}-contest :is(.sheet,.proof,.phase){padding:12px!important;}
body.${P}-contest .tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;}
body.${P}-contest .tile .copy{padding:6px 8px!important;column-gap:6px!important;}
body.${P}-contest .tile .copy small{font-size:10px!important;letter-spacing:.04em!important;}
body.${P}-contest .tile .copy h3{font-size:13px!important;line-height:1.25!important;margin:2px 0 0!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
body.${P}-contest .poster span{font-size:11px!important;padding:2px 6px!important;bottom:4px!important;left:4px!important;}
body.${P}-contest .empty{padding:20px 12px!important;}
body.${P}-contest #tiers .ec-ranking-board{padding:10px!important;}
body.${P}-contest #tiers .ec-reward-range{padding:5px 0!important;}
body.${P}-contest #tiers .ec-reward-item img{width:36px!important;height:36px!important;}
/* Olympus map (olympus.php): the map is the game's; its shop, stable, forge and domain popups are compact. */
body.${P}-oly .modal{padding:12px!important;border-radius:14px!important;}
body.${P}-oly .modal h2{font-size:18px!important;margin:0 0 4px!important;}
body.${P}-oly .modal p,body.${P}-oly .brontes-forge-intro{font-size:14px;line-height:1.4!important;margin:4px 0 8px!important;}
body.${P}-oly .modal .eyebrow{font-size:10px!important;padding:3px 8px!important;}
body.${P}-oly .modal-actions{margin-top:10px!important;}
body.${P}-oly .damon-shop-head{margin-bottom:6px!important;}
body.${P}-oly .damon-shop-balance{padding:4px 10px!important;font-size:14px;margin-top:4px!important;}
body.${P}-oly .damon-shop-grid{gap:6px!important;margin-top:6px!important;}
body.${P}-oly .damon-item-card{grid-template-columns:48px minmax(0,1fr)!important;gap:10px!important;padding:8px!important;border-radius:12px!important;}
body.${P}-oly .damon-item-img{width:48px!important;height:48px!important;border-radius:10px!important;}
body.${P}-oly .damon-item-meta{font-size:13px!important;margin-top:2px!important;}
body.${P}-oly .damon-buy-row{margin-top:6px!important;}
body.${P}-oly .${P}-max{min-height:38px;margin:0;padding:0 12px;border:1px solid #4a4d78;border-radius:12px;background:#2d3050;color:#FFD369;font-family:inherit;font-weight:700;font-size:13px;line-height:1;cursor:pointer;}
body.${P}-oly .stable-hidden-section{margin-top:8px!important;padding:8px 10px!important;border-radius:12px!important;font-size:14px;}
body.${P}-oly .brontes-forge-board{gap:6px!important;margin:8px 0!important;}
body.${P}-oly .brontes-slot{min-height:84px!important;padding:8px 10px!important;border-radius:12px!important;}
body.${P}-oly .brontes-slot-title{margin-bottom:4px!important;}
body.${P}-oly .brontes-empty{min-height:44px!important;font-size:14px;}
body.${P}-oly .brontes-forge-sigil{width:36px!important;height:36px!important;font-size:18px!important;}
body.${P}-oly .brontes-forge-cost{padding:6px 10px!important;font-size:14px;}
body.${P}-oly :is(.brontes-picked,.brontes-pick-card){grid-template-columns:48px minmax(0,1fr)!important;gap:10px!important;}
body.${P}-oly :is(.brontes-picked,.brontes-pick-card) img{width:48px!important;height:48px!important;border-radius:10px!important;}
body.${P}-oly .brontes-pick-card{padding:8px!important;border-radius:12px!important;}
body.${P}-oly .brontes-picker-list{gap:6px!important;margin-top:8px!important;}
/* ---------- item, shop, PvP and list pages ---------- */
/* Built from the owner's page captures (2026-12-23). One row per thing: small picture, name, one line of facts, its
   button on the right. Only the look changes: the order, the buttons and every form are the game's own. */

/* Inventory and Pets share the item row. The name comes from the item's own info button (data-name)
   and is an element of ours: the game draws the legendary glow with ::before / ::after. The display of
   .grid and #equipment-controls is never set here: the game folds its inventory sections with it. */
body.${P}-items .container{padding:4px 10px!important;}
body.${P}-items .section{margin-bottom:14px!important;}
body.${P}-items .section-title{font-size:16px!important;margin:0 0 6px!important;text-align:left!important;min-height:28px;line-height:28px;}
body.${P}-items .grid{gap:6px!important;justify-content:flex-start!important;}
body.${P}-items .slot-box{display:grid!important;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:10px!important;row-gap:2px!important;width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;min-height:0!important;margin:0!important;padding:6px 8px!important;box-sizing:border-box!important;text-align:left!important;}
body.${P}-items .slot-box > .${P}-iname{grid-column:2;grid-row:1;min-width:0;font-size:14px;font-weight:700;line-height:1.25;color:#f1f3ff;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}
body.${P}-items .slot-box:is(.legendary,.pet-card-legendary) > .${P}-iname{color:#ffd369;}
body.${P}-items .slot-box > :is(img,.item-container,.pet-img-wrap,.empty){grid-column:1;grid-row:1/span 2;width:44px!important;height:44px!important;min-height:0!important;margin:0!important;}
body.${P}-items .slot-box > .empty{font-size:10px!important;overflow:hidden;}
body.${P}-items .slot-box :is(.item-container,.pet-img-wrap) > img{width:100%!important;height:100%!important;object-fit:cover;display:block;}
body.${P}-items .slot-box > :is(.legend-badge,.equipment-type-badge,.equipment-item-name,.orb-tag){display:none!important;}
body.${P}-items .slot-box > .info-btn,body.${P}-items .slot-box > div:has(> .info-btn):not(.pet-img-wrap){grid-column:3;grid-row:1;justify-self:end;margin:0!important;}
body.${P}-items .slot-box .info-btn{width:26px!important;height:26px!important;margin:0!important;}
body.${P}-items .slot-box > .label{grid-column:2/-1;grid-row:2;display:flex!important;flex-wrap:wrap;align-items:center;gap:0 5px;margin:0!important;min-width:0;font-size:13px!important;font-weight:400!important;line-height:1.35;color:#b9bfda;}
body.${P}-items .slot-box:has(> .btn) > .label{grid-column:2;}
body.${P}-items .slot-box .label > br{display:none;}
body.${P}-items .slot-box .label[data-vdc-type]::before{content:attr(data-vdc-type) " ·";}
body.${P}-items .slot-box .label > div{order:-1;margin:0!important;font-size:13px!important;}
body.${P}-items .slot-box .btn{margin:0!important;min-height:30px;padding:4px 12px!important;font-size:13px!important;}
body.${P}-items .slot-box .label > .btn{margin-left:auto!important;}
body.${P}-items .slot-box > .btn{grid-column:3;grid-row:2;}
body.${P}-items .slot-box > .linked-crystals{grid-column:2/-1;grid-row:3;}
body.${P}-items .linked-crystals{margin:0!important;justify-content:flex-start!important;text-align:left!important;}
body.${P}-items .slot-box .label > .linked-crystals{order:3;flex:1 1 100%;}
body.${P}-items .linked-crystal-chip{margin:0!important;padding:2px 8px!important;font-size:12px!important;display:inline-block!important;}
body.${P}-items .slot-box > .qty-badge{grid-column:2;grid-row:2;justify-self:start;margin:0!important;padding:0!important;}
body.${P}-items .slot-box:has(> .qty-badge) > .label{grid-column:3;}
body.${P}-items .slot-box > .pet-element-line{grid-column:2/-1;grid-row:3;justify-self:start;margin:0!important;}
/* Inventory: narrow cards, text wrapped. The button sits under the picture, so the text has the whole right side. Four per
   row; five in a section with nothing to press (materials, crystals). */
body.${P}-inv .slot-box{position:relative!important;width:calc((100% - 18.4px)/4)!important;grid-template-columns:58px minmax(0,1fr) 26px;grid-template-rows:auto 1fr;align-items:start!important;column-gap:8px!important;padding:8px!important;}
body.${P}-inv .slot-box:has(.btn){min-height:92px!important;}
body.${P}-inv .slot-box > :is(img,.item-container,.empty){justify-self:center;grid-row:1/span 3;}
body.${P}-inv .slot-box > .${P}-iname{font-size:13px;-webkit-line-clamp:4;}
body.${P}-inv .slot-box > .label,body.${P}-inv .slot-box:has(> .btn) > .label{position:static!important;grid-column:2/-1;grid-row:2;font-size:12px!important;}
body.${P}-inv .slot-box .label > div{font-size:12px!important;}
body.${P}-inv .slot-box .btn{position:absolute!important;grid-area:auto!important;left:8px;top:56px;width:58px!important;min-height:26px;padding:3px 0!important;font-size:12px!important;text-align:center!important;}
/* The type (and the count or level) on one line, ATK and DEF on the next. */
body.${P}-inv .slot-box .label[data-vdc-type]::before{content:none;}
body.${P}-inv .slot-box .label > div[data-vdc-type]{flex:1 1 100%;}
body.${P}-inv .slot-box .label > div[data-vdc-type]::after{content:" " attr(data-vdc-type);color:#b9bfda;}
body.${P}-inv .slot-box:has(> .btn) > .label{display:block!important;}
body.${P}-inv .slot-box:has(> .btn) > .label > br:last-of-type{display:inline;}
body.${P}-inv :is(.slot-box,.crystal-card) .info-btn{margin-bottom:-9px!important;}
/* A long note under a one-line name stays clear of the info button. */
body.${P}-inv .slot-box:has(> .label > div + div) .info-btn{margin-bottom:0!important;}
body.${P}-inv .slot-box .label input{width:56px!important;}
body.${P}-inv .linked-crystal-chip{font-size:11px!important;padding:2px 6px!important;}
body.${P}-inv .slot-box:not(:has(.btn)),body.${P}-inv .crystal-card{grid-template-columns:36px minmax(0,1fr) 26px;}
body.${P}-inv .slot-box:not(:has(.btn)) > img,body.${P}-inv .crystal-card > img{width:36px!important;height:36px!important;}
body.${P}-inv .grid:not(:has(.btn)) > :is(.slot-box,.crystal-card){width:calc((100% - 24.5px)/5)!important;}
@media (max-width:999px){
body.${P}-inv .slot-box{width:calc((100% - 12.4px)/3)!important;}
body.${P}-inv .grid:not(:has(.btn)) > :is(.slot-box,.crystal-card){width:calc((100% - 18.4px)/4)!important;}
}
body.${P}-inv .crystal-card{display:grid!important;grid-template-rows:auto 1fr;align-items:start;gap:2px 8px!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0!important;padding:8px!important;box-sizing:border-box!important;text-align:left!important;}
body.${P}-inv .crystal-card > .mythic-badge{display:none!important;}
body.${P}-inv .crystal-card > img{grid-column:1;grid-row:1/span 2;}
body.${P}-inv .crystal-card > .crystal-name{grid-column:2;grid-row:1;margin:0!important;line-height:1.25;}
body.${P}-inv .crystal-card > div:has(> .info-btn){grid-column:3;grid-row:1;margin:0!important;}
body.${P}-inv .crystal-card .info-btn{width:26px!important;height:26px!important;margin:0 0 -9px!important;}
body.${P}-inv .crystal-card > .label,body.${P}-inv .crystal-card > .label > div{grid-column:2/-1;grid-row:2;margin:0!important;font-size:12px!important;}
body.${P}-inv .set-tabs{margin:4px 0 8px!important;gap:6px!important;}
body.${P}-inv .set-tabs .tab{padding:7px 12px!important;font-size:14px!important;white-space:nowrap;}
body.${P}-inv #equipment-controls{padding:8px!important;margin-bottom:8px!important;}
body.${P}-inv #equipment-controls > div{gap:6px!important;flex-wrap:nowrap!important;}
body.${P}-inv #equipment-controls > div > div{min-width:0!important;}
body.${P}-inv #equipment-controls > div > div:last-child{flex:none!important;}
body.${P}-inv #equipment-controls label{display:none!important;}
body.${P}-inv #equipment-controls :is(select,button){min-height:36px;}
/* Pets: nothing folds. Picture (with the game's own info button), name, stats, power and EXP; under them the buttons and
   the three sigil places, small. Buttons line up along a row because the text line takes the spare height. */
body.${P}-petp .container{max-width:1280px!important;}
body.${P}-petp h1{margin-top:4px!important;}
body.${P}-petp > div:has(> a[href*="team="]){margin:6px 10px 0!important;gap:6px!important;}
body.${P}-petp > div:has(> a[href*="team="]) > a{flex:1 1 0;min-width:0;padding:8px 4px!important;font-size:13px!important;text-align:center;}
body.${P}-petp > div:has(> a[href*="qset="]){gap:6px!important;}
body.${P}-petp > div:has(> a[href*="qset="]) > a{flex:none!important;padding:8px 10px!important;}
body.${P}-petp .slot-box{width:calc((100% - 18.4px)/4)!important;}
body.${P}-petp .${P}-pet{grid-template-columns:60px calc(50% - 69px) calc(50% - 3px);grid-template-rows:auto 1fr;align-items:start;gap:4px 6px!important;}
body.${P}-petp .${P}-pet > .pet-img-wrap{grid-row:1/span 2;width:60px!important;height:60px!important;}
body.${P}-petp .${P}-pet .pet-stars-overlay{font-size:10px!important;padding:0 4px!important;bottom:2px!important;line-height:1.3!important;}
body.${P}-petp .${P}-pet :is(.pet-image-badges,.pet-race){display:none!important;}
body.${P}-petp .${P}-pet .info-btn{width:20px!important;height:20px!important;top:2px!important;right:2px!important;font-size:11px!important;}
body.${P}-petp .${P}-pet > .${P}-iname{grid-column:2/-1;font-size:13px;}
body.${P}-petp .${P}-pet > .label{grid-column:2/-1;display:block!important;font-size:12px!important;word-spacing:-1px;}
body.${P}-petp .${P}-pet > .label[data-vdc-type]::before{content:attr(data-vdc-type);display:block;word-spacing:0;color:#9aa0be;}
body.${P}-petp .${P}-pet > .label > .pet-power{margin-top:2px!important;font-size:12px!important;line-height:16px!important;max-height:none!important;overflow:hidden!important;display:-webkit-box!important;-webkit-line-clamp:3;-webkit-box-orient:vertical;height:48px!important;word-spacing:0;}
body.${P}-petp .${P}-pet > .label > .exp-top{margin-top:2px!important;font-size:11px!important;color:#9aa0be!important;line-height:1.3;}
body.${P}-petp .${P}-pet > .label > .exp-bar{height:4px!important;margin:1px 0 0!important;}
body.${P}-petp .${P}-pet .exp-bar-inner{height:100%!important;}
body.${P}-petp .${P}-pet > .label > .${P}-pet-copies{margin:-19px 0 5px!important;font-size:11px!important;line-height:14px!important;text-align:right!important;color:#9aa0be;}
body.${P}-petp .${P}-pet > .pet-element-line{grid-column:2/-1;grid-row:2;align-self:start;justify-self:end;}
body.${P}-petp .${P}-pet .pet-element-pill{padding:0 6px!important;gap:4px!important;font-size:10px!important;line-height:15px!important;}
body.${P}-petp .${P}-pet .${P}-pet-acts{grid-column:1/-1;gap:6px!important;margin:2px 0 0!important;flex-wrap:nowrap!important;}
body.${P}-petp .${P}-pet .${P}-pet-acts > .btn{flex:1 1 0;min-width:0;}
body.${P}-petp .${P}-pet .btn{min-height:28px!important;height:auto!important;padding:3px 4px!important;font-size:12px!important;line-height:1.2!important;}
body.${P}-petp .${P}-pet > .levelup-row{grid-column:1/-1;margin:0!important;}
body.${P}-petp .${P}-pet > .levelup-row:has(+ .levelup-row){grid-column:1/3;}
body.${P}-petp .${P}-pet > .levelup-row + .levelup-row{grid-column:3;}
body.${P}-petp .${P}-pet .levelup-row .btn{width:100%!important;}
body.${P}-petp .${P}-pet .pet-sigils-panel{grid-column:1/-1;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;}
/* Pet Inventory: the game writes the buttons and sigils inside the text block. They reach back under the picture. */
body.${P}-petp .${P}-pet > .label > :is(.${P}-pet-acts,.levelup-row,.pet-sigils-panel){order:0;clear:both;width:auto!important;margin:6px 0 0 -66px!important;}
body.${P}-petp .${P}-pet > .label > .levelup-row:has(+ .levelup-row){float:left;width:calc(50% + 30px)!important;}
body.${P}-petp .${P}-pet > .label > .levelup-row + .levelup-row{clear:none;margin-left:calc(50% - 30px)!important;}
body.${P}-petp .pet-sigils-title{display:none!important;}
body.${P}-petp .pet-sigils-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;}
body.${P}-petp .pet-sigil-slot{width:auto!important;min-width:0!important;min-height:30px!important;padding:3px 4px!important;gap:4px!important;}
body.${P}-petp .pet-sigil-orb{width:20px!important;height:20px!important;flex:none!important;font-size:12px!important;}
body.${P}-petp .pet-sigil-copy{min-width:0;}
body.${P}-petp .pet-sigil-copy > *{display:block;font-size:10px!important;line-height:1.15!important;white-space:normal!important;overflow:visible!important;}
body.${P}-petp .pet-sigil-slot.empty-slot small{display:none!important;}
body.${P}-petp .empty.slot-box{display:flex!important;flex-direction:column!important;justify-content:center!important;gap:6px!important;}
body.${P}-petp .empty.slot-box > *{margin:0!important;}
body.${P}-petp .pet-gen-tag{padding:2px 8px!important;font-size:11px!important;}
/* Eggs, element orbs, ascension items: name over count and button. */
body.${P}-petp .slot-box:not(.${P}-pet,.empty){width:calc((100% - 24.5px)/5)!important;grid-template-columns:52px auto minmax(0,1fr) 22px;grid-template-rows:auto 1fr;column-gap:8px!important;}
body.${P}-petp .slot-box.orb-card{width:calc((100% - 30.6px)/6)!important;}
body.${P}-petp .slot-box:not(.${P}-pet,.empty) > img{grid-row:1/span 3;width:52px!important;height:52px!important;}
body.${P}-petp .slot-box:not(.${P}-pet) > .${P}-iname{grid-column:2/4;align-self:start;font-size:13px;-webkit-line-clamp:3;}
body.${P}-petp .slot-box:not(.${P}-pet) > div:has(> .info-btn){grid-column:4;align-self:start;}
body.${P}-petp .slot-box:not(.${P}-pet) .info-btn{width:22px!important;height:22px!important;}
body.${P}-petp .slot-box:not(.${P}-pet) > .pet-element-line{grid-column:2/-1;grid-row:2;align-self:start;}
body.${P}-petp .slot-box:not(.${P}-pet) .pet-element-pill{padding:1px 7px!important;gap:5px!important;font-size:10px!important;}
body.${P}-petp .slot-box:not(.${P}-pet) > :is(.qty-badge,.label){grid-row:3;align-self:center;}
body.${P}-petp .slot-box:not(.${P}-pet) > .label{grid-column:3/-1;}
/* Egg rarity (0.2.10): its own line under the name; name and border in the same colour. */
body.${P}-petp .slot-box > .${P}-egg{grid-column:2/-1;grid-row:2;align-self:start;font-size:12px;line-height:1.3;color:var(--vdc-egg,#b9bfda);}
body.${P}-petp .slot-box[data-vdc-egg="legendary"]{--vdc-egg:#ffd369;}
body.${P}-petp .slot-box[data-vdc-egg="epic"]{--vdc-egg:#cda4ff;}
body.${P}-petp .slot-box[data-vdc-egg="mythical"]{--vdc-egg:#a9dcff;}
body.${P}-petp .slot-box:is([data-vdc-egg="legendary"],[data-vdc-egg="epic"],[data-vdc-egg="mythical"]){border-color:color-mix(in srgb,var(--vdc-egg) 60%,transparent)!important;}
body.${P}-petp .slot-box:is([data-vdc-egg="legendary"],[data-vdc-egg="epic"],[data-vdc-egg="mythical"]) > .${P}-iname{color:var(--vdc-egg);}
body.${P}-petp .slot-box:not(.${P}-pet) > .label.${P}-same{display:none!important;}
body.${P}-petp .slot-box:not(.${P}-pet) .btn{min-height:26px;padding:3px 10px!important;font-size:12px!important;}
@media (max-width:1239px){
body.${P}-petp .slot-box{width:calc((100% - 12.4px)/3)!important;}
body.${P}-petp .slot-box:not(.${P}-pet,.empty),body.${P}-petp .slot-box.orb-card{width:calc((100% - 18.4px)/4)!important;}
}
/* Blacksmith: picture, name, stats and Forge on one line, the materials under it. */
body.${P}-smith .container{padding:8px 10px!important;}
body.${P}-smith .topbar{margin:0 0 6px!important;}
body.${P}-smith .topbar .title{font-size:22px!important;letter-spacing:0!important;}
body.${P}-smith .gate-menu{gap:6px!important;margin:4px 0!important;padding:2px 1px!important;}
body.${P}-smith .gate-tab{min-height:36px!important;padding:0 10px!important;font-size:14px!important;}
body.${P}-smith .gate-count{font-size:12px!important;padding:1px 5px!important;min-width:0!important;}
body.${P}-smith .gate-selection{margin:2px 0 6px!important;font-size:13px!important;}
body.${P}-smith .recipe-grid{gap:6px!important;}
body.${P}-smith .recipe-grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr) 26px auto;align-items:center;column-gap:10px!important;row-gap:2px!important;padding:8px!important;min-height:0!important;text-align:left!important;border-radius:10px!important;}
body.${P}-smith .card > .hover-wrap{display:contents!important;}
body.${P}-smith .card .result-img{grid-column:1;grid-row:1/span 2;width:48px!important;height:48px!important;margin:0!important;border-radius:8px!important;}
body.${P}-smith .card > .hover-wrap > .info-btn{grid-column:3;grid-row:1/span 2;position:static!important;width:26px!important;height:26px!important;margin:0!important;transform:none!important;}
body.${P}-smith .card > :is(.legendary-badge,.mythical-badge,.sparkles){display:none!important;}
body.${P}-smith .card > .result-name{grid-column:2;grid-row:1;margin:0!important;font-size:14px!important;line-height:1.25!important;text-align:left!important;}
body.${P}-smith .card.legendary > .result-name{color:#ffd369!important;}
body.${P}-smith .card.mythical > .result-name{color:#9be7f5!important;}
body.${P}-smith .card > :is(.result-attack,.result-defense){grid-column:2;grid-row:2;margin:0!important;font-size:13px!important;white-space:nowrap;justify-self:start;}
body.${P}-smith .card > .result-attack + .result-defense{margin-left:88px!important;}
body.${P}-smith .card > .forge{grid-column:4;grid-row:1/span 2;margin:0!important;width:auto!important;}
body.${P}-smith .card > .forge .forge-btn{width:auto!important;min-height:36px;margin:0!important;padding:6px 12px!important;}
body.${P}-smith .card > .reqs{grid-column:1/-1;grid-row:3;justify-content:flex-start!important;gap:4px 10px!important;margin:4px 0 0!important;}
body.${P}-smith .reqs .req{flex-direction:row!important;align-items:center!important;gap:4px!important;width:auto!important;margin:0!important;}
body.${P}-smith .reqs .req img{width:26px!important;height:26px!important;margin:0!important;border-radius:5px!important;}
body.${P}-smith .reqs .qty{margin:0!important;font-size:12px!important;font-variant-numeric:tabular-nums;}
/* Merchant: one row per item; amount and Buy on the right. Gem packs: one line and two small buttons. */
body.${P}-shop .topbar-actions{gap:10px!important;}
body.${P}-shop h1{margin:0!important;white-space:nowrap;}
body.${P}-shop .topbar-actions .muted{font-size:13px;line-height:1.35;}
body.${P}-shop .panel h2{font-size:17px!important;margin:0!important;}
body.${P}-shop .curr-badge{padding:3px 10px!important;font-size:13px!important;}
body.${P}-shop .panel > .grid{gap:6px!important;margin-top:8px!important;grid-template-columns:minmax(0,1fr)!important;}
body.${P}-shop .panel > .grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr)!important;align-items:center!important;gap:10px!important;padding:6px 8px!important;min-height:0!important;}
body.${P}-shop .card .thumb{width:48px!important;height:48px!important;min-width:0!important;}
body.${P}-shop .card .thumb img{width:100%!important;height:100%!important;}
body.${P}-shop .card .info{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px!important;min-width:0;}
body.${P}-shop .card .info > .row{margin:0!important;}
body.${P}-shop .card .info > .row:first-child{grid-column:1/-1;flex-wrap:nowrap!important;}
body.${P}-shop .card .name{font-size:14px!important;line-height:1.25;min-width:0;}
body.${P}-shop .card .chip{font-size:10px!important;padding:1px 6px!important;}
body.${P}-shop .card .info-btn{width:26px!important;height:26px!important;}
body.${P}-shop .card .info > .row:nth-child(2){flex-direction:column!important;align-items:flex-start!important;gap:0!important;font-size:13px;line-height:1.35;}
body.${P}-shop .card .info > .row:nth-child(2) > *{font-size:13px!important;}
body.${P}-shop .card .actions{display:flex!important;flex-direction:row!important;align-items:center;gap:6px!important;margin:0!important;}
body.${P}-shop .card .qty-wrap{padding:0!important;gap:0!important;width:auto!important;margin:0!important;}
body.${P}-shop .card .qty-btn{width:32px!important;height:34px!important;}
body.${P}-shop .card .qty-input{width:34px!important;min-width:0!important;padding:0!important;}
body.${P}-shop .card .buy-btn{width:auto!important;min-height:36px;margin:0!important;padding:4px 14px!important;}
body.${P}-shop .${P}-max{height:34px;margin:0;padding:0 9px;border:0;border-left:1px solid #2b2d44;border-radius:0 9px 9px 0;background:#2d3050;color:#FFD369;font-family:inherit;font-weight:700;font-size:13px;line-height:1;cursor:pointer;}
body.${P}-shop .actions:has(.buy-btn:disabled) .${P}-max{display:none;}
/* Three cards per row: amount, Max and Buy under the price instead of squeezing it. */
body.${P}-shop .card .actions:has(.${P}-max):not(:has(.buy-btn:disabled)){grid-column:1/-1;justify-content:flex-end;}
body.${P}-shop .gems-shop{width:100%;padding:0!important;}
body.${P}-shop .gems-shop .shop-icon{display:none!important;}
body.${P}-shop .gems-shop .shop-header{margin:0 0 8px!important;}
body.${P}-shop .gems-shop .subtext{font-size:13px!important;line-height:1.35!important;margin:2px 0 0!important;}
body.${P}-shop .packs-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
body.${P}-shop .pack-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 10px!important;padding:8px 10px!important;min-height:0!important;}
body.${P}-shop .pack-card > .badge{position:static!important;justify-self:start;font-size:11px!important;}
body.${P}-shop .pack-card > .pack-meta{display:flex!important;align-items:baseline;gap:12px!important;margin:0!important;}
body.${P}-shop .pack-meta :is(.pack-gems,.pack-price){font-size:15px!important;}
body.${P}-shop .pack-card > .pack-cta-row{grid-column:1/-1;display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important;margin:0!important;}
body.${P}-shop .pack-cta{min-height:36px!important;padding:4px 8px!important;font-size:12px!important;line-height:1.25!important;margin:0!important;}
/* Power Crystals: each equipment slot is one row with its four crystal places under it. */
body.${P}-crys .page-wrap{max-width:1400px!important;padding:8px 10px!important;}
body.${P}-crys .top-actions{margin:0 0 6px!important;gap:6px!important;}
body.${P}-crys .top-actions .btn{min-height:32px!important;padding:5px 10px!important;font-size:13px!important;}
body.${P}-crys .hero{padding:10px 12px!important;gap:8px!important;margin:0 0 8px!important;}
body.${P}-crys :is(.hero,.panel-head) p{font-size:13px!important;line-height:1.35!important;margin:2px 0 0!important;}
body.${P}-crys .hero-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;width:100%;}
body.${P}-crys .hero-chip{min-width:0!important;padding:5px 6px!important;}
body.${P}-crys .hero-chip .n{font-size:14px!important;line-height:1.3!important;margin:0!important;}
body.${P}-crys .hero-chip .l{font-size:11px!important;}
body.${P}-crys .notice{padding:6px 10px!important;margin:0 0 8px!important;font-size:13px!important;line-height:1.35!important;gap:8px!important;}
body.${P}-crys .panel-head{margin:0 0 8px!important;padding:0!important;}
body.${P}-crys .panel-head h2{font-size:17px!important;margin:0!important;}
body.${P}-crys .socket-sets{margin-top:6px!important;gap:6px!important;}
body.${P}-crys .socket-sets .btn{min-height:36px!important;padding:5px 12px!important;font-size:14px!important;}
body.${P}-crys .equipment-grid{gap:6px!important;grid-template-columns:minmax(0,1fr)!important;}
body.${P}-crys .equipment-card{display:grid!important;grid-template-columns:52px minmax(0,1fr)!important;align-items:center;gap:4px 10px!important;padding:8px!important;min-height:0!important;border-radius:12px!important;}
body.${P}-crys .equip-left{display:contents!important;}
body.${P}-crys .art-button{grid-column:1;grid-row:1;width:52px!important;height:52px!important;padding:0!important;}
body.${P}-crys :is(.art-button .art-frame,.art-button img){width:52px!important;height:52px!important;min-height:0!important;border-radius:8px!important;padding:0!important;margin:0!important;}
body.${P}-crys .legend-ribbon{display:none!important;}
body.${P}-crys .equipment-card.legendary strong{color:#ffd369;}
body.${P}-crys .equipment-card > div:last-child{grid-column:2;grid-row:1;min-width:0;font-size:14px;line-height:1.35;}
body.${P}-crys .equipment-card > div:last-child :is(strong,small){font-size:13px!important;}
body.${P}-crys .stat-pills{display:flex!important;gap:8px!important;margin:0!important;}
body.${P}-crys .stat-pills .pill{padding:0!important;border:0!important;background:none!important;font-size:12px!important;color:#b9bfda;}
body.${P}-crys .slot-row{grid-column:2;grid-row:2;display:flex!important;flex-wrap:nowrap!important;gap:5px!important;width:auto!important;margin:0!important;}
body.${P}-crys .slot-btn{flex:none;width:32px!important;height:32px!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:8px!important;overflow:hidden;}
body.${P}-crys .slot-btn img{width:100%!important;height:100%!important;object-fit:cover;}
body.${P}-crys .slot-btn small{font-size:9px!important;line-height:1.1;}
body.${P}-crys .linked-thumb-row{display:none!important;}
body.${P}-crys .crystal-card .star-badge{top:auto!important;bottom:0!important;padding:0 5px!important;font-size:10px!important;line-height:1.5!important;}
body.${P}-crys .crystal-card .qty-chip{min-height:0!important;margin:0 auto!important;padding:1px 8px!important;font-size:12px!important;}
body.${P}-crys .crystal-card .level-line span{font-size:12px!important;}
body.${P}-crys .crystal-card .level-line{font-size:12px!important;margin:2px 0!important;flex-wrap:wrap;justify-content:center;gap:0 6px!important;}
body.${P}-crys .crystal-card .btn{min-height:32px!important;padding:4px 6px!important;font-size:12px!important;}
body.${P}-crys .crystal-card .card-actions{gap:4px!important;margin:0!important;}
/* Adventurer's Guild (picture strips, sections, pills). */
body.${P}-hub .page-wrap{padding:6px 10px!important;box-sizing:border-box!important;}
body.${P}-hub .page-inner{width:100%!important;max-width:none!important;padding:0!important;margin:0!important;}
body.${P}-hub .back-row{margin:0 0 6px!important;}
body.${P}-hub .back-btn{padding:5px 12px!important;font-size:13px!important;}
body.${P}-hub .panel--banner{padding:0!important;min-height:0!important;height:auto!important;overflow:hidden;}
body.${P}-hub :is(.banner-img,.section-banner-img,.party-card-image){display:block;width:100%!important;height:64px!important;min-height:0!important;max-height:none!important;object-fit:cover!important;}
body.${P}-hub .section-banner{margin:0 0 8px!important;height:64px!important;min-height:0!important;overflow:hidden;}
body.${P}-hub .banner{padding:10px 12px!important;margin:0 0 8px!important;border-radius:12px!important;}
body.${P}-hub .banner-content{gap:8px!important;}
body.${P}-hub .banner-label{display:none!important;}
body.${P}-hub .banner-title{margin:0 0 4px!important;}
body.${P}-hub :is(.banner-subtitle,.section-subtitle,.section-note,.quest-rule){font-size:13px!important;line-height:1.4!important;}
body.${P}-hub .banner-subtitle{margin:0 0 6px!important;}
body.${P}-hub :is(.banner-pill-row,.section-stat-row){gap:4px!important;margin-top:4px!important;}
body.${P}-hub :is(.banner-pill,.info-pill){padding:3px 8px!important;}
body.${P}-hub .banner-content > *{min-width:0;max-width:100%;}
body.${P}-hub .banner-badge{width:100%!important;max-width:100%!important;box-sizing:border-box!important;min-width:0!important;padding:8px 10px!important;gap:2px!important;border-radius:10px!important;}
body.${P}-hub .banner-badge-value{font-size:14px!important;}
body.${P}-hub .banner-badge-note{font-size:13px!important;line-height:1.4!important;}
body.${P}-hub .section{padding:10px 12px!important;margin:0 0 8px!important;border-radius:12px!important;}
body.${P}-hub .section-header{gap:8px!important;margin:0 0 6px!important;}
body.${P}-hub .grid,body.${P}-hub .grid-col{gap:0!important;}
body.${P}-hub .quest-rule{padding:6px 10px!important;margin:4px 0!important;}
/* PvP: the game's page, with shorter banners and the Season Shop as rows. The crop is set on the art of season 4: horns and
   face of the season's character, the merchant's hat and face, the faces at the party table. */
body.${P}-pvp .panel--banner{height:160px!important;}
body.${P}-pvp .banner-img{object-position:50% 18%!important;}
body.${P}-pvp .section-banner{height:120px!important;}
body.${P}-pvp .section-banner-img{object-position:50% 0!important;}
body.${P}-pvp .section-banner-img[src*="team_management"]{object-position:50% 66%!important;}
/* Season page (pvp.php): achievements in one line, recent battles, ladders, buttons, shop; the long sections open in a window. */
body.${P}-pvp .grid .${P}-tucked{display:none!important;}
body.${P}-pvp .${P}-recent-row{margin:0 0 14px;}
body.${P}-pvp .${P}-recent-btn{display:flex;align-items:center;flex-wrap:wrap;gap:6px 24px;width:100%;min-height:48px;padding:10px 16px;border:1px solid rgba(255,195,70,.55);border-radius:12px;background:#16213a;color:#fff;font:400 14px/1.2 Arial,sans-serif;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation;}
body.${P}-pvp :is(.${P}-recent-btn,.${P}-tool):hover{background:#1e2c4d;}
.${P}-scores{display:flex;flex-wrap:wrap;gap:4px 28px;}
.${P}-score{display:inline-flex;align-items:center;gap:3px;}
.${P}-score b{width:42px;font-size:12px;color:#ffd76a;}
.${P}-score i{width:18px;height:18px;border-radius:5px;font:700 11px/18px Arial,sans-serif;text-align:center;color:#07130b;background:#94a3b8;}
.${P}-score i.${P}-won{background:#4ade80;}
.${P}-score i.${P}-lost{background:#f87171;}
.${P}-score i.${P}-live{background:#fbbf24;}
body.${P}-pvp .${P}-ach-sec :is(.section-subtitle,.banner-pill-row){display:none!important;}
body.${P}-pvp .${P}-ach-sec .section-header{align-items:center!important;margin:0!important;}
body.${P}-pvp .${P}-ach-sec{padding:10px 16px!important;}
.${P}-ach{display:flex;flex-wrap:wrap;gap:2px 16px;margin-top:4px;font-size:13px;line-height:1.35;color:#9fb0c8;}
.${P}-ach b{color:#4ade80;}
body.${P}-pvp .${P}-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;order:1;margin:0 0 14px;}
body.${P}-pvp .${P}-tool{display:flex;flex-direction:column;justify-content:center;gap:5px;min-width:0;min-height:74px;padding:8px 10px;border:1px solid rgba(148,163,184,.35);border-radius:12px;background:#16213a;color:#fff;font:400 13px/1.25 Arial,sans-serif;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation;}
.${P}-tool small{font-size:11px;line-height:1.3;color:#9fb0c8;}
body.${P}-pvp .grid.${P}-lay{display:block!important;}
body.${P}-pvp .${P}-lay > .grid-col--main{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto 1fr;column-gap:14px;align-items:start;}
body.${P}-pvp .${P}-lay > .grid-col--main > .section--party-ladder{grid-column:2;grid-row:1/span 2;}
body.${P}-pvp .${P}-lay > .grid-col--main > :not(.section--party-ladder,.${P}-tools,.${P}-tucked){grid-column:1;}
body.${P}-pvp .${P}-lay > .grid-col--main > .${P}-tools{grid-column:1;}
body.${P}-pvp .${P}-lay > .grid-col--main > .section--party-management{grid-column:1/-1;}
body.${P}-pvp .${P}-lay .party-card{grid-template-columns:84px minmax(0,1fr)!important;padding:10px!important;}
body.${P}-pvp .${P}-lay .party-card .button-row{gap:8px!important;}
body.${P}-pvp .${P}-lay .party-card .button-row :is(a,button){padding:8px 12px!important;font-size:12px!important;letter-spacing:.02em!important;}
body.${P}-pvp .${P}-lay .party-card-image{width:84px!important;height:84px!important;}
/* Results */
body.${P}-pvp .leader-card:is(.${P}-won,.${P}-lost,.${P}-live){border-left-width:4px!important;}
body.${P}-pvp .leader-card.${P}-won{border-left-color:#4ade80!important;background:rgba(34,197,94,.10)!important;}
body.${P}-pvp .leader-card.${P}-lost{border-left-color:#f87171!important;background:rgba(239,68,68,.10)!important;}
body.${P}-pvp .leader-card.${P}-live{border-left-color:#fbbf24!important;background:rgba(251,191,36,.10)!important;}
body.${P}-pvp .leader-card :is(.${P}-result,.${P}-when){white-space:nowrap;}
body.${P}-pvp .leader-card.${P}-won .${P}-result{color:#4ade80;font-weight:700;}
body.${P}-pvp .leader-card.${P}-lost .${P}-result{color:#f87171;font-weight:700;}
body.${P}-pvp .leader-card.${P}-live .${P}-result{color:#fbbf24;font-weight:700;}
body.${P}-pvp .leader-card:is(.${P}-won,.${P}-lost,.${P}-live) > .leader-left{flex:1 1 auto;min-width:0;}
body.${P}-pvp .leader-card > .${P}-view{flex:none;white-space:nowrap;text-decoration:none;padding:7px 14px!important;font-size:12px!important;}
/* The window. The match number is in the link. */
.${P}-box .leader-card:has(> .${P}-view) > .info-pill{display:none!important;}
html:has(dialog.${P}-box[open]){overflow:hidden;}
dialog.${P}-box{box-sizing:border-box;width:min(1120px,calc(100vw - 16px));max-width:none;max-height:90vh;margin:auto;padding:0;border:1px solid rgba(148,163,184,.4);border-radius:14px;background:#0b1326;color:#e5edf7;overflow:hidden;}
dialog.${P}-box-one{width:min(560px,calc(100vw - 16px));}
@supports (height:100dvh){dialog.${P}-box{max-height:92dvh;}}
dialog.${P}-box[open]{display:flex;flex-direction:column;}
dialog.${P}-box::backdrop{background:rgba(2,6,15,.76);}
.${P}-box-head{flex:none;display:flex;align-items:center;gap:6px;padding:8px 10px 8px 14px;border-bottom:1px solid rgba(148,163,184,.25);}
.${P}-box-head strong{margin-right:auto;font-size:15px;}
.${P}-box-head button{min-height:40px;padding:0 14px;border:1px solid rgba(148,163,184,.35);border-radius:10px;background:#16213a;color:#e5edf7;font:700 13px/1 Arial,sans-serif;font-family:inherit;cursor:pointer;touch-action:manipulation;}
.${P}-box-head button[aria-pressed]{display:none;}
.${P}-box-head button[aria-pressed="true"]{background:#c9a24a;border-color:#c9a24a;color:#14162a;}
.${P}-box-head .${P}-box-x{min-width:44px;padding:0;font-size:16px;}
.${P}-box-body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:start;gap:12px;padding:8px 12px 12px;}
.${P}-box-label{margin:0 0 6px;font-weight:700;color:#ffd76a;}
.${P}-box-body :is(.leaderboard-list,.form-block){gap:5px!important;margin:0!important;}
.${P}-box-body .leader-card{padding:5px 10px!important;}
.${P}-box-body .leader-avatar{width:36px!important;height:36px!important;}
.${P}-box-body .leader-meta-line{margin:0!important;font-size:12px!important;line-height:1.4!important;}
.${P}-box-body > div > .section{margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;}
.${P}-box-body > div > .section > :is(.section-banner,.section-header){display:none!important;}
.${P}-box-body .member-card{padding:6px 10px!important;}
.${P}-box-body .member-list{gap:5px!important;}
/* Shop (0.2.9, owner): the shopkeeper as a wide, low banner, then five cards per row with the game's large pictures. */
body.${P}-pvp .${P}-shop{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 12px;}
body.${P}-pvp .${P}-shop > *{grid-column:1/-1;}
body.${P}-pvp .${P}-shop > .section-banner{height:240px!important;margin:0!important;}
body.${P}-pvp .${P}-shop > .section-banner > img{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;object-position:50% 4%!important;}
body.${P}-pvp .${P}-shop .section-subtitle{display:none!important;}
body.${P}-pvp .${P}-shop > .section-header{grid-column:1;margin:0!important;}
body.${P}-pvp .${P}-shop > .section-stat-row{grid-column:2;margin:0!important;}
body.${P}-pvp .${P}-shop .shop-list{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:10px!important;margin:0!important;}
body.${P}-pvp .${P}-shop .shop-card{padding:10px!important;gap:8px!important;}
body.${P}-pvp .${P}-shop .shop-main{gap:2px!important;}
body.${P}-pvp .${P}-shop .shop-name{font-size:14px!important;line-height:1.3!important;min-height:2.6em!important;}
body.${P}-pvp .${P}-shop .shop-main > .shop-buy-row{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important;margin:auto 0 0!important;padding-top:6px;}
body.${P}-pvp .${P}-shop .shop-buy-row > :is(input[type="number"],button){flex:1 1 0!important;width:auto!important;min-width:0!important;height:36px!important;min-height:0!important;padding:2px 6px!important;box-sizing:border-box;}
body.${P}-pvp .${P}-shop .shop-buy-row > button{flex-grow:1.3!important;}
/* Party Management and Party Invitations (pvp_party.php, pvp_party_invitations.php): short header, small formation slots, slim members. */
body.${P}-pty .hero{padding:12px 16px!important;margin-bottom:12px!important;}
body.${P}-pty .hero h1{margin:0!important;font-size:20px!important;}
body.${P}-pty .hero p{font-size:13px!important;line-height:1.45!important;}
body.${P}-pty .hero-grid{display:block!important;}
body.${P}-pty .hero-grid :is(p,.hero-card){display:none!important;}
body.${P}-pty .hero-grid .info-row{margin-top:8px!important;}
body.${P}-pty .top-actions{margin-bottom:10px!important;}
body.${P}-pty .section{padding:12px 14px!important;}
body.${P}-pty .section + .section{margin-top:12px!important;}
body.${P}-pty :is(.section-subtitle,.section-note){margin-top:4px!important;font-size:12px!important;line-height:1.45!important;}
body.${P}-pty .info-row{gap:6px!important;margin-top:6px!important;}
body.${P}-pty .info-row .pill{padding:4px 10px!important;}
body.${P}-pty :is(.party-card,.form-card,.info-box){margin-top:8px!important;padding:10px!important;}
body.${P}-pty .party-card{grid-template-columns:72px minmax(0,1fr)!important;gap:10px!important;}
body.${P}-pty .party-image{width:72px!important;height:72px!important;}
body.${P}-pty .party-name{font-size:18px!important;line-height:1.2;}
body.${P}-pty .formation-preview{gap:6px!important;margin-top:8px!important;}
body.${P}-pty .formation-slot{min-height:0!important;padding:6px!important;gap:1px!important;border-radius:10px!important;}
body.${P}-pty .formation-slot .muted{font-size:12px!important;}
body.${P}-pty .formation-slot .slot-preview-name{max-width:100%;overflow-wrap:anywhere;line-height:1.2;}
body .${P}-nopic{display:none!important;}
body .party-card.party-card:has(> .${P}-nopic){grid-template-columns:minmax(0,1fr)!important;}
body.${P}-pty .chat-log{padding:4px!important;}
body.${P}-pty .chat-msg{padding:6px 8px!important;}
body.${P}-pty .chat-msg .avatar{width:36px!important;height:36px!important;}
body.${P}-pty .chat-text{margin-top:0!important;font-size:14px!important;}
body.${P}-pty .member-list{gap:6px!important;margin-top:8px!important;}
body.${P}-pty .member-card{margin-top:0!important;padding:6px 10px!important;}
body.${P}-pty .member-card .avatar{width:38px!important;height:38px!important;}
body.${P}-pty .member-card .meta-line{margin-top:0!important;font-size:12px!important;line-height:1.35!important;}
body.${P}-pty .member-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));}
/* PvP match, Party (0.2.8): the game's arrangement and formation, about 95px per fighter instead of 340px. */
body.${P}-pvpb.party-battle{--fs:11px;--pic:44px;}
body.${P}-pvpb.party-battle .wrap{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-areas:"hero hero" "control control" "ally enemy" "logs logs"!important;gap:10px!important;}
body.${P}-pvpb.party-battle .wrap > .topbar{grid-area:hero;margin:0!important;padding:8px 14px!important;}
body.${P}-pvpb.party-battle .wrap > .topbar .sub{display:none!important;}
body.${P}-pvpb.party-battle .wrap > .topbar .pill{padding:4px 12px!important;}
body.${P}-pvpb.party-battle #battleControlCard{grid-area:control;margin:0!important;}
body.${P}-pvpb.party-battle #topTeamCard{grid-area:enemy;}
body.${P}-pvpb.party-battle #bottomTeamCard{grid-area:ally;}
body.${P}-pvpb.party-battle #battleLogCard{grid-area:logs;margin:0!important;}
body.${P}-pvpb.party-battle :is(#battleControlCard,#battleLogCard) > .card-h{min-height:0!important;padding:6px 14px!important;}
body.${P}-pvpb.party-battle #battleControlCard > .card-b{gap:6px!important;padding:8px 14px!important;}
body.${P}-pvpb.party-battle .actionRow{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:14px!important;}
body.${P}-pvpb.party-battle .turnBox{flex:1 1 auto!important;min-width:0!important;}
body.${P}-pvpb.party-battle .turnBox .turnLbl,body.${P}-pvpb.party-battle .combatTokenPanel > .lbl{display:none!important;}
body.${P}-pvpb.party-battle .timer{flex:none;min-height:0!important;padding:8px 16px!important;}
body.${P}-pvpb.party-battle .combatTokenPanel{flex:none;display:flex!important;flex-direction:row!important;align-items:center!important;gap:12px!important;min-width:0!important;padding:5px 14px!important;}
body.${P}-pvpb.party-battle .tokenValueWrap{gap:7px!important;margin:0!important;}
body.${P}-pvpb.party-battle .tokenValueWrap::after{content:"tokens";font-size:12px;color:rgba(224,242,255,.6);}
body.${P}-pvpb.party-battle .tokenOrb{width:20px!important;height:20px!important;}
body.${P}-pvpb.party-battle .combatTokenPanel :is(.val,#myTokens){font-size:20px!important;line-height:1.1!important;}
body.${P}-pvpb.party-battle #noteText{min-height:0!important;margin:0!important;}
body.${P}-pvpb.party-battle .ctrlRow{margin:0!important;gap:8px!important;}
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard){position:relative;height:auto!important;min-height:0!important;margin:0!important;min-width:0!important;border-top:2px solid #60a5fa!important;}
body.${P}-pvpb.party-battle:not(.${P}-def) #topTeamCard,body.${P}-pvpb.party-battle.${P}-def #bottomTeamCard{border-top-color:#f87171!important;}
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard) > .card-b{padding:6px!important;}
body.${P}-pvpb.party-battle .formation{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:auto!important;gap:5px!important;padding:0!important;max-width:none!important;}
/* The formation's empty corner holds the team's title. */
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard):has(.formation > .spacer:first-child) > .card-h{position:absolute;z-index:2;top:6px;left:6px;width:calc((100% - 22px) / 3);display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;min-height:0!important;padding:4px!important;border:0!important;background:none!important;box-sizing:border-box;pointer-events:none;}
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard) .card-title{font-size:var(--fs)!important;line-height:1.25!important;letter-spacing:.03em!important;}
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard) .card-h .badge{padding:2px 7px!important;font-size:var(--fs)!important;line-height:1.3!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box;}
body.${P}-pvpb.party-battle .formation .pSlot{display:grid!important;grid-template-columns:var(--pic) minmax(0,1fr) auto!important;grid-template-areas:"pic name state" "pic hp hp" "pic adv adv" "tok hint foot"!important;column-gap:7px!important;row-gap:2px!important;align-items:center!important;align-content:start!important;height:auto!important;min-height:0!important;padding:6px 8px!important;border-radius:10px!important;box-sizing:border-box!important;}
body.${P}-pvpb.party-battle .formation .pSlot > .emptyResource{display:none!important;}
body.${P}-pvpb.party-battle .formation .pfp{grid-area:pic;align-self:start;width:var(--pic)!important;height:var(--pic)!important;margin:0!important;}
body.${P}-pvpb.party-battle .formation .uname{grid-area:name;display:block!important;min-height:0!important;font-size:calc(var(--fs) + 1px)!important;line-height:1.3!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;}
body.${P}-pvpb.party-battle .formation .fighterMeta{grid-area:state;width:auto!important;min-height:0!important;}
body.${P}-pvpb.party-battle .formation .hpWrap{grid-area:hp;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:baseline;}
body.${P}-pvpb.party-battle .formation .hpText{display:contents!important;}
body.${P}-pvpb.party-battle .formation .hpText > :first-child{display:none!important;}
body.${P}-pvpb.party-battle .formation .hpText > :last-child{grid-area:1/2;font-size:var(--fs);font-weight:800;color:#c9d3e6;}
body.${P}-pvpb.party-battle .formation .hpAmount{grid-area:1/1;justify-content:flex-start!important;flex-wrap:nowrap!important;margin:0!important;font-size:var(--fs)!important;line-height:1.3;white-space:nowrap;overflow:hidden;}
body.${P}-pvpb.party-battle .formation .hpBar{grid-area:2/1/auto/3;height:6px!important;margin:1px 0 0!important;}
body.${P}-pvpb.party-battle .formation .advUnit{grid-area:adv;display:block!important;min-height:0!important;}
body.${P}-pvpb.party-battle .formation :is(.resourceCaption,.advChip){font-size:var(--fs)!important;line-height:1.3!important;}
body.${P}-pvpb.party-battle .formation .advMeter{height:3px!important;margin:1px 0 0!important;}
body.${P}-pvpb.party-battle .formation .fighterEffectHint{grid-area:hint;display:block!important;min-height:0!important;font-size:var(--fs)!important;line-height:1.3!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;}
body.${P}-pvpb.party-battle .formation .fighterFooter{display:contents!important;}
body.${P}-pvpb.party-battle .formation .fighterFooter .tokChip{grid-area:tok;font-size:calc(var(--fs) + 1px)!important;line-height:1.1!important;white-space:nowrap;}
body.${P}-pvpb.party-battle .formation .fighterFooter .effectBtn{grid-area:foot;width:auto!important;margin:0!important;border-radius:8px!important;white-space:nowrap!important;}
/* The result, seen from your side (the game's badge says "Allied victory" for the attackers, also when they beat you). */
body.${P}-pvpb.party-battle.${P}-win #noteText{color:#4ade80!important;font-weight:700;}
body.${P}-pvpb.party-battle.${P}-loss #noteText{color:#f87171!important;font-weight:700;}
/* "ALLY" / "ENEMY" / "DOWN" go: the team's colour, title and the dimmed card say it; "TURN" and "TARGET" stay. */
body.${P}-pvpb.party-battle .formation .pSlot:not(.turn,.targeted) .fighterState{display:none!important;}
body.${P}-pvpb.party-battle .formation .hpWrap{column-gap:4px;}
body.${P}-pvpb.party-battle .formation .fighterFooter small{display:block!important;font-size:9px!important;}
body.${P}-pvpb.party-battle .formation .fighterFooter .effectBtn{height:26px!important;min-height:0!important;padding:0 10px!important;font-size:10.5px!important;}
@media (max-width:1300px){
body.${P}-pvpb.party-battle .formation .pSlot{grid-template-columns:auto minmax(0,1fr) auto!important;grid-template-areas:"name name state" "hp hp hp" "adv adv adv" "tok hint foot"!important;}
body.${P}-pvpb.party-battle .formation :is(.pfp,.numtag,.fighterEffectHint){display:none!important;}
body.${P}-pvpb.party-battle .formation .pSlot:not(.turn,.targeted) .uname{grid-column:1/-1!important;}
body.${P}-pvpb.party-battle .formation .fighterFooter .effectBtn{padding:0 6px!important;font-size:10px!important;}
}
/* Battle log (pvp_battle.php): whole sentences, each side in its colour, a line between turns, the time without the date. */
body.${P}-pvpb .logLine{align-items:flex-start!important;border-radius:0!important;border-bottom:0!important;border-left:3px solid transparent;transform:none!important;}
body.${P}-pvpb .logLine.${P}-ally{border-left-color:#60a5fa;background:rgba(59,130,246,.10);}
body.${P}-pvpb .logLine.${P}-enemy{border-left-color:#f87171;background:rgba(239,68,68,.09);}
body.${P}-pvpb .logLine.${P}-turn{margin-top:6px;border-top:1px solid rgba(148,163,184,.28);}
body.${P}-pvpb .logLine.${P}-turn .logText{font-weight:700;}
body.${P}-pvpb .logLine.${P}-turn.${P}-ally .logText{color:#93c5fd;}
body.${P}-pvpb .logLine.${P}-turn.${P}-enemy .logText{color:#fca5a5;}
body.${P}-pvpb .logLine.${P}-key .logText{color:#ffd76a;font-weight:700;}
::highlight(${P}-dmg){color:#ffd76a;}
body.${P}-pvpb #battleLogCard{scroll-margin-top:72px;}
body.${P}-pvpb #battleLogCard .logBox{max-height:min(56vh,560px)!important;}
body.${P}-pvpb.${P}-ended #battleLogCard .logBox{max-height:none!important;}
body.${P}-pvpb .logLine{padding:5px 10px!important;gap:14px!important;font-size:14px!important;}
body.${P}-pvpb .logText{white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere;line-height:1.45;}
/* The date wraps onto a line of its own above the visible one. */
body.${P}-pvpb .logTime{display:flex!important;flex-direction:column;justify-content:flex-end;flex:0 0 66px;width:66px;height:20px;overflow:hidden;white-space:normal!important;text-align:right;font-size:12px!important;line-height:20px!important;}
/* Adventurer's Guild: a quest is its title, objective and reward; tap for the story. Shop and ranks: short rows. */
body.${P}-adv .quests-header{gap:4px!important;margin:0 0 6px!important;}
body.${P}-adv .quests-header-text{width:100%!important;max-width:none!important;}
body.${P}-adv :is(.quest-row,.adv-shop-row){padding:7px 10px!important;gap:3px!important;}
body.${P}-adv .${P}-card{cursor:pointer;}
body.${P}-adv .quest-main-title{font-size:14px!important;margin:0!important;line-height:1.35;}
body.${P}-adv .quest-main-title::before{content:"▸";display:inline-block;width:14px;font-size:12px;opacity:.6;}
body.${P}-adv .${P}-open .quest-main-title::before{content:"▾";}
body.${P}-adv .${P}-card:not(.${P}-open) :is(.quest-main-desc,.quest-tags,.adv-shop-item-desc,.adv-shop-tags){display:none!important;}
body.${P}-adv .quest-main-desc{margin:2px 0 4px!important;}
body.${P}-adv .quest-requirements{border:0!important;background:none!important;padding:0!important;margin:0!important;gap:6px!important;}
body.${P}-adv .quest-req-label{display:none!important;}
body.${P}-adv .quest-req-text{font-size:13px!important;line-height:1.35!important;}
body.${P}-adv .quest-side{display:flex!important;align-items:center;justify-content:space-between;gap:8px!important;text-align:left!important;}
body.${P}-adv .quest-reward-label{display:none!important;}
body.${P}-adv .quest-reward{font-size:13px!important;margin:0!important;}
body.${P}-adv .quest-cooldown-box{display:flex!important;align-items:center;gap:6px;width:auto!important;padding:2px 8px!important;margin:0!important;flex:none;}
body.${P}-adv .quest-cooldown-label{font-size:0!important;margin:0!important;}
body.${P}-adv .quest-cooldown-label::before{content:"⏳";font-size:12px;}
body.${P}-adv .quest-cooldown-timer{font-size:13px!important;line-height:1.4!important;margin:0!important;}
body.${P}-adv .quest-side button{min-height:32px!important;padding:4px 12px!important;margin:0!important;flex:none;}
body.${P}-adv .adv-shop-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;}
body.${P}-adv .adv-shop-stats{margin:2px 0 0!important;}
body.${P}-adv .adv-shop-side{text-align:right!important;}
body.${P}-adv :is(.adv-shop-price,.adv-shop-limit){font-size:12px!important;margin:0 0 2px!important;}
body.${P}-adv .rank-row{display:grid!important;grid-template-columns:72px minmax(0,1fr)!important;gap:8px!important;padding:5px 10px!important;align-items:center;}
body.${P}-adv .rank-desc{font-size:12px!important;line-height:1.35!important;margin:0!important;}
body.${P}-adv .leaderboard-table :is(th,td){padding:4px 6px!important;}
/* Battle Pass: short header, smaller reward tiles. */
body.${P}-bp .bp-hero{min-height:0!important;height:auto!important;padding:0!important;margin:0 0 8px!important;}
body.${P}-bp .bp-hero__content{position:relative!important;inset:auto!important;transform:none!important;padding:8px 12px!important;}
body.${P}-bp h1{font-size:18px!important;margin:0!important;}
body.${P}-bp .bp-hero p{font-size:13px!important;margin:2px 0 6px!important;}
body.${P}-bp .hero-row{gap:6px!important;margin:0!important;}
body.${P}-bp .btn-ghost{padding:5px 10px!important;font-size:13px!important;}
body.${P}-bp .wrap{padding:8px 10px!important;}
body.${P}-bp .wrap > .card{padding:10px 12px!important;margin:0 0 8px!important;}
body.${P}-bp .title{font-size:17px!important;}
body.${P}-bp .bp-scroll{gap:6px!important;}
body.${P}-bp .level-card{padding:6px!important;min-width:84px!important;width:84px!important;box-sizing:border-box!important;}
body.${P}-bp .level-card .lvl-top{gap:3px!important;margin:0 0 4px!important;}
body.${P}-bp .level-card .lvl-badge{font-size:10px!important;padding:1px 4px!important;}
body.${P}-bp .level-card :is(.item-tile,.item-tile img){width:52px!important;height:52px!important;min-width:0!important;margin:0 auto!important;}
body.${P}-bp .level-card .item-qty{font-size:11px!important;padding:1px 4px!important;}
body.${P}-bp .level-card .scroll-arrow[disabled]{display:none!important;}
body.${P}-bp .level-card .claim-area{margin-top:4px!important;}
body.${P}-bp .claimed-tag{font-size:11px!important;padding:2px 4px!important;}
/* Player profile */
body.${P}-prof .player-profile-head{gap:12px!important;align-items:flex-start!important;}
body.${P}-prof .player-profile-head .avatar{width:64px!important;height:64px!important;flex:none!important;}
body.${P}-prof .player-profile-head .avatar img{width:100%!important;height:100%!important;}
body.${P}-prof .player-profile-head h1{margin:0!important;}
body.${P}-prof .player-profile-head .muted{font-size:13px;}
body.${P}-prof :is(.profile-guild,.profile-stats){margin-top:4px!important;gap:4px!important;}
body.${P}-prof .profile-pill{padding:3px 8px!important;font-size:12px!important;}
body.${P}-prof .sec-title{font-size:16px!important;}
body.${P}-prof .${P}-sec-head > .toggle{display:none!important;}
body.${P}-prof .titles-grid .muted{font-size:13px;grid-column:1/-1;}
body.${P}-prof .panel.section > .grid{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
body.${P}-prof .grid > .card{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;gap:10px!important;padding:5px 8px!important;min-height:0!important;}
body.${P}-prof .grid > .card :is(.thumb,.thumb img){width:40px!important;height:40px!important;min-width:0!important;}
body.${P}-prof .grid > .card .row{gap:2px 8px!important;margin:0!important;}
body.${P}-prof .grid > .card .name{font-size:14px!important;line-height:1.25;}
body.${P}-prof .grid > .card :is(.stat,.rarity-pill,.rarity){font-size:12px!important;padding:1px 6px!important;}
body.${P}-prof .grid > .card .desc{font-size:12px!important;line-height:1.35!important;margin:1px 0 0!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
/* Guild Directory */
body.${P}-gdir .guild-directory{padding:8px 10px!important;}
body.${P}-gdir .gd-hero{padding:0 0 8px!important;margin:0 0 8px!important;gap:6px!important;}
body.${P}-gdir .gd-hero .gd-kicker,body.${P}-gdir .gd-hero > .gd-button{display:none!important;}
body.${P}-gdir .gd-hero p{font-size:13px!important;line-height:1.35!important;margin:0!important;}
body.${P}-gdir .gd-membership{display:flex!important;flex-direction:row!important;align-items:center!important;padding:8px 12px!important;margin:0 0 8px!important;gap:10px!important;}
body.${P}-gdir .gd-membership > div{flex:1;min-width:0;}
body.${P}-gdir .gd-membership p{display:none!important;}
body.${P}-gdir .gd-membership strong{font-size:14px!important;margin:0!important;}
body.${P}-gdir .gd-button{min-height:36px!important;padding:5px 12px!important;}
body.${P}-gdir .gd-toolbar{padding:0!important;margin:0 0 8px!important;gap:6px!important;}
body.${P}-gdir .gd-toolbar label{display:none!important;}
body.${P}-gdir .gd-toolbar :is(input,select){min-height:38px!important;height:38px!important;padding:4px 10px!important;margin:0!important;}
body.${P}-gdir .gd-results{margin:0 0 6px!important;padding:0!important;}
body.${P}-gdir .gd-results p{margin:0!important;}
body.${P}-gdir .gd-grid{gap:6px!important;}
body.${P}-gdir .gd-card{display:grid!important;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:0 10px!important;padding:8px 10px!important;min-height:0!important;}
body.${P}-gdir .gd-card-head{display:contents!important;}
body.${P}-gdir .gd-emblem{grid-column:1;grid-row:1/span 2;width:40px!important;height:40px!important;margin:0!important;}
body.${P}-gdir .gd-badge{white-space:nowrap;width:max-content!important;max-width:none!important;grid-column:3;grid-row:1;justify-self:end;margin:0!important;padding:1px 7px!important;font-size:10px!important;}
body.${P}-gdir .gd-tag{grid-column:2;grid-row:1;margin:0!important;font-size:11px!important;}
body.${P}-gdir .gd-card h2{grid-column:2;grid-row:2;margin:0!important;font-size:15px!important;line-height:1.25!important;min-width:0;}
body.${P}-gdir .gd-card h2 a{font-size:15px!important;}
body.${P}-gdir .gd-card-description{grid-column:1/-1;grid-row:3;margin:4px 0 0!important;font-size:13px!important;line-height:1.35!important;min-height:0!important;height:auto!important;-webkit-line-clamp:2!important;}
body.${P}-gdir .gd-capacity{grid-column:1/-1;grid-row:4;margin:4px 0 0!important;padding:0!important;display:flex!important;align-items:center;gap:10px;font-size:12px;}
body.${P}-gdir .gd-capacity > span{white-space:nowrap;}
body.${P}-gdir .gd-capacity > div{flex:1;margin:0!important;}
body.${P}-gdir .gd-card-link{grid-column:3;grid-row:2;width:auto!important;min-height:30px!important;margin:2px 0 0!important;padding:3px 10px!important;font-size:0!important;}
body.${P}-gdir .gd-card-link::after{content:"View";font-size:13px;}
/* Home: page title and "Active players today" on one line each. */
body.${P}-bmer .storePanel > img.banner{height:44px!important;margin:6px 0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .topbar{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:6px 0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .topbar .title{font-size:22px!important;line-height:1.2!important;margin:0!important;}
body:is(.${P}-bmer,.${P}-forge) .topbar-ctl{width:auto!important;flex:none!important;}
body.${P}-bmer .storeHead{gap:6px!important;margin:0!important;}
body.${P}-bmer .storeDesc{font-size:13px!important;line-height:1.4!important;margin:2px 0 0!important;}
body.${P}-bmer .currencyBox{padding:4px 10px!important;margin:0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .grid{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;margin:6px 0 0!important;}
body:is(.${P}-bmer,.${P}-forge) .cardWrap{display:block!important;margin:0!important;min-height:0!important;}
body.${P}-bmer .cardWrap > .card{margin:0!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap;align-items:center!important;gap:4px 8px!important;height:auto!important;min-height:0!important;padding:6px 8px!important;}
body.${P}-bmer .card > .row{flex:1 1 0!important;min-width:0!important;gap:10px!important;align-items:center!important;margin:0!important;}
body.${P}-bmer .card > .row > div{min-width:0;font-size:13px;line-height:1.35;}
body.${P}-bmer .card .img{width:44px!important;height:44px!important;flex:none!important;}
body.${P}-bmer .card > .row > div > *{margin:0!important;}
body.${P}-bmer .card > .actions{flex:none!important;width:auto!important;margin:0!important;padding:0!important;gap:6px!important;flex-wrap:nowrap!important;}
body.${P}-bmer .card .qty{width:46px!important;min-width:0!important;height:34px!important;padding:2px 6px!important;box-sizing:border-box!important;}
body.${P}-bmer .card .buy{width:58px!important;min-width:0!important;height:34px!important;padding:2px!important;}
body.${P}-bmer .card > .hint{flex:1 1 100%;margin:0!important;}
body.${P}-decr .note{font-size:13px!important;line-height:1.4!important;margin:0 0 6px!important;}
body.${P}-decr .grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto!important;align-items:center!important;gap:0 10px!important;padding:6px 8px!important;min-height:0!important;text-align:left!important;}
body.${P}-decr .card > *{grid-column:1/-1;margin:0!important;text-align:left!important;font-size:12px;}
body.${P}-decr .card > .img{grid-column:1;grid-row:1/span 3;width:48px!important;height:48px!important;}
body.${P}-decr .card > .name{grid-column:2;grid-row:1;font-size:14px!important;line-height:1.3;text-align:left!important;}
body.${P}-decr .card.legendary > .name{color:#ffd45e;}
body.${P}-decr .card > .legendary-badge{display:none!important;}
body.${P}-decr .card > :is(.meta,.qty){grid-column:2;font-size:12px!important;line-height:1.35!important;text-align:left!important;}
body.${P}-decr .card > .actions{grid-column:3;grid-row:1/span 3;width:auto!important;display:flex!important;gap:6px!important;padding:0!important;}
body.${P}-decr .card .select{width:56px!important;flex:none!important;height:34px!important;padding:2px 4px!important;}
body.${P}-decr .card .decraft-btn{width:auto!important;flex:none!important;height:34px!important;padding:2px 12px!important;}
body.${P}-forge .cardWrap > .badge{display:none!important;}
body.${P}-forge .cardWrap > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto!important;align-items:center!important;align-content:start!important;gap:2px 10px!important;padding:8px 10px!important;width:auto!important;height:auto!important;min-height:0!important;text-align:left!important;}
body.${P}-forge .card > *{grid-column:2/-1;margin:0!important;min-width:0;min-height:0!important;}
body.${P}-forge .card > .img{grid-column:1!important;grid-row:1/span 3;width:48px!important;height:48px!important;align-self:start;}
body.${P}-forge .card > .name{font-size:14px!important;line-height:1.3!important;text-align:left!important;}
body.${P}-forge .card.legendaryGlow > .name{color:#ffd45e;}
body.${P}-forge .card.mythicalGlow > .name{color:#8fc0ff;}
body.${P}-forge .card > :is(.stats,.power,.hint,.muted){font-size:12px!important;line-height:1.4!important;text-align:left!important;}
body.${P}-forge .card > :is(.next,.matRow){grid-column:1/-1!important;}
body.${P}-forge .card > .next{display:flex!important;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:4px 8px!important;margin:4px 0 0!important;}
body.${P}-forge .card .nextTitle{margin:0!important;font-size:12px!important;}
body.${P}-forge .card .nextStats{margin:0!important;gap:4px!important;flex-wrap:wrap;}
body.${P}-forge .card .delta{padding:1px 6px!important;font-size:12px!important;}
body.${P}-forge .card > .matRow{display:flex!important;justify-content:flex-start!important;gap:4px 10px!important;margin:4px 0 0!important;}
body.${P}-forge .card .mat{display:flex!important;flex-direction:row!important;align-items:center;gap:4px!important;width:auto!important;}
body.${P}-forge .card .mat img{width:28px!important;height:28px!important;}
body.${P}-forge .card .mat .qty{margin:0!important;font-size:12px!important;}
body.${P}-forge .card > .gold{grid-column:1/span 2!important;font-size:13px!important;text-align:left!important;}
body.${P}-forge .card > .actions{grid-column:3!important;width:auto!important;padding:0!important;}
body.${P}-forge .card > .actions:not(.gold + .actions){grid-column:1/-1!important;}
body.${P}-forge .card .upgrade{width:auto!important;min-height:34px!important;padding:4px 14px!important;}
/* Relics */
body.${P}-relic .relic-hero{padding:10px 12px!important;margin:0 0 8px!important;min-height:0!important;}
body.${P}-relic .relic-hero-top{margin:0!important;min-height:0!important;}
body.${P}-relic .relic-hero .relic-kicker{display:none!important;}
body.${P}-relic .relic-hero p{font-size:13px!important;line-height:1.4!important;margin:0!important;}
body.${P}-relic .relic-summary{padding:8px 12px!important;margin:0 0 8px!important;}
body.${P}-relic .summary-head{margin:0!important;}
body.${P}-relic .summary-head strong{font-size:14px!important;}
body.${P}-relic .summary-grid{margin:4px 0!important;gap:4px!important;}
body.${P}-relic .summary-empty{padding:0!important;font-size:13px!important;}
body.${P}-relic .summary-foot{margin:0!important;}
body.${P}-relic .collection-row{margin:0 0 8px!important;}
body.${P}-relic .collection-spine{padding:8px 12px!important;gap:4px!important;}
body.${P}-relic .collection-spine > div:first-child > span{display:none!important;}
body.${P}-relic .collection-spine h2{font-size:17px!important;line-height:1.25!important;margin:0!important;}
body.${P}-relic .collection-side{gap:10px!important;margin:0!important;}
body.${P}-relic .collection-progress strong{font-size:13px!important;}
body.${P}-relic .collection-progress .progress-track{height:4px!important;margin:2px 0!important;}
body.${P}-relic .collection-progress small{font-size:12px!important;}
body.${P}-relic .collection-toggle{min-height:34px!important;padding:4px 14px!important;}
body.${P}-relic .relic-row{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;padding:4px 8px 8px!important;}
body.${P}-relic .relic-row[hidden]{display:none!important;}
body.${P}-relic .relic-card{grid-template-columns:40px minmax(0,1fr)!important;align-items:center!important;gap:0 10px!important;padding:5px 8px!important;min-height:0!important;}
body.${P}-relic .relic-art{width:40px!important;height:40px!important;min-height:0!important;}
body.${P}-relic .relic-art img{width:36px!important;height:36px!important;max-height:none!important;object-fit:contain!important;}
body.${P}-relic .relic-info{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 8px;}
body.${P}-relic .relic-info > *{margin:0!important;}
body.${P}-relic .relic-info h3{grid-column:1;grid-row:1;font-size:14px!important;line-height:1.3!important;}
body.${P}-relic .relic-tier{grid-column:2;grid-row:1;font-size:10px!important;}
body.${P}-relic .relic-lines{grid-column:1;grid-row:2;display:flex!important;flex-direction:row!important;flex-wrap:wrap;gap:0 8px!important;}
body.${P}-relic .relic-lines span{font-size:12px!important;}
body.${P}-relic .relic-meta{grid-column:2;grid-row:2;justify-self:end;}
body.${P}-relic .relic-meta span{padding:0 6px!important;font-size:10px!important;}
/* Weekly Treasury (weekly_deals.php; the page has no top bar) */
body.${P}-deal .shell{padding:8px!important;width:auto!important;}
body.${P}-deal .topbar{margin:0 0 6px!important;}
body.${P}-deal .topbar .back{min-height:36px!important;padding:4px 12px!important;font-size:14px!important;}
body.${P}-deal .hero{padding:10px 12px!important;margin:0 0 8px!important;min-height:0!important;}
body.${P}-deal :is(.hero,.section-head) .eyebrow{display:none!important;}
body.${P}-deal .hero h1{font-size:22px!important;line-height:1.2!important;margin:0!important;}
body.${P}-deal .hero-copy{font-size:13px!important;line-height:1.4!important;margin:4px 0 6px!important;}
body.${P}-deal .hero-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin:0!important;}
body.${P}-deal .hero-stat{padding:5px 10px!important;min-height:0!important;}
body.${P}-deal .hero-stat span{font-size:11px!important;}
body.${P}-deal .hero-stat strong{font-size:14px!important;margin:0!important;}
body.${P}-deal .section-head{flex-direction:row!important;align-items:baseline!important;justify-content:space-between!important;margin:8px 0 6px!important;gap:8px!important;}
body.${P}-deal .section-head h2{font-size:17px!important;margin:0!important;}
body.${P}-deal .section-head p{font-size:12px!important;margin:0!important;}
body.${P}-deal .deal-grid{gap:6px!important;}
body.${P}-deal .deal-card{display:grid!important;grid-template-columns:56px minmax(0,1fr) auto!important;align-items:start;align-content:start;gap:2px 10px!important;padding:8px 10px!important;min-height:0!important;width:auto!important;}
body.${P}-deal .deal-content{display:contents!important;}
body.${P}-deal .deal-card :is(.deal-meta,.deal-title,.deal-description,.reward-list,.options,.deal-footer){margin:0!important;}
body.${P}-deal .deal-art{grid-column:1;grid-row:1/span 2;width:56px!important;height:56px!important;min-height:0!important;aspect-ratio:auto!important;border-radius:8px;overflow:hidden;}
body.${P}-deal .deal-art::after,body.${P}-deal .deal-art::before{display:none!important;}
body.${P}-deal .deal-art img{min-height:0!important;position:static!important;display:block;width:100%!important;height:100%!important;object-fit:cover!important;}
body.${P}-deal .deal-title{grid-column:2;grid-row:1;font-size:15px!important;line-height:1.3!important;min-height:0!important;}
body.${P}-deal .deal-meta{grid-column:3;grid-row:1/span 2;flex-direction:column!important;align-items:flex-end!important;gap:3px!important;}
body.${P}-deal .deal-meta .pill{padding:1px 7px!important;font-size:10px!important;min-height:0!important;}
body.${P}-deal .deal-description{grid-column:2;grid-row:2;font-size:12px!important;line-height:1.35!important;min-height:0!important;}
body.${P}-deal .deal-content > :is(.reward-list,.options,.deal-footer){grid-column:1/-1;}
body.${P}-deal .deal-card .reward-list{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:4px!important;}
body.${P}-deal .deal-card .reward-chip{flex:none!important;width:auto!important;padding:2px 8px 2px 3px!important;gap:5px!important;font-size:12px!important;min-height:0!important;}
body.${P}-deal .options{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;max-height:none!important;}
body.${P}-deal .option-inner{height:100%;box-sizing:border-box;padding:6px 8px!important;}
body.${P}-deal .option-name{font-size:13px!important;line-height:1.3!important;margin:0 0 3px!important;}
body.${P}-deal .option .reward-chip{border:0!important;background:none!important;padding:0!important;}
body.${P}-deal .deal-footer{display:flex!important;align-items:center!important;justify-content:space-between!important;padding:4px 0 0!important;border:0!important;}
body.${P}-deal .deal-footer .price > span{display:none!important;}
body.${P}-deal .deal-footer .price strong{font-size:15px!important;}
body.${P}-deal .deal-footer .buy{min-height:36px!important;padding:4px 16px!important;font-size:14px!important;}
/* Guild page: buildings as short rows. */
body.${P}-gd-guild .panel table :is(th,td){padding:4px 8px!important;font-size:14px!important;}
/* World map: smaller pins, so they no longer cover each other's names. */
body.${P}-map .wrap > h2{font-size:22px!important;margin:4px 0!important;}
body.${P}-map .intro{font-size:13px!important;line-height:1.4!important;margin:0 0 8px!important;}
body.${P}-map .pin .icon{width:46px!important;height:46px!important;}
body.${P}-map .pin{width:auto!important;}
body.${P}-map .legend{font-size:13px!important;margin-top:6px!important;}
/* ---------- winter event, "The Winter That Stole Midnight" (event_page.php?event=15) ---------- */
/* Matched by its own sections (:has), so other events are left alone and content that arrives later is styled too. */
body.${P}-evt:has(#content > #court) .hero{border-radius:12px 12px 0 0!important;}
body.${P}-evt:has(#content > #court) main > header{padding:8px 4px!important;}
body.${P}-evt:has(#content > #court) .hero .copy{padding:56px 14px 10px!important;}
body.${P}-evt:has(#content > #court) .hero h1{font-size:24px!important;letter-spacing:0!important;margin:2px 0 4px!important;}
body.${P}-evt:has(#content > #court) .hero .copy p{font-size:13px!important;line-height:1.4!important;margin:0!important;max-width:none!important;}
body.${P}-evt:has(#content > #court) .over{font-size:10px!important;}
body.${P}-evt:has(#content > #court) main > nav{padding:0 4px!important;gap:2px!important;justify-content:flex-start!important;}
body.${P}-evt:has(#content > #court) main > nav :is(a,button){padding:11px 8px!important;font-size:14px!important;}
body.${P}-evt:has(#content > #court) section{margin-top:8px!important;padding:10px 12px!important;scroll-margin-top:8px;}
body.${P}-evt:has(#content > #court) section h2{font-size:19px!important;line-height:1.2!important;margin:2px 0 6px!important;}
body.${P}-evt:has(#content > #court) section h3{font-size:15px!important;margin:4px 0!important;}
body.${P}-evt:has(#content > #court) section p{font-size:13px!important;line-height:1.4!important;margin:2px 0 8px!important;}
body.${P}-evt:has(#content > #court) .note{font-size:12px!important;margin:8px 0 0!important;}
body.${P}-evt:has(#content > #court) #court{padding:0!important;}
body.${P}-evt:has(#content > #court) #guardian{height:170px!important;aspect-ratio:auto!important;object-fit:cover!important;object-position:50% 35%;}
body.${P}-evt:has(#content > #court) .build{padding:10px 12px!important;}
body.${P}-evt:has(#content > #court) .wallet{padding:8px 0!important;}
body.${P}-evt:has(#content > #court) .wallet img{width:28px!important;height:28px!important;}
body.${P}-evt:has(#content > #court) .wallet b{font-size:17px!important;line-height:1.1!important;}
body.${P}-evt:has(#content > #court) .buttons button{min-height:38px;padding:6px 8px!important;}
body.${P}-evt:has(#content > #court) #scoreline{margin-top:6px!important;}
/* Bosses: one row each. */
body.${P}-evt:has(#content > #court) #foes{grid-template-columns:minmax(0,1fr)!important;}
body.${P}-evt:has(#content > #court) .raid{flex-direction:row!important;align-items:center;border-radius:10px!important;}
body.${P}-evt:has(#content > #court) .raid .foe{flex:1 1 0!important;min-width:0;min-height:0!important;aspect-ratio:auto!important;display:grid!important;grid-template-columns:48px minmax(0,1fr) auto;align-items:center!important;gap:0 10px;padding:5px 8px!important;}
body.${P}-evt:has(#content > #court) .foe::before{display:none!important;}
body.${P}-evt:has(#content > #court) .foe img{position:static!important;grid-column:1;grid-row:1/span 2;width:48px!important;height:48px!important;border-radius:8px;}
body.${P}-evt:has(#content > #court) .foe b{grid-column:2;grid-row:1;font-size:15px!important;align-self:end;}
body.${P}-evt:has(#content > #court) .foe small{grid-column:2;grid-row:2;align-self:start;}
body.${P}-evt:has(#content > #court) .foe span{grid-column:3;grid-row:1/span 2;margin:0!important;padding:2px 6px!important;font-size:10px!important;}
body.${P}-evt:has(#content > #court) .raid-clock{flex:none;width:92px;padding:4px 6px!important;font-size:12px!important;}
/* Carousel: ten prizes in two rows of five, the wish buttons between them. */
body.${P}-evt:has(#content > #court) #parcels{margin:6px 0!important;}
body.${P}-evt:has(#content > #court) #parcels button{min-width:48px!important;padding:5px 2px!important;gap:2px!important;font-size:13px!important;}
body.${P}-evt:has(#content > #court) #parcels .icon{width:32px!important;}
body.${P}-evt:has(#content > #court) #wheel{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) #wheel .hub{grid-area:2/1/3/6!important;padding:6px!important;}
body.${P}-evt:has(#content > #court) #pityTrack{margin:4px auto 8px!important;}
body.${P}-evt:has(#content > #court) .hub small{padding-top:4px!important;}
body.${P}-evt:has(#content > #court) .prize{min-height:0!important;padding:5px 2px!important;gap:3px!important;align-content:start!important;}
body.${P}-evt:has(#content > #court) .prize .icon{width:34px!important;height:34px!important;}
body.${P}-evt:has(#content > #court) .prize b{font-size:11px!important;line-height:1.2!important;overflow-wrap:anywhere;}
body.${P}-evt:has(#content > #court) .prize small{font-size:9px!important;padding:0!important;}
/* Merchant and foundry: small portrait, the list without its own scroll box. */
body.${P}-evt:has(#content > #court) .keeper{width:56px!important;margin:0 0 6px 10px!important;border-radius:10px!important;}
body.${P}-evt:has(#content > #court) #stock{max-height:none!important;overflow:visible!important;padding-right:0!important;}
body.${P}-evt:has(#content > #court) .offer{padding:4px 0!important;}
body.${P}-evt:has(#content > #court) .offer .icon{width:34px!important;height:34px!important;}
body.${P}-evt:has(#content > #court) .offer small{line-height:1.2;}
/* Battle pass and packs. */
body.${P}-evt:has(#content > #court) .pass-head{gap:2px 9px!important;}
body.${P}-evt:has(#content > #court) #pass-claim{margin:0 0 6px!important;padding:7px!important;}
body.${P}-evt:has(#content > #court) #pass-tracks{margin:6px 0!important;}
body.${P}-evt:has(#content > #court) #pass-tracks button{padding:5px 3px!important;font-size:14px!important;}
body.${P}-evt:has(#content > #court) :is(#covenant,#winter-store) small{font-size:12px!important;margin:1px 0 0!important;}
body.${P}-evt:has(#content > #court) :is(#pass-back,#pass-forward){min-height:36px;padding:4px 14px!important;}
body.${P}-evt:has(#content > #court) .pass-row > span{margin-top:4px!important;font-size:12px!important;}
body.${P}-evt:has(#content > #court) .pass-row button{padding:3px 2px!important;gap:2px!important;}
body.${P}-evt:has(#content > #court) .pass-row .icon{width:26px!important;height:26px!important;}
body.${P}-evt:has(#content > #court) .pass-offers{gap:6px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article{grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto!important;align-items:center;gap:0 10px!important;padding:6px 10px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > h3{grid-column:1;grid-row:1;margin:0!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > div{grid-column:1/-1;grid-row:2;display:flex;flex-wrap:wrap;gap:2px 12px;}
body.${P}-evt:has(#content > #court) .pass-offers article span{margin:2px 0!important;font-size:13px!important;gap:5px!important;}
body.${P}-evt:has(#content > #court) .pass-offers .icon{width:26px!important;height:26px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > small{grid-column:2;grid-row:1;}
body.${P}-evt:has(#content > #court) .pass-offers article > button{grid-column:1/-1;grid-row:3;margin:3px 0 0!important;padding:6px!important;min-height:34px;font-size:13px!important;}
/* Daily login, standings, trophies. */
body.${P}-evt:has(#content > #court) #days{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) #days button{min-height:0!important;padding:5px 2px!important;gap:2px!important;font-size:11px!important;line-height:1.2;align-content:start;}
body.${P}-evt:has(#content > #court) #days span{font-size:13px!important;}
body.${P}-evt:has(#content > #court) #days .icon{width:34px!important;height:34px!important;}
body.${P}-evt:has(#content > #court) .standing{padding:4px 0!important;font-size:13px!important;}
body.${P}-evt:has(#content > #court) .guild-medal{width:24px!important;height:24px!important;}
body.${P}-evt:has(#content > #court) .reward-boards{margin-top:8px!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) .ec-ranking-board{padding:0!important;margin:0!important;}
body.${P}-evt:has(#content > #court) .ranking-prizes summary{padding:8px 0!important;font-size:15px!important;}
body.${P}-evt:has(#content > #court) .winter-podium img{width:56px!important;margin-bottom:2px!important;}
/* Its popups (rules, stages, rewards, carousel prizes). The game sets position:relative on every dialog, which undoes the
   browser's fixed placement: the popup sat at the top of the page while you were further down. */
body.${P}-evt dialog#popup:has(> #subject):modal{position:fixed!important;inset:0!important;margin:auto!important;}
body.${P}-evt dialog#popup:has(> #subject){padding:14px!important;}
body.${P}-evt dialog#popup:has(> #subject):has(.results){width:min(94vw,640px)!important;max-width:none!important;}
body.${P}-evt dialog#popup:has(> #subject) > .over{display:block;margin-right:44px;}
body.${P}-evt dialog#popup:has(> #subject) .results{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;margin:0 0 8px!important;}
body.${P}-evt dialog#popup:has(> #subject) .results:has(> :nth-child(2)){grid-template-columns:repeat(3,minmax(0,1fr))!important;}
body.${P}-evt dialog#popup:has(> #subject) .results > div{display:grid!important;grid-template-columns:auto minmax(0,1fr);justify-items:start!important;align-items:center;gap:0 8px!important;padding:5px 8px!important;text-align:left!important;font-size:13px!important;line-height:1.25;}
body.${P}-evt dialog#popup:has(> #subject) .results .icon{width:32px!important;height:32px!important;}
body.${P}-evt dialog#popup:has(> #subject) > h2{font-size:19px!important;margin:2px 36px 6px 0!important;}
body.${P}-evt dialog#popup:has(> #subject) h3{font-size:15px!important;margin:8px 0 2px!important;}
body.${P}-evt dialog#popup:has(> #subject) p{font-size:14px!important;line-height:1.45!important;margin:2px 0 6px!important;}
/* ---------- guild pages ---------- */
/* Dungeon hall (guild_dungeon.php): every template and previous instance is one row (64px picture, name, tags,
   buttons) instead of a 300px square picture each. The long description is hidden (Info has it). */
body.${P}-gd-hall .wrap > .row:first-child{gap:4px 6px!important;}
body.${P}-gd-hall .wrap > .row:first-child h2{font-size:18px!important;margin:0!important;flex:1 1 100%;}
body.${P}-gd-hall .wrap > .row .tag{font-size:12px!important;padding:1px 6px!important;margin:0!important;}
body.${P}-gd-hall .rules-callout{padding:8px 10px!important;gap:8px!important;}
body.${P}-gd-hall .rules-icon{font-size:18px!important;}
body.${P}-gd-hall .rules-title{font-size:14px!important;margin:0 0 2px!important;}
body.${P}-gd-hall .rules-text{font-size:13px!important;line-height:1.4!important;}
body.${P}-gd-hall .section-title{margin:12px 0 6px!important;font-size:14px;}
body.${P}-gd-hall .grid{display:flex!important;flex-direction:column!important;gap:6px!important;}
body.${P}-gd-hall .grid > .card{display:grid!important;grid-template-columns:64px minmax(0,1fr);align-items:center;column-gap:10px;max-width:none!important;width:100%!important;padding:6px!important;border-radius:12px!important;}
body.${P}-gd-hall .grid > .card > .banner{width:64px!important;height:64px!important;aspect-ratio:auto!important;border-radius:8px;align-self:start;}
body.${P}-gd-hall .grid > .card > .body{padding:0!important;min-width:0;}
body.${P}-gd-hall .card .h{font-size:15px!important;margin:0 0 3px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-gd-hall .card .${P}-gd-desc{display:none!important;}
body.${P}-gd-hall .card .body > .meta{margin:0 0 2px!important;font-size:13px!important;}
body.${P}-gd-hall .card .tag{font-size:12px!important;padding:1px 6px!important;margin:0 4px 3px 0!important;}
body.${P}-gd-hall .card .body > .row{margin-top:2px!important;gap:6px!important;}
body.${P}-gd-hall .card .btn{display:inline-flex;align-items:center;min-height:34px;padding:5px 12px!important;font-size:14px;}
body.${P}-gd-hall .card .sel{min-height:34px;font-size:16px;max-width:100%;}
/* Guild page (guild_dash.php): Open Dungeons as rows (56px picture, name, instance, Enter / Info), plus a link to the
   dungeon hall with the previous instances (the game's guild page has none); smaller emblem and banner. */
body.${P}-gd-guild img[alt="Guild Emblem"]{width:64px!important;height:64px!important;}
body.${P}-gd-guild img[alt="Guild Banner"]{max-height:110px!important;}
/* 0.4.14: ~64px rows: picture, name over "Instance # · Opened …", Enter / Info at the right of the name (were on a line of
   their own, ~112px rows). */
body.${P}-gd-guild .${P}-gd-od{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto;grid-auto-rows:auto;column-gap:10px;row-gap:2px;align-items:center;min-width:0!important;max-width:none!important;flex:1 1 100%!important;padding:6px 8px 6px 6px!important;}
body.${P}-gd-guild .${P}-gd-od > img{grid-column:1;grid-row:1/span 2;width:48px!important;height:48px!important;aspect-ratio:auto!important;align-self:center;}
body.${P}-gd-guild .${P}-gd-od > div{grid-column:2;margin:0!important;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;}
body.${P}-gd-guild .${P}-gd-od > div:not(.muted):not(:last-child){font-size:14px;}
body.${P}-gd-guild .${P}-gd-od > div.muted{font-size:12px!important;}
body.${P}-gd-guild .${P}-gd-od > div:last-child{grid-column:3;grid-row:1/span 2;display:flex!important;flex-wrap:nowrap!important;gap:6px!important;overflow:visible;}
body.${P}-gd-guild .${P}-gd-od .btn{display:inline-flex;align-items:center;min-height:34px;padding:5px 12px!important;font-size:14px;line-height:1.2;margin:0!important;}

/* ---------- desktop: as many per row as fit, readable widths ---------- */
body.${P}-cards .wrap{max-width:1280px!important;}
body.${P}-cards .grid{grid-template-columns:${fill(340)}!important;align-items:start;}
body.${P}-contest .tiles{grid-template-columns:${fill(320)}!important;}
body.${P}-contest .tile{display:grid!important;grid-template-columns:120px minmax(0,1fr);align-items:center;}
body.${P}-contest .tile .poster{width:120px!important;height:120px!important;aspect-ratio:auto!important;}
body.${P}-oly :is(.damon-shop-grid,.brontes-picker-list){grid-template-columns:${fill(300)}!important;}
body.${P}-smith .card:has(.forge-count) > .forge{grid-column:1/-1;grid-row:4;margin-top:4px!important;}
body.${P}-smith .forge:has(.forge-count) form{display:flex!important;align-items:center;gap:6px!important;margin:0!important;}
body.${P}-smith .forge-count{display:flex!important;gap:4px!important;margin:0!important;}
body.${P}-smith .forge-count > *{width:auto!important;min-width:32px!important;height:32px!important;min-height:0!important;margin:0!important;padding:2px 8px!important;font-size:13px!important;}
body.${P}-smith .forge-count > input{width:52px!important;}
body.${P}-smith .card:has(.forge-count) .forge-btn{flex:1 1 auto;min-height:32px;padding:4px 8px!important;}
body.${P}-smith .recipe-grid{grid-template-columns:${fill(340)}!important;}
body.${P}-shop .panel > .grid,body.${P}-shop .packs-grid{grid-template-columns:${fill(330)}!important;}
body.${P}-crys .equipment-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;}
body.${P}-crys .crystal-grid{gap:6px!important;grid-template-columns:${fill(300)}!important;}
body.${P}-crys .inactive-grid{gap:6px!important;grid-template-columns:${fill(230)}!important;}
/* Wide enough: the four places stand beside the stats instead of under them. */
@media (min-width:1300px){
body.${P}-crys .slot-row{grid-row:1;align-self:end;justify-self:end;}
}
body.${P}-hub :is(.banner-img,.section-banner-img,.section-banner){height:96px!important;}
body.${P}-prof .panel.section > .grid{grid-template-columns:${fill(320)}!important;}
body.${P}-gdir .gd-grid{grid-template-columns:${fill(380)}!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .grid,body.${P}-relic .relic-row,body.${P}-deal .deal-grid{display:grid!important;grid-template-columns:${fill(320)}!important;align-items:start!important;}
body.${P}-relic .relic-row[hidden]{display:none!important;}
body.${P}-deal .deal-card.is-choice{grid-column:1/-1;}
body.${P}-map .pin .icon{width:60px!important;height:60px!important;}
body.${P}-evt:has(#content > #court) :is(#foes,.pass-offers){grid-template-columns:${fill(350)}!important;}
body.${P}-evt:has(#content > #court) #days{grid-template-columns:repeat(7,minmax(0,1fr))!important;}
body.${P}-gd-hall .grid{display:grid!important;grid-template-columns:${fill(340)};}
/* Guild page: the game squeezes the trophies to a sliver between three panels here; two panels per line, trophies on their own. */
body.${P}-gd-guild .wrap > .row:has(> .guild-trophy-panel){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;}
body.${P}-gd-guild .wrap > .row:has(> .guild-trophy-panel) > *{max-width:none!important;margin:0!important;}

body.${P}-hub .page-inner{max-width:1180px!important;margin:0 auto!important;}
body:is(.${P}-bmer,.${P}-forge) img.banner{display:block!important;width:100%!important;height:110px!important;min-height:0!important;object-fit:cover!important;}
body.${P}-petp > div:is(:has(> a[href*="team="]),:has(> a[href*="qset="])){max-width:1280px!important;margin:6px auto 0!important;flex-wrap:wrap!important;justify-content:center!important;}

body.${P}-relic .relic-hero h1,body.${P}-gdir .gd-hero h1{font-size:26px!important;line-height:1.2!important;margin:4px 0!important;}
body.${P}-deal .shell{max-width:1180px!important;margin:0 auto!important;}
body.${P}-adv .quest-row{grid-template-columns:minmax(0,1fr)!important;}
body.${P}-bp .level-card{width:116px!important;min-width:116px!important;}
/* Crystals: picture, level or count, buttons on the right. */
body.${P}-crys .crystal-card{display:grid!important;grid-template-columns:52px minmax(0,1fr);align-items:center;gap:4px 10px!important;padding:6px 8px!important;min-height:0!important;min-width:0!important;}
body.${P}-crys :is(.crystal-image,.crystal-image img){width:52px!important;height:52px!important;min-height:0!important;margin:0!important;padding:0!important;}
body.${P}-crys .crystal-card .crystal-image{grid-row:1/span 2;}
body.${P}-crys .crystal-card .level-line{justify-content:flex-start!important;margin:0!important;}
body.${P}-crys .crystal-card .qty-chip{margin:0!important;justify-self:start;}
body.${P}-crys .crystal-card :is(form,.card-actions){margin:0!important;}
body.${P}-crys .crystal-card .card-actions{display:flex!important;flex-wrap:nowrap!important;gap:5px!important;}
body.${P}-crys .crystal-card .card-actions > *{flex:0 1 auto;width:auto!important;min-width:0;}
body.${P}-crys .crystal-card .btn{min-height:28px!important;padding:3px 10px!important;font-size:12px!important;white-space:nowrap;}
body.${P}-crys .inactive-grid .crystal-card{grid-template-columns:52px minmax(0,1fr) auto;}
body.${P}-crys .inactive-grid .crystal-image{grid-row:1;}

/* ---------- battle page: smaller monster and loot pictures ---------- */
body.${P}-battle #monsterImage{width:auto!important;max-width:100%!important;height:auto!important;max-height:220px!important;object-fit:contain!important;}
body.${P}-battle .loot-row{display:grid!important;grid-template-columns:${fill(300)};gap:6px!important;}
body.${P}-battle .loot-card{width:auto!important;padding:6px 8px!important;align-items:center;}
body.${P}-battle .loot-img-wrap{flex:0 0 44px!important;width:44px!important;height:44px!important;}
body.${P}-battle .loot-desc{display:none!important;}
body.${P}-battle .loot-stats{margin-top:2px!important;}
body.${P}-battle .skill-icon-wrap{width:36px!important;height:36px!important;}

/* ---------- guild dungeon floor: small portraits, two rows side by side ---------- */
/* Rows are the shared ground of three scripts (dungeon/floor-contract.md): style only. Rows the Guild Dungeon Suite has
   enhanced keep its own one-per-line grid, which needs the width. */
body.${P}-gd-floor img.loc-banner{height:140px!important;aspect-ratio:auto!important;object-fit:cover!important;object-position:center 40%;}
body.${P}-gd-floor .panel:has(> .mon):not(:has(.v-gddlt-enhanced)){display:grid;grid-template-columns:${fill(320)};gap:6px 8px;align-items:start;}
body.${P}-gd-floor .panel:has(> .mon) > :not(.mon){grid-column:1/-1;}
body.${P}-gd-floor .panel > .mon:not(.v-gddlt-enhanced){margin:0!important;padding:8px!important;align-items:flex-start;}
body.${P}-gd-floor .mon:not(.v-gddlt-enhanced) > img{width:48px!important;height:48px!important;}
body.${P}-gd-floor .panel > .mon:not(.v-gddlt-enhanced) .statrow{gap:4px!important;margin-top:4px!important;}
body.${P}-gd-floor .panel > .mon:not(.v-gddlt-enhanced) .statpill{padding:2px 6px!important;gap:4px!important;font-size:11px!important;}
body.${P}-gd-floor .panel > .mon:not(.v-gddlt-enhanced) .muted:has(> a.btn){margin:6px 0 0!important;}
`;

    // Collections / Achievements cards are only marked (never moved or reordered); a click opens one.
    function markCards() {
        for (const card of $$('.card[data-col-id], .card[data-ach-id]')) {
            card.classList.add(`${P}-card`);
            card.classList.toggle(`${P}-done`, /^claimed$/i.test(clean($('.btn', card)?.textContent)));
            // "Min Damage: 50k" / "Min Dmg : 3M" from the description, shown beside the count.
            const min = clean($(':scope > .desc', card)?.textContent).match(/\bmin\.?\s*(?:damage|dmg)\s*:\s*(\d[\d.,]*\s*[kmbt]?)\b/i);
            const count = $(':scope > .row', card);
            if (min && count) count.dataset.vdcMin = min[1].replace(/\s+/g, '').toUpperCase();
        }
    }

    // Inventory and Pets: the name (from the item's own info button) and type / rarity become attributes the CSS shows;
    // pet cards also get their button row and "Copies" line marked, because those have no class of their own.
    function markItems() {
        for (const box of $$('.container .slot-box')) {
            const name = clean($('.info-btn[data-name]', box)?.dataset.name);
            if (name && !$(`:scope > .${P}-iname`, box)) box.appendChild(el('div', `${P}-iname`, name));
            const label = $(':scope > .label', box);
            const pet = $(':scope > .pet-img-wrap', box);
            const type = pet ? [...$$('.pet-image-badges > *', pet), $(':scope > .pet-race b', box)].map(n => clean(n?.textContent)).filter(Boolean).join(' · ')
                : clean($(':scope > .equipment-type-badge', box)?.textContent);
            if (label && type) label.dataset.vdcType = type;
            // Inventory: the type stands next to the count ("x3 Boots"), above ATK and DEF.
            const count = PAGE === 'inventory' && type && label && $$(':scope > div', label).find(d => /^x\s*[\d,.]+$/i.test(clean(d.textContent)));
            if (count) count.dataset.vdcType = type;
            if (!pet) {
                // Ascension items repeat their name where the others have a button.
                if (PAGE === 'pets' && label && name && clean(label.textContent) === name) label.classList.add(`${P}-same`);
                continue;
            }
            box.classList.add(`${P}-pet`);
            for (const d of $$('div', box)) {
                if ($(':scope > .btn', d) && !d.matches('.levelup-row')) d.classList.add(`${P}-pet-acts`);
                else if (!d.children[1] && /^copies\s*:/i.test(clean(d.textContent))) d.classList.add(`${P}-pet-copies`);
            }
        }
    }

    // Egg rarity: the pets page doesn't say it, the player page does. Known eggs are listed here; others are remembered (this
    // browser only) when a player page that shows them is opened. Nothing is fetched.
    const EGG_KEY = `${P}-eggs`;
    const EGG_LOOK = { mythical: 'Mythical', legendary: '🔥 Legendary', epic: '💜 Epic', rare: 'Rare', uncommon: 'Uncommon', common: 'Common' };
    const EGGS = new Map([
        ...['The Nightfang Egg', 'Egg of Varkhoryn, the Blood-Eclipse Dragon', 'Egg of Thaloryn, the Equilibrium Leviathan',
            'Egg of Mordrick, the Gilded Blight', 'Norrik Egg'].map(n => [n.toLowerCase(), 'legendary']),
        ...['Cinderback Egg', 'Egg of Korruth, the Amberback', 'Egg of Nymrith, the Duskleaf Dragon', 'Hellfrost Reindeer Egg', 'Plague Egg',
            'Egg of Hanurak', 'Egg of the Vinecrown Mandrill', 'Wispurr Egg'].map(n => [n.toLowerCase(), 'epic'])]);
    function savedEggs() {
        try { return new Map(Object.entries(JSON.parse(localStorage.getItem(EGG_KEY)) || {})); } catch (_) { return new Map(); }
    }
    function learnEggs() {
        const saved = savedEggs();
        let changed = false;
        for (const card of $$('.grid > .card')) {
            const name = clean($('.name', card)?.textContent).toLowerCase();
            const rarity = clean($('.rarity-pill', card)?.textContent).toLowerCase().match(/\b(mythical|legendary|epic|rare|uncommon|common)\b/)?.[1];
            if (!/\begg\b/.test(name) || !rarity || (saved.get(name) || EGGS.get(name)) === rarity) continue;
            saved.set(name, rarity);
            changed = true;
        }
        if (changed) try { localStorage.setItem(EGG_KEY, JSON.stringify(Object.fromEntries(saved))); } catch (_) { /* ignore */ }
    }
    function markEggs() {
        const saved = savedEggs();
        for (const box of $$('.container .slot-box:not(.pet-card)')) {
            const name = clean($('.info-btn[data-name]', box)?.dataset.name).toLowerCase();
            const rarity = /\begg\b/.test(name) && (saved.get(name) || EGGS.get(name));
            if (!Object.hasOwn(EGG_LOOK, rarity || '')) continue;
            box.dataset.vdcEgg = rarity;
            if (!$(`:scope > .${P}-egg`, box)) box.appendChild(el('div', `${P}-egg`, EGG_LOOK[rarity]));
        }
    }

    function markGuildDungeons() {
        for (const meta of $$('.grid > .card .body > .meta')) {
            if (!meta.querySelector('.tag, a, button, select, input')) meta.classList.add(`${P}-gd-desc`);
        }
    }

    function markOpenDungeons() {
        const panel = $$('h2.title').find(h => /^open dungeons$/i.test(clean(h.textContent)))?.closest('.panel');
        if (!panel) return;
        panel.classList.add(`${P}-gd-open`);
        for (const card of $$(':scope > .row > div', panel)) {
            if (card.querySelector('a[href*="guild_dungeon_enter.php"], a[href*="guild_dungeon_instance.php"]')) card.classList.add(`${P}-gd-od`);
        }
    }

    // ------------------------------------------------- expeditions (0.2.0)
    // Dragon Realm Hunters' Lodge: an iframe (iframe.hunt-frame in dialog#destination) on the event map page. This script has
    // @noframes, so the map page reaches into the frame's document (same origin) and adds a style sheet, a class and marks the
    // CSS reads. The run pages (event_hunt.php) get the same sheet for their dialogs (loot, votes, powers, enemy details); the
    // map and the battle board stay the game's. The game redraws the Lodge all the time, so nothing in it is moved or created;
    // the marks are set again after each redraw. Nothing is clicked, sent or stored.
    const XP_HOST = PAGE === 'event_page';
    const XP_RUN = PAGE === 'event_hunt';
    const xp = { on: false, docs: new Map(), hostObs: null, hostStyle: null, poll: null,
        openRecipes: new Set(), openItems: new Set(), openDonations: new Set(), openAwards: new Set(), showAll: false };
    const XP_RARITY = { basic: 0, common: 0, rare: 1, epic: 2, legendary: 3, mythical: 4 };

    function xpCss() {
        const X = `html.${P}-xp`;
        const D = `${X} #huntDialog`;
        return `
/* ---------- Lodge frame: page ---------- */
${X} body.hunt-embedded .lodge-app{padding:0 8px!important;}
${X} .lodge-content{display:flex!important;flex-direction:column!important;padding-bottom:12px!important;}
${X} .lodge-content > *{min-width:0;}
${X} .lodge-content > .lodge-back,${X} .lodge-content > .notice,${X} .lodge-content > .lodge-summary,
${X} .lodge-content > .lodge-invitation,${X} .lodge-content > .lodge-personal{order:-3;}
/* In a group (assembling, confirming, or underway): the party comes first, above the three Prepare tiles. */
${X} .lodge-content > .lodge-party{order:-2;}
${X} .lodge-back{align-self:flex-start;min-height:32px!important;padding:4px 12px!important;margin:6px 0 2px!important;font-size:13px!important;}
${X} .eyebrow{font-size:10px!important;letter-spacing:.08em!important;}
${X} .section-heading{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 8px!important;margin:6px 0 8px!important;padding:0!important;}
${X} .section-heading > div:first-child{flex:1 1 auto;min-width:0;}
${X} .section-heading h2{font-size:19px!important;line-height:1.2!important;margin:0!important;}
${X} .section-heading p{font-size:13px!important;line-height:1.35!important;margin:2px 0 0!important;}
${X} .section-heading .actions:empty{display:none!important;}
${X} .section-heading .actions button{min-height:32px!important;padding:4px 10px!important;font-size:13px!important;}
${X} .lodge-content > .dialog-copy,${X} .lodge-content > p{font-size:13px!important;line-height:1.35!important;margin:4px 0 6px!important;}
${X} .notice{font-size:13px!important;padding:6px 8px!important;margin:6px 0!important;}
${X} .empty-state{padding:10px!important;}
${X} .empty-state h3{font-size:15px!important;margin:0 0 4px!important;}
/* Class and entries: one short row. */
${X} .lodge-summary{gap:8px!important;padding:8px 0 6px!important;}
${X} .lodge-role{gap:8px!important;min-width:0;}
${X} .lodge-role img{width:30px!important;height:34px!important;}
${X} .lodge-role strong{font-size:16px!important;line-height:1.2!important;}
${X} .lodge-role .eyebrow{font-size:9px!important;}
${X} .lodge-entries{text-align:right;}
${X} .lodge-entries strong{font-size:17px!important;line-height:1.1!important;}
${X} .lodge-entries small{font-size:11px!important;}
${X} .lodge-personal{gap:4px 14px!important;padding:2px 0 6px!important;}
${X} .lodge-personal .text-action{font-size:13px!important;min-height:30px;padding:0!important;}
/* The three Prepare tiles (equipment, forge, techniques): one row of small icon buttons. */
${X} .expedition-preparation{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:6px 0 10px!important;}
${X} .expedition-prep-tile{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;min-height:0!important;height:auto!important;padding:6px 4px 8px!important;text-align:center!important;transform:none!important;}
${X} .expedition-prep-tile > img{width:44px!important;height:44px!important;padding:0!important;margin:0 0 4px!important;grid-row:auto!important;}
${X} .expedition-prep-tile > span{padding:0!important;background:none!important;}
${X} .expedition-prep-tile small,${X} .expedition-prep-tile em,${X} .expedition-prep-tile > b{display:none!important;}
${X} .expedition-prep-tile strong{font-size:13px!important;line-height:1.25!important;margin:0!important;}
/* Start, invitation, party boxes. */
${X} .lodge-start,${X} .lodge-party,${X} .lodge-invitation{padding:10px!important;border-radius:10px!important;margin:0 0 10px!important;}
${X} .lodge-start h2,${X} .lodge-party h2,${X} .lodge-invitation h2{font-size:18px!important;line-height:1.2!important;margin:2px 0 6px!important;}
${X} .lodge-start .dialog-copy,${X} .lodge-party .dialog-copy,${X} .lodge-invitation .dialog-copy{font-size:13px!important;line-height:1.4!important;margin:0 0 8px!important;}
${X} .lodge-party-heading{display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:8px!important;}
${X} .lodge-party-heading > div{min-width:0;}
${X} .party-count{display:inline-block!important;flex:none;margin:0 0 6px!important;padding:3px 8px!important;font-size:12px!important;white-space:nowrap;}
${X} .lodge-departure{gap:8px!important;padding:6px 8px!important;margin:0 0 8px!important;font-size:13px!important;}
${X} .lodge-departure strong{font-size:18px!important;}
${X} .lodge-subtitle{font-size:14px!important;margin:6px 0!important;}
${X} .lodge-empty{font-size:13px!important;margin:4px 0!important;}
${X} .lodge-group-list{gap:4px!important;}
${X} .lodge-group{padding:6px 8px!important;gap:8px!important;}
${X} .lodge-group button{min-height:32px!important;padding:4px 10px!important;font-size:13px!important;}
${X} .lodge-history{margin:4px 0!important;}
${X} .lodge-history summary{min-height:32px;display:flex;align-items:center;font-size:14px!important;}
${X} .lodge-history-row{padding:6px 8px!important;}
/* Party members: one compact row each (picture, name, class, state, Remove). */
${X} .lodge-roster,${X} .lodge-roster.party-portraits{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:3px!important;margin:6px 0 8px!important;}
${X} .lodge-roster .lodge-member,${X} .lodge-roster .party-portrait:not(.empty-slot){display:grid!important;grid-template-columns:28px minmax(0,1fr) auto auto;align-items:center!important;column-gap:8px!important;min-height:0!important;height:auto!important;padding:3px 8px!important;text-align:left!important;aspect-ratio:auto!important;}
${X} .lodge-roster .party-portrait > img{width:28px!important;height:28px!important;max-width:none!important;margin:0!important;border-radius:5px!important;object-fit:cover!important;object-position:top!important;}
${X} .lodge-roster .party-portrait > div{display:flex!important;align-items:baseline;gap:6px;min-width:0;margin:0!important;}
${X} .lodge-roster .party-portrait > div strong{font-size:14px!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
${X} .lodge-roster .party-portrait > div small{font-size:12px!important;margin:0!important;white-space:nowrap;flex:none;}
${X} .lodge-roster .member-state{font-size:12px!important;white-space:nowrap;margin:0!important;padding:0!important;}
${X} .lodge-roster .party-portrait > .text-action{min-height:28px!important;padding:2px 6px!important;margin:0!important;font-size:12px!important;}
/* Empty places: one line ("＋ 7 open places") instead of one big card each. */
${X} .lodge-roster .empty-slot{display:none!important;}
${X} .lodge-roster[data-vdc-open]:not([data-vdc-open=""])::after{content:attr(data-vdc-open);display:block;padding:4px 8px;font-size:13px;opacity:.75;border:1px dashed rgba(255,255,255,.18);border-radius:6px;}
/* Party buttons: small, one swipeable row. */
${X} .lodge-party .actions,${X} .lodge-start .actions,${X} .lodge-invitation .actions{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;margin:0 0 6px!important;padding-bottom:2px;}
${X} .lodge-party .actions button,${X} .lodge-start .actions button,${X} .lodge-invitation .actions button,
${X} .lodge-party > button.primary{flex:none!important;width:auto!important;min-height:34px!important;padding:4px 12px!important;font-size:13px!important;white-space:nowrap!important;margin:0!important;}
${X} .lodge-party > button.primary{margin:0 0 8px!important;}
${X} .party-recent-invites{margin:4px 0 6px!important;}
${X} .party-invite-shortcuts{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;}
${X} .party-invite-shortcut{flex:none!important;padding:4px 8px!important;gap:6px!important;min-height:0!important;}
${X} .party-invite-shortcut img{width:24px!important;height:24px!important;}
${X} .party-invite-shortcut strong{font-size:13px!important;}
${X} .party-invite-shortcut small{font-size:11px!important;}
/* Notes: two lines, tap to read the rest. */
${X} .lodge-footnote,${X} .party-resolve,${X} .party-dragon-support > .dialog-copy,${X} .lodge-start > .lodge-footnote{font-size:12px!important;line-height:1.35!important;margin:4px 0!important;padding:0!important;}
/* Guild Dragon support: one line per guild. */
${X} .party-dragon-support,${X} .lodge-party .guild-service-card{padding:8px!important;margin:6px 0!important;}
${X} .party-dragon-support h3,${X} .lodge-party .guild-service-card h3{font-size:14px!important;margin:0 0 4px!important;}
${X} .party-dragon-guild{display:grid!important;grid-template-columns:32px minmax(0,1fr);align-items:center;column-gap:8px;padding:4px 0!important;margin:0!important;}
${X} .party-dragon-guild img{width:32px!important;height:32px!important;margin:0!important;}
${X} .party-dragon-guild > div{display:flex!important;flex-wrap:wrap!important;align-items:baseline;gap:0 6px;min-width:0;}
${X} .party-dragon-guild strong{font-size:14px!important;}
${X} .party-dragon-guild small{font-size:12px!important;}
${X} .party-dragon-guild span{flex:1 1 100%;font-size:12px!important;line-height:1.35!important;opacity:.85;}
/* ---------- Cards (kit, recipes, loot & donations, skills, store): picture left, name right ---------- */
${X} .cards,${X} .kit-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${X} .hunt-card{display:grid!important;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:10px;row-gap:0;padding:8px 10px!important;margin:0!important;min-height:0!important;}
${X} .hunt-card > *{grid-column:1/-1;min-width:0;}
${X} .hunt-card > .hunt-item-image{grid-column:1;grid-row:1/span 2;width:44px!important;height:44px!important;margin:0!important;align-self:center;}
${X} .hunt-card > .eyebrow{grid-column:2;grid-row:1;margin:0!important;}
${X} .hunt-card > h3{grid-column:2;grid-row:2;font-size:15px!important;line-height:1.25!important;margin:0!important;}
${X} .hunt-card:not(:has(> .hunt-item-image)) > .eyebrow,${X} .hunt-card:not(:has(> .hunt-item-image)) > h3{grid-column:1/3;}
${X} .hunt-card > .eyebrow:empty{display:none!important;}
${X} .hunt-card > .hunt-equipped-badge{grid-column:3;grid-row:1;position:static!important;justify-self:end;margin:0!important;padding:2px 6px!important;font-size:11px!important;transform:none!important;}
${X} .hunt-card > .quantity{grid-column:3;grid-row:1/span 2;margin:0!important;font-size:20px!important;line-height:1!important;justify-self:end;}
${X} .hunt-card > p,${X} .hunt-card > .dialog-copy,${X} .hunt-card > .cost-list{font-size:13px!important;line-height:1.35!important;margin:4px 0 0!important;}
${X} .hunt-card > .hunt-kit-note{font-size:12px!important;margin:4px 0 0!important;}
${X} .hunt-card > h4{font-size:12px!important;margin:6px 0 2px!important;letter-spacing:.04em;}
${X} .hunt-card > .actions{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;margin:6px 0 0!important;}
${X} .hunt-card > .actions button{min-height:34px!important;padding:4px 12px!important;font-size:14px!important;margin:0!important;}
${X} .hunt-card > .actions input[type=number]{width:72px!important;min-height:34px!important;font-size:15px!important;margin:0!important;box-sizing:border-box;}
/* HP / ATK / Magic / DEF: one line instead of a 2×2 block. */
${X} .hunt-stat-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;margin:6px 0 0!important;}
${X} .hunt-stat-grid > div{padding:3px 5px!important;min-width:0;display:flex!important;flex-direction:column!important;gap:0!important;}
${X} .hunt-stat-grid small{font-size:10px!important;line-height:1.2!important;margin:0!important;}
${X} .hunt-stat-grid strong{font-size:14px!important;line-height:1.2!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
/* Recipe components: tight rows. */
${X} .recipe-components{gap:2px!important;margin:0!important;}
${X} .recipe-component{min-height:0!important;padding:2px 6px!important;gap:6px!important;font-size:13px!important;}
${X} .recipe-component .hunt-item-image{width:22px!important;height:22px!important;}
${X} label.hunt-recipe-source{display:flex!important;flex-direction:column;gap:2px;font-size:12px!important;margin:6px 0 0!important;}
${X} label.hunt-recipe-source select{min-height:34px!important;font-size:14px!important;}
${X} .filter-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 10px!important;margin:4px 0 8px!important;}
${X} .filter-row select{min-height:34px!important;font-size:14px!important;}
/* Crafting (0.4.4): every recipe starts as a short card: picture, rarity, name, and one small chip per ingredient
   (its icon and "have/need"; the game's ready / missing look stays on the chip). Tap the card for the full recipe:
   stats, ingredient names, the piece to consume and the Craft button. "✓ Ready" when the game's Craft button is on. */
${X} .hunt-card.hunt-recipe{cursor:pointer;}
${X} .hunt-card.hunt-recipe::after{content:"\\25B8\\FE0E";grid-column:3;grid-row:1/span 2;align-self:center;justify-self:end;font-size:14px;opacity:.6;white-space:nowrap;}
${X} .hunt-card.hunt-recipe.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .hunt-card.hunt-recipe.${P}-xp-ready:not(.${P}-xp-open)::after{content:"\\2713  Ready \\25B8\\FE0E";font-size:13px;font-weight:700;opacity:1;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) > :not(.hunt-item-image):not(.eyebrow):not(h3):not(.recipe-components){display:none!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) > .recipe-components{display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:6px 0 0!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component{display:inline-flex!important;align-items:center!important;gap:3px!important;min-height:0!important;padding:2px 6px 2px 2px!important;margin:0!important;border-radius:5px!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component .hunt-item-image{width:24px!important;height:24px!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component > span[data-vdc-qty]{font-size:0!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component > span[data-vdc-qty]::after{content:attr(data-vdc-qty);font-size:13px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums;}
/* Upgrades you've moved past (their input piece was used up crafting the next tier) are hidden; the note next to
   the rarity filter counts them and a tap on it shows them again. The empty "Equipment to consume" box is hidden. */
${X} .hunt-card.hunt-recipe.${P}-xp-past{display:none!important;}
${X}.${P}-xp-showall .hunt-card.hunt-recipe.${P}-xp-past{display:grid!important;opacity:.6;}
${X} label.hunt-recipe-source.${P}-xp-nosrc{display:none!important;}
${X} .filter-row[data-vdc-hidden]:not([data-vdc-hidden=""])::after{content:attr(data-vdc-hidden);font-size:13px;opacity:.8;cursor:pointer;text-decoration:underline;text-underline-offset:2px;}
/* Loot & donations (0.4.5): one short row per item: picture, name, count. Tap for rarity, contribution points and the
   donate box and button (tap again to close). Marked .vdc-xp-item: a hunt card with a count (.quantity) that isn't a recipe. */
${X} .hunt-card.${P}-xp-item{grid-template-columns:36px minmax(0,1fr) auto 14px;padding:6px 10px!important;cursor:pointer;}
${X} .hunt-card.${P}-xp-item > .hunt-item-image{width:36px!important;height:36px!important;}
${X} .hunt-card.${P}-xp-item > h3{font-size:14px!important;}
${X} .hunt-card.${P}-xp-item:not(.${P}-xp-open) > h3{grid-row:1/span 2!important;align-self:center;}
${X} .hunt-card.${P}-xp-item > .quantity{font-size:17px!important;font-variant-numeric:tabular-nums;}
${X} .hunt-card.${P}-xp-item::after{content:"\\25B8\\FE0E";grid-column:4;grid-row:1/span 2;align-self:center;justify-self:end;font-size:13px;opacity:.55;}
${X} .hunt-card.${P}-xp-item.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .hunt-card.${P}-xp-item:not(.${P}-xp-open) > :not(.hunt-item-image):not(h3):not(.quantity){display:none!important;}
${X} .cards:has(> .hunt-card.${P}-xp-item){gap:4px!important;}
/* Your expedition stats (kit tab and the Stats & gear dialog). */
${X} .hunt-loadout-summary{padding:8px 10px!important;margin:0 0 8px!important;}
${X} .hunt-loadout-columns{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${X} .hunt-loadout-columns > article{padding:0!important;}
${X} .hunt-loadout-columns h3{font-size:14px!important;margin:2px 0 0!important;}
${X} .hunt-loadout-columns .dialog-copy{font-size:12px!important;margin:4px 0 0!important;}
${X} .hunt-kit-note{font-size:12px!important;}
${X} .resource-strip{gap:4px!important;}
${X} .resource-token{padding:4px 6px!important;font-size:13px!important;}
/* ---------- Commission Forge, guild services ---------- */
${X} .gv-forge-benches{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:4px 0 8px!important;}
${X} .gv-forge-tab{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-height:0!important;height:auto!important;padding:6px 4px!important;font-size:12px!important;line-height:1.2!important;text-align:center!important;}
${X} .gv-forge-tab .hunt-item-image,${X} .gv-forge-tab img{width:30px!important;height:30px!important;margin:0!important;}
${X} .gv-hero{min-height:0!important;padding:8px!important;gap:8px!important;}
${X} .gv-hero .gv-art{max-height:72px!important;width:auto!important;}
${X} .gv-hero h2{font-size:18px!important;margin:2px 0!important;}
${X} .gv-hero p{font-size:13px!important;margin:0!important;}
${X} .gv-strip{padding:4px 8px!important;margin:6px 0!important;font-size:13px!important;}
${X} .gv-commission-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;}
${X} .gv-commission-stat{padding:6px!important;min-width:0;}
${X} .gv-commission-stat img{width:22px!important;height:22px!important;}
${X} .gv-commission-stat small{font-size:11px!important;line-height:1.2!important;}
${X} .gv-commission-stat strong{font-size:16px!important;}
${X} .gv-commission-stat span{font-size:11px!important;}
${X} .gv-note{font-size:12px!important;line-height:1.35!important;margin:4px 0!important;}
${X} .gv-section{font-size:15px!important;margin:10px 0 6px!important;}
${X} .gv-grid{gap:6px!important;}
${X} .gv-card{padding:8px 10px!important;gap:4px!important;min-height:0!important;}
${X} .gv-card h3{font-size:14px!important;margin:0 0 2px!important;}
${X} .gv-card p{font-size:13px!important;margin:0 0 4px!important;}
${X} .gv-item{width:26px!important;height:26px!important;}
${X} .gv-cost{gap:4px!important;margin:2px 0!important;}
${X} .gv-reward{font-size:13px!important;}
${X} .gv-button{min-height:34px!important;padding:4px 12px!important;font-size:14px!important;}
${X} .guild-service,${X} .guild-service-section{padding:8px!important;margin:8px 0!important;}
${X} .guild-service h3,${X} .guild-service-section h3{font-size:15px!important;margin:0 0 6px!important;}
/* Long text-only lists (Elite hunting records: "Name / N defeated"): two columns of short lines. */
${X} .guild-service-section:has(> p + p + p + p){display:grid!important;grid-template-columns:${fill(280)};column-gap:10px;}
${X} .guild-service-section:has(> p + p + p + p) > :not(p){grid-column:1/-1;}
${X} .guild-service-section:has(> p + p + p + p) > p{font-size:13px!important;line-height:1.3!important;margin:0!important;padding:3px 0!important;border-bottom:1px solid rgba(255,255,255,.07);}
${X} .warehouse-grid{gap:4px!important;}
${X} .warehouse-item{padding:6px!important;min-height:0!important;}
${X} .warehouse-item img,${X} .warehouse-item .hunt-item-image{width:32px!important;height:32px!important;margin:0 auto 2px!important;}
/* Guild Inventory (0.4.11; Guild Grounds → Event Storage, warehouse.js). The Guild Vault header: smaller picture, the three
   numbers (level, storage, your points) side by side, smaller reserve tiles, the storage note clamped, tabs on one row. */
${X} .warehouse-hero{min-height:0!important;height:auto!important;padding:8px 10px!important;gap:8px!important;margin:0 0 6px!important;}
${X} .warehouse-hero > img{max-height:72px!important;object-fit:cover!important;}
${X} .warehouse-hero h2{font-size:18px!important;line-height:1.2!important;margin:2px 0!important;}
${X} .warehouse-hero p{font-size:13px!important;margin:0!important;}
${X} .warehouse-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;margin:6px 0 4px!important;}
${X} .warehouse-summary > div{display:flex!important;flex-direction:column!important;gap:0!important;padding:5px 6px!important;min-width:0;margin:0!important;}
${X} .warehouse-summary small{font-size:11px!important;line-height:1.2!important;}
${X} .warehouse-summary strong{font-size:14px!important;line-height:1.25!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .warehouse > progress{height:6px!important;margin:2px 0 6px!important;}
${X} .warehouse-reserves{gap:4px!important;margin:4px 0!important;}
${X} .warehouse-reserve{padding:5px 6px!important;gap:6px!important;min-height:0!important;min-width:0;}
${X} .warehouse-reserve img,${X} .warehouse-reserve .hunt-item-image{width:26px!important;height:26px!important;margin:0!important;}
${X} .warehouse-reserve > div{display:flex!important;flex-direction:column!important;min-width:0;}
${X} .warehouse-reserve small{font-size:11px!important;}
${X} .warehouse-reserve strong{font-size:15px!important;}
${X} .warehouse-help,${X} .warehouse-tabs + div > p:first-child{font-size:12px!important;line-height:1.35!important;margin:4px 0!important;}
${X} .warehouse-upgrade{padding:6px 8px!important;margin:4px 0!important;}
${X} .warehouse-upgrade summary{min-height:32px;display:flex;align-items:center;font-size:14px!important;}
${X} .warehouse-tabs{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;margin:6px 0!important;}
${X} .warehouse-tabs > button{flex:1 1 0!important;min-width:0!important;min-height:34px!important;padding:4px 6px!important;font-size:13px!important;white-space:nowrap!important;margin:0!important;}
${X} .warehouse-filters{gap:6px!important;margin:0 0 6px!important;}
${X} .warehouse-filters input,${X} .warehouse-filters select{min-height:34px!important;font-size:16px!important;box-sizing:border-box;}
/* Donate materials: one short row per item (picture, name, how many you own, ▸). Tap for the points each, the amount box,
   Donate and the points you'd earn; tap again to close. Marked .vdc-xp-item with data-vdc-own (the owned count). */
${X} .warehouse-grid:has(> .warehouse-donation){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${X} .warehouse-donation.${P}-xp-item{display:grid!important;grid-template-columns:36px minmax(0,1fr) auto 14px;align-items:center;column-gap:10px;row-gap:4px;padding:6px 10px!important;margin:0!important;min-height:0!important;height:auto!important;text-align:left!important;cursor:pointer;}
${X} .warehouse-donation.${P}-xp-item > *{grid-column:1/-1;min-width:0;margin:0!important;}
${X} .warehouse-donation.${P}-xp-item > img{grid-column:1;grid-row:1;width:36px!important;height:36px!important;max-width:none!important;object-fit:contain;justify-self:center;}
${X} .warehouse-donation.${P}-xp-item > strong{grid-column:2;grid-row:1;font-size:14px!important;line-height:1.25!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .warehouse-donation.${P}-xp-item::before{content:attr(data-vdc-own);grid-column:3;grid-row:1;justify-self:end;font-size:17px;font-weight:600;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums;}
${X} .warehouse-donation.${P}-xp-item::after{content:"\\25B8\\FE0E";grid-column:4;grid-row:1;justify-self:end;font-size:13px;opacity:.55;}
${X} .warehouse-donation.${P}-xp-item.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .warehouse-donation.${P}-xp-item:not(.${P}-xp-open) > :not(img):not(strong){display:none!important;}
${X} .warehouse-donation.${P}-xp-open > small{grid-column:2/-1;grid-row:2;font-size:13px!important;opacity:.85;}
${X} .warehouse-donation.${P}-xp-open > input{grid-column:1/3;grid-row:3;justify-self:start;width:96px!important;min-height:36px!important;font-size:16px!important;box-sizing:border-box;}
${X} .warehouse-donation.${P}-xp-open > button{grid-column:3/-1;grid-row:3;justify-self:end;width:auto!important;min-height:36px!important;padding:4px 16px!important;font-size:14px!important;}
${X} .warehouse-donation.${P}-xp-open > span{grid-column:1/-1;grid-row:4;font-size:12px!important;}
/* Loot results (0.4.12; loot-results.js: "Loot rolls & awards" during a run, the "Expedition complete" summary). The game
   shows each award as a card with a 128px picture. Here: one short row (36px picture, "N x Name", who got it on the line
   under it, ▸). Tap for the rarity, the NPC-share note and the roll breakdown (tap again to close). */
${X} .loot-award-results .loot-results-note{font-size:13px!important;line-height:1.35!important;margin:0 0 6px!important;}
${X} .loot-awards-grid{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${X} .loot-award-card{display:grid!important;grid-template-columns:36px minmax(0,1fr) 14px;column-gap:10px;row-gap:2px;align-items:center;padding:6px 10px!important;margin:0!important;min-height:0!important;cursor:pointer;}
${X} .loot-award-card > *{grid-column:1/-1;min-width:0;}
${X} .loot-award-card > .loot-award-heading{display:contents!important;}
${X} .loot-award-card .loot-award-image{grid-column:1;grid-row:1/span 2;width:36px!important;height:36px!important;margin:0!important;align-self:center;}
${X} .loot-award-card .loot-award-heading > h3{grid-column:2;grid-row:1;margin:0!important;font-size:14px!important;line-height:1.25!important;text-align:left!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card .loot-award-heading > .eyebrow{grid-column:2;grid-row:3;margin:0!important;text-align:left!important;}
${X} .loot-award-card::after{content:"\\25B8\\FE0E";grid-column:3;grid-row:1/span 2;align-self:center;justify-self:end;font-size:13px;opacity:.55;}
${X} .loot-award-card.${P}-xp-open::after{content:"\\25BE\\FE0E";}
/* Who got it: one small line under the name (avatar 18px, "Won by" / "Shared supplies" and the names inline). */
${X} .loot-award-card > .loot-award-winner{grid-column:2;grid-row:2;display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;font-size:12px!important;line-height:1.3!important;min-width:0;overflow:hidden;white-space:nowrap;}
${X} .loot-award-card > .loot-award-winner > *,${X} .loot-award-card > .loot-award-winner > div > *{display:inline!important;margin:0!important;font-size:12px!important;line-height:1.3!important;}
${X} .loot-award-card > .loot-award-winner > div{display:flex!important;gap:4px;min-width:0;overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card > .loot-award-winner .loot-winner-avatar{width:18px!important;height:18px!important;flex:none;border-radius:50%;}
${X} .loot-award-card > .loot-award-winner > strong:first-child{opacity:.7;font-weight:600;}
${X} .loot-award-card > .loot-award-winner > p{overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card.${P}-xp-open > .loot-award-winner{white-space:normal;flex-wrap:wrap!important;}
${X} .loot-award-card:not(.${P}-xp-open) > :not(.loot-award-heading):not(.loot-award-winner),
${X} .loot-award-card:not(.${P}-xp-open) .loot-award-heading > .eyebrow{display:none!important;}
${X} .loot-award-card.${P}-xp-open > .loot-delivery-note,${X} .loot-award-card.${P}-xp-open > .loot-roll-note{font-size:12px!important;margin:2px 0!important;}
${X} .loot-award-card.${P}-xp-open > .loot-roll-method{margin:4px 0 2px!important;font-size:13px!important;}
${X} .loot-award-card .loot-roll-round h4{margin:4px 0 2px!important;font-size:12px!important;}
${X} .loot-award-card .loot-roll-row{padding:2px 0!important;font-size:13px!important;}
${X} .loot-award-card .loot-die{min-width:24px!important;height:24px!important;}
${X} .loot-award-card .loot-coin-symbol{width:32px!important;height:32px!important;}
${X} .loot-more-awards{margin:8px auto 0!important;min-height:34px;padding:4px 14px!important;font-size:14px!important;}
/* 0.4.22: the other guild services (caravans, roost, feast). Their pictures were as wide as the phone. The banner picture
   fills its short header again instead of sitting under the text as a square. */
${X} .gv-hero .gv-art{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;}
${X} .gv-hero > div{padding:0 4px!important;}
${X} .gv-hero small{font-size:10px!important;}
${X} .gv-service{display:block;}
${X} .gv-convoy-heading{margin:0 0 6px!important;padding:0!important;}
${X} .gv-convoy-heading h2,${X} .gv-section{font-size:17px!important;line-height:1.25!important;margin:6px 0 4px!important;}
${X} .gv-convoy-heading p{font-size:13px!important;line-height:1.35!important;margin:2px 0!important;}
${X} .gv-dragon-choice{padding:6px 10px!important;margin:6px 0!important;font-size:13px!important;}
${X} :is(.gv-mount,.gv-dragon){display:grid!important;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:2px 10px!important;padding:8px 10px!important;}
${X} :is(.gv-mount,.gv-dragon) > *{grid-column:1/-1;margin:0!important;}
${X} :is(.gv-mount-art,.gv-dragon-art){grid-column:1!important;grid-row:1/span 3;width:64px!important;height:64px!important;max-height:none!important;border-radius:8px!important;object-fit:cover!important;}
${X} .gv-mount > :is(h3,p,.gv-strip),${X} .gv-dragon > :is(h3,.gv-dragon-rank,progress){grid-column:2;}
${X} :is(.gv-mount,.gv-dragon) > h3{font-size:15px!important;line-height:1.25!important;}
${X} .gv-mount > .gv-strip{padding:0!important;border:0!important;background:none!important;font-size:12px!important;}
${X} .gv-mount > p{font-size:13px!important;line-height:1.35!important;}
${X} .gv-dragon > progress{width:100%!important;height:5px!important;}
${X} :is(.gv-mount,.gv-dragon,.gv-card) > .gv-button{min-height:36px!important;padding:5px 12px!important;}
${X} .gv-roost-nests,${X} .gv-pantry{gap:6px!important;margin:6px 0!important;}
${X} .gv-nest,${X} .gv-pantry > article{padding:6px 4px!important;min-height:0!important;gap:2px!important;text-align:center;}
${X} :is(.gv-nest-art,.gv-empty-nest,.gv-pantry-art){width:44px!important;height:44px!important;margin:0 auto!important;}
${X} .gv-nest strong,${X} .gv-pantry strong{font-size:12px!important;line-height:1.2!important;}
${X} .gv-ingredients{gap:4px!important;margin:4px 0!important;}
${X} .gv-ingredient{display:grid!important;grid-template-columns:36px 86px minmax(0,1fr)!important;align-items:center;gap:8px!important;padding:4px 8px!important;}
${X} .gv-ingredient > div{grid-column:1!important;grid-row:1!important;width:36px!important;height:36px!important;padding:0!important;}
${X} .gv-ingredient > small{grid-column:2!important;grid-row:1!important;margin:0!important;}
${X} .gv-ingredient > select{grid-column:3!important;grid-row:1!important;min-height:36px!important;margin:0!important;}
${X} .gv-ingredient-art{width:36px!important;height:36px!important;}
${X} .gv-equipment .gv-equipment-art{width:52px!important;height:52px!important;}
${X} .gv-equipment .gv-level{font-size:16px!important;line-height:1.2!important;}
${X} .warehouse-item > b{font-size:15px!important;line-height:1.2!important;}
/* ---------- Dialog (loot, votes, powers, enemy details, journal, Stats & gear) ---------- */
${D}{width:calc(100% - 12px)!important;max-width:none!important;max-height:calc(100dvh - 12px)!important;overflow:auto!important;padding:10px!important;box-sizing:border-box!important;overscroll-behavior:contain;}
${D} .dialog-head{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;margin:0 0 6px!important;padding:0!important;}
${D} .dialog-head > div{flex:1 1 auto;min-width:0;}
${D} .dialog-head h2{font-size:18px!important;line-height:1.2!important;margin:0!important;}
${D} #retryDialogAction:not([hidden]){width:auto!important;flex:none;}
${D} #dialogClose{flex:none;width:36px!important;height:36px!important;min-width:0!important;padding:0!important;}
${D} #dialogBody .dialog-copy{font-size:13px!important;line-height:1.35!important;margin:0 0 6px!important;}
${D} #dialogBody > div > .actions{display:flex!important;flex-wrap:wrap!important;gap:6px!important;margin:6px 0!important;}
${D} #dialogBody > div > .actions button{flex:1 1 0;min-height:40px!important;padding:4px 10px!important;font-size:14px!important;margin:0!important;}
/* Loot: small picture, "2 x Name", rarity under it, Claim on the right. The game's "Shared automatically among active
   hunters" note must stay visible word for word: Dagorath Expedition Auto looks for it before it confirms shared loot. */
${D} .loot-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;margin:4px 0!important;}
${D} .loot-card{display:grid!important;grid-template-columns:32px minmax(0,1fr) auto;grid-template-areas:"img name act" "img rar note";align-items:center;column-gap:8px;row-gap:0;padding:5px 8px!important;margin:0!important;min-height:0!important;}
${D} .loot-card > *{grid-area:note;min-width:0;}
${D} .loot-card > .hunt-item-image{grid-area:img;width:32px!important;height:32px!important;margin:0!important;max-width:none!important;}
${D} .loot-card > strong{grid-area:name;font-size:14px!important;line-height:1.25!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${D} .loot-card > .eyebrow{grid-area:rar;margin:0!important;}
${D} .loot-card > small{grid-area:note;justify-self:end;font-size:11px!important;margin:0!important;white-space:nowrap;}
${D} .loot-card > button{grid-area:act;justify-self:end;min-height:34px!important;padding:2px 12px!important;font-size:14px!important;margin:0!important;}
/* Route votes and powers. */
${D} .vote-option{padding:8px 10px!important;margin:0 0 6px!important;min-height:0!important;}
${D} .vote-option small,${D} .vote-option em{font-size:13px!important;line-height:1.35!important;}
${D} .power-choices{gap:6px!important;margin:0 0 6px!important;}
${D} .power-choice{padding:8px 10px!important;min-height:0!important;}
${D} .power-choice strong,${D} .vote-option strong{display:block;font-size:14px!important;}
${D} .power-choice small{font-size:13px!important;}
${D} #dialogBody h3{font-size:14px!important;margin:6px 0 4px!important;}
/* Enemy and hunter details: name, HP and stats first with a small picture, then the attack buttons. */
${D} .unit-inspection{display:flex!important;flex-direction:column!important;gap:6px!important;}
${D} .unit-inspection > *{margin:0!important;}
${D} .unit-inspection > .inspection-identity{order:-3;display:flex!important;flex-direction:row!important;align-items:center!important;gap:10px!important;text-align:left!important;}
${D} .inspection-identity .inspection-picture{width:56px!important;height:56px!important;max-width:none!important;flex:none;object-fit:cover!important;border-radius:8px!important;margin:0!important;}
${D} .inspection-identity .unit-object-art{width:56px!important;height:56px!important;flex:none;}
${D} .inspection-identity h3{font-size:17px!important;margin:0 0 2px!important;}
${D} .inspection-role{font-size:12px!important;}
${D} .unit-inspection > .inspection-stats{order:-2;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:3px!important;}
${D} .inspection-stats > div{padding:3px 6px!important;min-width:0;}
${D} .inspection-stats small{font-size:10px!important;}
${D} .inspection-stats strong{font-size:14px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;}
${D} .enemy-inspection > .inspection-actions{order:-1;}
${D} .inspection-actions h4,${D} .inspection-statuses h4{font-size:13px!important;margin:0 0 4px!important;}
${D} .inspection-skills{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${D} .inspection-skill{padding:6px 10px!important;min-height:0!important;text-align:left!important;}
${D} .inspection-skill strong{font-size:14px!important;}
${D} .inspection-skill small{font-size:12px!important;}
${D} .inspection-skill span{display:block;font-size:12px!important;line-height:1.3!important;}
${D} .inspection-statuses p{font-size:13px!important;margin:2px 0!important;}
${D} .enemy-skill-list summary{min-height:32px;display:flex;align-items:center;font-size:14px!important;}
${D} .enemy-skill-list p{margin:4px 0!important;font-size:13px!important;}
${D} .inspection-lethal{font-size:13px!important;}
/* Journal, class picker, results. */
${D} .combat-log-note{font-size:12px!important;margin:0 0 4px!important;}
${D} .combat-round summary{min-height:30px;font-size:13px!important;}
${D} .combat-round li{font-size:13px!important;line-height:1.35!important;margin:1px 0!important;}
${D} .class-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${D} .class-choice{display:grid!important;grid-template-columns:44px minmax(0,1fr);align-items:center;gap:10px;padding:6px 10px!important;text-align:left!important;min-height:0!important;}
${D} .class-choice img{width:44px!important;height:44px!important;margin:0!important;}
${D} .class-choice small{font-size:12px!important;}
${D} #dialogBody .hunt-item-image{max-width:100%;}
${D} .surrender-summary,${D} .surrender-actions{gap:6px!important;margin:6px 0!important;}
${D} .surrender-note{font-size:12px!important;}

/* ---------- desktop: as many per row as fit, the game's own popup size ---------- */
${X} body.hunt-embedded .lodge-app{padding:0 14px!important;}
${X} :is(.cards,.kit-grid,.gv-grid,.loot-awards-grid),${X} .warehouse-grid:has(> .warehouse-donation){grid-template-columns:${fill(300)}!important;align-items:start;}
${X} .lodge-roster,${X} .lodge-roster.party-portraits,${X} .hunt-loadout-columns{grid-template-columns:${fill(290)}!important;}
${D}{width:min(860px,calc(100% - 40px))!important;max-height:88dvh!important;padding:16px!important;}
${D} :is(.loot-grid,.class-grid,.inspection-skills){grid-template-columns:${fill(250)}!important;}
/* Stored supplies: picture, name and rarity, amount. */
${X} .warehouse-grid:has(> .warehouse-item){display:grid!important;grid-template-columns:${fill(240)}!important;}
${X} .warehouse-item{display:grid!important;grid-template-columns:32px minmax(0,1fr) auto;align-items:center;gap:0 10px!important;padding:5px 10px!important;text-align:left!important;}
${X} .warehouse-item > *{margin:0!important;}
${X} .warehouse-item > div{display:flex;align-items:baseline;gap:8px;min-width:0;}
${X} .warehouse-item > div > *{margin:0!important;}
/* Visiting Masters: a 64px portrait beside the text. */
${X} .gv-master{display:grid!important;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:2px 12px!important;}
${X} .gv-master > *{grid-column:2;margin:0!important;}
${X} .gv-master > .gv-master-portrait{grid-column:1;grid-row:1/span 3;align-self:start;width:64px!important;height:64px!important;border:0!important;border-radius:8px!important;}
${X} .gv-master > .gv-button{grid-column:1/-1;margin-top:4px!important;}
`;
    }

    // The Human Sanctuary popups on the event map (they are part of the map page, not of the frame).
    function xpHostCss() {
        const S = `html.${P}-xph dialog#destination.sanctuary-modal`;
        return `
/* the Human Sanctuary popups on the event map (shop, forge, blood crafting, achievements, collections, contracts,
   leaderboards, rewards, guilds, caravans, Command Hall): short header, small pictures, one compact row per card. */
${S} .sc-hero{height:auto!important;min-height:0!important;}
${S} .sc-hero-copy{position:relative!important;inset:auto!important;padding:10px 60px 8px 12px!important;margin:0!important;max-width:none!important;}
${S} .sc-hero-copy small{display:none!important;}
${S} .sc-hero-copy h3{font-size:19px!important;line-height:1.2!important;margin:0!important;}
${S} .sc-hero-copy p{font-size:12px!important;line-height:1.35!important;margin:2px 0 0!important;}
${S} > .close{width:34px!important;height:34px!important;top:6px!important;right:6px!important;font-size:18px!important;}
${S} .sc-content{padding:6px 10px 12px!important;}
${S} .sc-toolbar{min-height:0!important;height:auto!important;margin:0!important;justify-content:flex-start!important;padding:2px 0 6px!important;font-size:13px!important;gap:6px!important;}
${S} .sc-toolbar svg{width:15px!important;height:15px!important;}
${S} .sc-tabs{gap:4px!important;margin:0 0 8px!important;padding:0 0 8px!important;}
${S} .sc-tabs button{min-height:36px!important;padding:4px 6px!important;gap:5px!important;}
${S} .sc-tabs svg{width:15px!important;height:15px!important;flex:none;}
${S} :is(.sc-risk,.sc-muted){font-size:12px!important;line-height:1.4!important;margin:4px 0 8px!important;padding:0!important;border:0!important;}
${S} .sc-section-title{font-size:17px!important;margin:8px 0 2px!important;}
${S} .sc-grid{gap:6px!important;}
${S} .sc-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;align-content:start!important;gap:1px 10px!important;padding:8px 12px!important;min-height:0!important;}
${S} .sc-card > *{grid-column:1/-1!important;grid-row:auto!important;margin:0!important;min-width:0;}
${S} .sc-card > h3{font-size:15px!important;line-height:1.25!important;}
${S} .sc-card > p{font-size:13px!important;line-height:1.4!important;}
${S} .sc-card > .sc-label{font-size:10px!important;line-height:1.4!important;}
${S} .sc-card > progress{width:100%!important;height:5px!important;margin:3px 0!important;}
${S} .sc-card > svg{display:none!important;}
${S} .sc-card:has(> .sc-item-image){grid-template-columns:44px minmax(0,1fr) auto!important;}
${S} .sc-card > .sc-item-image{grid-column:1!important;grid-row:1/span 2!important;width:44px!important;height:44px!important;}
${S} .sc-card:has(> .sc-item-image) > .sc-label{grid-column:2/-1!important;grid-row:1!important;align-self:end;}
${S} .sc-card:has(> .sc-item-image) > h3{grid-column:2/-1!important;grid-row:2!important;align-self:start;}
${S} .sc-card > .sc-form{margin:4px 0 0!important;}
${S} .sc-card .sc-action,${S} .sc-mount-card .sc-action{min-height:34px!important;padding:4px 14px!important;font-size:13px!important;}
${S} .sc-card > .sc-action{justify-self:start;margin-top:4px!important;}
/* Shop: price under the name, amount and Purchase on the right. */
${S} .sc-card.sc-card-shop > .sc-item-image{grid-row:1/span 3!important;}
${S} .sc-card.sc-card-shop > :is(.sc-label,h3,p){grid-column:2!important;}
${S} .sc-card.sc-card-shop > p{grid-row:3!important;}
${S} .sc-card.sc-card-shop > .sc-form{grid-column:3!important;grid-row:1/span 3!important;display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;margin:0!important;}
${S} .sc-card-shop .sc-form label{display:none!important;}
${S} .sc-card-shop .sc-form input{width:48px!important;min-width:0!important;height:34px!important;min-height:0!important;padding:2px 6px!important;box-sizing:border-box!important;}
${S} .sc-card-shop .sc-form .${P}-max{height:34px;margin:0;padding:0 9px;border:1px solid #4a4d78;border-radius:4px;background:#2d3050;color:#FFD369;font-family:inherit;font-weight:700;font-size:12px;line-height:1;cursor:pointer;}
/* Amount, Max and Purchase under the price instead of squeezing the name. */
${S} .sc-card.sc-card-shop:has(.${P}-max) > .sc-form{grid-column:1/-1!important;grid-row:4!important;justify-content:flex-end!important;margin-top:4px!important;}
${S} .sc-card.sc-card-shop:has(.${P}-max) > :is(.sc-label,h3,p){grid-column:2/-1!important;}
/* Needed items and rewards: two per row. */
${S} .sc-reward-items{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:3px 10px!important;margin:4px 0 0!important;}
${S} .sc-reward-item{gap:6px!important;padding:0!important;min-height:0!important;font-size:12px!important;}
${S} .sc-reward-item .sc-item-image{width:28px!important;height:28px!important;flex:none;}
${S} .sc-reward-item strong{flex:1;min-width:0;font-size:12px!important;line-height:1.2!important;}
${S} .sc-reward-item span{font-size:12px!important;white-space:nowrap;}
/* Leaderboards and rewards. */
${S} .sc-own-standing{padding:6px 10px!important;margin:0 0 8px!important;gap:2px 10px!important;font-size:13px!important;}
${S} .sc-rank-boards{gap:8px!important;}
${S} .sc-rank-board{padding:8px!important;}
${S} .sc-rank-board > h3{font-size:16px!important;line-height:1.25!important;margin:0 0 4px!important;}
${S} .sc-rank-row{padding:4px 8px!important;min-height:0!important;gap:8px!important;}
${S} .sc-rank-row .sc-avatar{width:30px!important;height:30px!important;}
${S} .sc-rank-row > div > *{margin:0!important;line-height:1.3!important;}
${S} .sc-reward-tier{padding:6px 8px!important;margin:0 0 6px!important;}
${S} .sc-reward-tier > .sc-rank-ribbon{font-size:14px!important;padding:1px 8px!important;}
/* Guilds: rank, emblem, name and tag on one line, the numbers under it. */
${S} .sc-guild-podium{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${S} .sc-guild-standard{display:grid!important;grid-template-columns:auto 36px minmax(0,1fr) auto!important;align-items:center;gap:0 10px!important;padding:8px 10px!important;min-height:0!important;clip-path:none!important;text-align:left!important;margin:0!important;}
${S} .sc-guild-standard > *{margin:0!important;}
${S} .sc-guild-standard > .sc-rank-ribbon{grid-column:1;grid-row:1/span 2;font-size:14px!important;padding:2px 6px!important;min-width:26px;text-align:center;}
${S} .sc-guild-standard > :is(.sc-guild-emblem,svg){grid-column:2;grid-row:1/span 2;width:36px!important;height:36px!important;}
${S} .sc-guild-standard > .sc-label{grid-column:3/-1;grid-row:1;font-size:9px!important;}
${S} .sc-guild-standard > h3{grid-column:3;grid-row:2;font-size:15px!important;line-height:1.25!important;}
${S} .sc-guild-standard > .sc-guild-tag{grid-column:4;grid-row:2;font-size:12px!important;}
${S} .sc-guild-stats{grid-column:1/-1;grid-row:3;display:grid!important;grid-template-columns:none!important;grid-auto-flow:column;grid-template-rows:auto auto;grid-auto-columns:minmax(0,1fr);gap:0 8px!important;padding:4px 0 0!important;margin:4px 0 0!important;}
${S} .sc-guild-stats :is(dt,dd){margin:0!important;padding:0!important;text-align:left!important;font-size:12px!important;line-height:1.35!important;}
${S} .sc-guild-stats dt{font-size:10px!important;opacity:.75;}
/* Caravans. */
${S} .sc-form.sc-confirmation{padding:8px 10px!important;margin:0 0 8px!important;gap:6px 10px!important;}
${S} .sc-form.sc-confirmation label{font-size:12px!important;line-height:1.4!important;}
${S} .sc-mount-choices{gap:6px!important;}
${S} .sc-mount-card{padding:8px 10px!important;grid-template-columns:56px minmax(0,1fr)!important;gap:0 10px!important;min-height:0!important;}
${S} .sc-mount-card .sc-mount-image{width:56px!important;height:64px!important;}
${S} .sc-mount-card > *{margin:0!important;}
${S} .sc-mount-card h3{font-size:15px!important;line-height:1.25!important;}
${S} .sc-mount-card :is(p,.sc-price){font-size:13px!important;line-height:1.35!important;}
${S} :is(.sc-grid,.sc-mount-choices,.sc-guild-podium){display:grid!important;grid-template-columns:${fill(290)}!important;align-items:start;}
${S} .sc-mount-card{display:grid!important;text-align:left!important;justify-items:start!important;align-content:start!important;}
${S} .sc-mount-card > *{grid-column:2!important;grid-row:auto!important;}
${S} .sc-mount-card > .sc-mount-image{grid-column:1!important;grid-row:1/span 4!important;align-self:start;}
`;
    }

    // Display marks, re-applied after every render of the Lodge or the dialog.
    function xpMark(rec) {
        rec.timer = null;
        const doc = rec.doc;
        if (!doc.defaultView || !doc.body) return;
        for (const roster of doc.querySelectorAll('.lodge-roster')) {
            const n = roster.querySelectorAll(':scope > .empty-slot').length;
            const text = n ? `＋ ${n} open place${n === 1 ? '' : 's'}` : '';
            if (roster.getAttribute('data-vdc-open') !== text) roster.setAttribute('data-vdc-open', text);
        }
        xpRecipes(doc);
        for (const card of doc.querySelectorAll('.hunt-card')) {
            const item = !card.classList.contains('hunt-recipe') && !!card.querySelector(':scope > .quantity');
            card.classList.toggle(`${P}-xp-item`, item);
            if (item) card.classList.toggle(`${P}-xp-open`, xp.openItems.has(clean(card.querySelector(':scope > h3')?.textContent)));
        }
        // Guild Inventory, Donate materials: "136 owned / 1 points each" → data-vdc-own="136" for the short row.
        for (const card of doc.querySelectorAll('.warehouse-donation')) {
            const own = (clean(card.querySelector(':scope > small')?.textContent).match(/^([\d,]+)\s*owned/i) || [])[1] || '';
            if (card.getAttribute('data-vdc-own') !== own) card.setAttribute('data-vdc-own', own);
            card.classList.add(`${P}-xp-item`);
            card.classList.toggle(`${P}-xp-open`, xp.openDonations.has(clean(card.querySelector(':scope > strong')?.textContent)));
        }
        // Loot results: open cards stay open when the list is drawn again (key: position + name).
        doc.querySelectorAll('.loot-award-card').forEach((card, i) => {
            card.classList.toggle(`${P}-xp-open`, xp.openAwards.has(`${i}:${clean(card.querySelector('h3')?.textContent)}`));
        });
    }

    // Crafting. From the page only: each promotion recipe has a "piece to consume" list of the pieces you
    // own. Per slot, the lowest-rarity recipe whose list has something is your next upgrade; recipes of a lower
    // rarity with an empty list are upgrades you've done (the piece was used up). Higher tiers stay visible. A slot
    // where no list has anything is finished (you own its top piece, since basic gear can't be crafted).
    function xpRecipes(doc) {
        doc.documentElement.classList.toggle(`${P}-xp-showall`, xp.showAll);
        const cards = [...doc.querySelectorAll('.hunt-card.hunt-recipe')];
        const slots = new Map();
        for (const card of cards) {
            const name = clean(card.querySelector(':scope > h3')?.textContent);
            card.classList.toggle(`${P}-xp-open`, xp.openRecipes.has(name));
            const btn = card.querySelector(':scope > .actions button');
            card.classList.toggle(`${P}-xp-ready`, !!btn && !btn.disabled);
            for (const span of card.querySelectorAll('.recipe-component > span')) {
                const m = clean(span.textContent).match(/^([\d,]+)\s*\/\s*([\d,]+)/);
                const q = m ? `${m[1]}/${m[2]}` : '';
                if (q && span.getAttribute('data-vdc-qty') !== q) span.setAttribute('data-vdc-qty', q);
            }
            const label = card.querySelector(':scope > label.hunt-recipe-source');
            const sel = label?.querySelector('select');
            if (label) label.classList.toggle(`${P}-xp-nosrc`, !!sel && !sel.options.length);
            card.classList.remove(`${P}-xp-past`);
            if (!sel) continue;
            const slot = (clean(card.querySelector(':scope > .hunt-kit-note')?.textContent).match(/\+0\s+(.+)$/i) || [])[1]?.toLowerCase() || '?';
            const rank = XP_RARITY[clean(card.querySelector(':scope > .eyebrow')?.textContent).toLowerCase()] ?? 9;
            if (!slots.has(slot)) slots.set(slot, []);
            slots.get(slot).push({ card, rank, have: sel.options.length > 0 });
        }
        let past = 0;
        for (const list of slots.values()) {
            const next = Math.min(...list.filter(r => r.have).map(r => r.rank));      // Infinity: slot finished
            for (const r of list) {
                if (!r.have && r.rank < next) { r.card.classList.add(`${P}-xp-past`); past++; }
            }
        }
        for (const row of doc.querySelectorAll('.filter-row')) {
            const text = !past ? '' : xp.showAll ? `Hide ${past} done upgrade${past === 1 ? '' : 's'}`
                : `${past} done upgrade${past === 1 ? '' : 's'} hidden · Show`;
            if (row.getAttribute('data-vdc-hidden') !== text) row.setAttribute('data-vdc-hidden', text);
        }
    }

    function xpAttach(doc) {
        if (!xp.on || !doc || xp.docs.has(doc) || !doc.body || !doc.getElementById('huntBootstrap')) return;
        if (doc.getElementById(`${P}-xp-style`)) return;        // another copy of this script already did it
        const W = doc.defaultView;
        const style = doc.createElement('style');
        style.id = `${P}-xp-style`;
        style.textContent = xpCss();
        (doc.head || doc.documentElement).appendChild(style);
        doc.documentElement.classList.add(`${P}-xp`);
        const rec = { doc, style, obs: null, timer: null, click: null };
        rec.obs = new W.MutationObserver(() => {
            if (rec.timer === null) rec.timer = setTimeout(() => xpMark(rec), 60);
        });
        rec.obs.observe(doc.body, { childList: true, subtree: true });
        // A click on a row opens or folds it. Links and buttons inside keep working.
        rec.click = e => {
            const t = e.target && e.target.nodeType === 1 ? e.target : e.target?.parentElement;
            if (!t || t.closest('a, button, input, select, textarea, label, summary')) return;
            const award = t.closest('.loot-award-card');
            if (award) {
                const key = `${[...doc.querySelectorAll('.loot-award-card')].indexOf(award)}:${clean(award.querySelector('h3')?.textContent)}`;
                const open = award.classList.toggle(`${P}-xp-open`);
                if (open) xp.openAwards.add(key); else xp.openAwards.delete(key);
                return;
            }
            const card = t.closest(`.hunt-card.hunt-recipe, .hunt-card.${P}-xp-item, .warehouse-donation.${P}-xp-item`);
            if (card) {
                const name = clean(card.querySelector(':scope > h3, :scope > strong')?.textContent);
                const open = !card.classList.contains(`${P}-xp-open`);
                const set = card.classList.contains('hunt-recipe') ? xp.openRecipes
                    : card.classList.contains('warehouse-donation') ? xp.openDonations : xp.openItems;
                card.classList.toggle(`${P}-xp-open`, open);
                if (open) set.add(name); else set.delete(name);
                return;
            }
            const row = t.closest('.filter-row[data-vdc-hidden]');
            if (row && row.getAttribute('data-vdc-hidden')) {
                xp.showAll = !xp.showAll;
                xpRecipes(doc);
            }
        };
        doc.addEventListener('click', rec.click);
        xp.docs.set(doc, rec);
        xpMark(rec);
    }

    function xpDetach(rec) {
        rec.obs?.disconnect();
        clearTimeout(rec.timer);
        const doc = rec.doc;
        try {
            doc.removeEventListener('click', rec.click);
            rec.style.remove();
            doc.documentElement.classList.remove(`${P}-xp`, `${P}-xp-showall`);
            for (const cls of ['xp-open', 'xp-ready', 'xp-past', 'xp-nosrc', 'xp-item']) {
                for (const n of doc.querySelectorAll(`.${P}-${cls}`)) n.classList.remove(`${P}-${cls}`);
            }
            for (const n of doc.querySelectorAll('[data-vdc-open], [data-vdc-qty], [data-vdc-hidden], [data-vdc-own]')) {
                for (const a of ['data-vdc-open', 'data-vdc-qty', 'data-vdc-hidden', 'data-vdc-own']) n.removeAttribute(a);
            }
        } catch (_) { /* frame already gone */ }
    }

    // Host mode: the Lodge frame. A new frame is created each time the popup opens, and the frame reloads when
    // the player switches practice mode, so every frame is hooked on load as well as checked right away.
    function xpTryFrame(frame) {
        let doc = null;
        try { doc = frame.contentDocument; } catch (_) { return; }
        if (doc && doc.readyState !== 'loading') xpAttach(doc);
    }

    function xpScanFrames() {
        for (const [doc, rec] of xp.docs) {
            if (doc === document) continue;
            if (!doc.defaultView || !doc.documentElement?.isConnected) { rec.obs?.disconnect(); xp.docs.delete(doc); }
        }
        for (const frame of document.querySelectorAll('iframe.hunt-frame')) {
            if (!frame[`${P}Hooked`]) {
                frame[`${P}Hooked`] = true;
                frame.addEventListener('load', () => xpTryFrame(frame));
            }
            xpTryFrame(frame);
        }
    }

    function enableXp() {
        if (xp.on || !(XP_HOST || XP_RUN)) return;
        xp.on = true;
        if (XP_RUN) xpAttach(document);
        if (XP_HOST) {
            document.documentElement.classList.add(`${P}-xph`);
            xp.hostStyle = el('style');
            xp.hostStyle.id = `${P}-xph-style`;
            xp.hostStyle.textContent = xpHostCss();
            (document.head || document.documentElement).appendChild(xp.hostStyle);
            let t = null;
            xp.hostObs = new MutationObserver(() => { if (t === null) t = setTimeout(() => { t = null; if (!xp.on) return; xpScanFrames(); addSilverMax(); }, 100); });
            xp.hostObs.observe(document.body, { childList: true, subtree: true });
            // A frame's document can be replaced without any change on this page (load is the main signal; this
            // is the backup, and cheap: one query every 2 s while the desktop layout is on).
            xp.poll = setInterval(xpScanFrames, 2000);
            xpScanFrames();
            addSilverMax();
        }
    }

    function disableXp() {
        if (!xp.on) return;
        xp.on = false;
        xp.hostObs?.disconnect();
        clearInterval(xp.poll);
        $$(`#destination .${P}-max`).forEach(n => n.remove());
        for (const rec of xp.docs.values()) xpDetach(rec);
        xp.docs.clear();
        xp.hostStyle?.remove();
        document.documentElement.classList.remove(`${P}-xph`);
        Object.assign(xp, { hostObs: null, hostStyle: null, poll: null });
    }

    // ------------------------------------------------- on / off
    // The classes go on <body> as soon as it exists, so the big pictures don't flash; marks need the finished page.
    // "Max" (owner, 12/29) at the Merchant, Damon's shop (Olympus) and the Merchant Quarter (Dragon Realm). A click only fills the
    // game's own quantity box with what is left of the limit and affordable; buying stays with the game's own button. The
    // Merchant asks before it buys, the other two don't.
    const digits = v => parseInt(String(v ?? '').replace(/\D/g, ''), 10);
    function maxButton(input, asks, read) {
        const btn = el('button', `${P}-max`, 'Max');
        btn.type = 'button';
        btn.title = `Fill in the most you can buy (${asks ? 'the game still asks first' : 'the game buys without asking again'})`;
        btn.addEventListener('click', () => {
            const { left, price, money } = read();
            const can = price > 0 && Number.isFinite(money) ? Math.floor(money / price) : left;
            input.value = String(Math.max(1, Math.min(left, can)));
        });
        return btn;
    }

    function addMaxButtons() {
        for (const card of $$('.card[data-merch-id][data-currency="gold"]')) {
            const wrap = $('.qty-wrap', card), input = $('.qty-input', card);
            if (!wrap || !input || !(Number(card.dataset.maxq) > 1) || $(`.${P}-max`, wrap)) continue;
            wrap.append(maxButton(input, true, () => ({ left: Number(card.dataset.maxq) - (Number(card.dataset.bought) || 0),
                price: Number(card.dataset.price) || 0, money: digits($('#goldBalance')?.textContent) })));
        }
    }

    // Damon: only offers with a weekly limit. The game draws the list again after each purchase, so watch it.
    let damonObs = null;
    function addDamonMax() {
        for (const card of $$('#damonShopGrid .damon-item-card')) {
            const input = $('.damon-qty', card), meta = $('.damon-item-meta', card)?.textContent || '';
            if (!input || input.disabled || !(Number(input.max) > 1) || !/Weekly limit:/i.test(meta) || $(`.${P}-max`, card)) continue;
            input.after(maxButton(input, false, () => ({ left: Number(input.max),
                price: digits(meta.match(/Price:\s*([\d,.]+)/i)?.[1]), money: digits($('#damonShopGold')?.textContent) })));
        }
    }
    function enableDamonMax() {
        const grid = $('#damonShopGrid');
        if (!grid || damonObs) return;
        damonObs = new MutationObserver(addDamonMax);
        damonObs.observe(grid, { childList: true });
        addDamonMax();
    }
    function disableDamonMax() { damonObs?.disconnect(); damonObs = null; }

    // Merchant Quarter: called from the event page's own watcher (enableXp), because the popup is filled later and after each purchase.
    function addSilverMax() {
        for (const card of $$('#destination .sc-view-shop .sc-card-shop')) {
            const input = $('.sc-form input[name="quantity"]', card);
            const price = [...card.children].find(n => n.matches('p') && /Dragon Silver/i.test(n.textContent));
            if (!input || !price || !(Number(input.max) > 1) || $('.sc-action:disabled', card) || $(`.${P}-max`, card)) continue;
            input.after(maxButton(input, false, () => ({ left: Number(input.max), price: digits(price.textContent),
                money: digits($('#destination .sc-toolbar span')?.textContent) })));
        }
    }

    // ------------------------------------------------- PvP: recent battles and the battle log (owner, 12/30)
    // The same code in the Mobile Interface and Desktop Compact. No requests: the lists are already on the page, "View battle"
    // is a plain link to the game's own match page.
    const RESULT = /^(You(?:r party)? (?:attacked|defended) - )(Won|Lost|In Progress)\b(.*)$/i;
    let box = null;
    const recentLists = () => ['Solo', 'Party'].map(kind => ({ kind, sec: pvpSection(`Recent ${kind} Battles`) })).filter(l => l.sec);
    function pvpSection(title) {
        return $$('.page-inner .section').find(sec => clean($('.section-title', sec)?.textContent).toLowerCase() === title.toLowerCase());
    }
    function markResults(lists) {
        for (const { sec } of lists) for (const card of $$('.leader-card', sec)) {
            const line = $$('.leader-meta-line', card).find(n => RESULT.test(clean(n.textContent)));
            if (!line) continue;
            const [, how, result, rest] = clean(line.textContent).match(RESULT);
            card.classList.add(`${P}-${/won/i.test(result) ? 'won' : /lost/i.test(result) ? 'lost' : 'live'}`);
            line.dataset.vdcLine = line.textContent;
            const when = rest.match(/^ - (\S.*)$/);          // the date stays in one piece
            line.replaceChildren(how, el('span', `${P}-result`, result), ...(when ? [el('span', `${P}-sep`, ' - '), el('span', `${P}-when`, when[1])] : [rest]));
            const pill = $(':scope > .info-pill', card), id = (clean(pill?.textContent).match(/#(\d+)/) || [])[1];
            if (!id || $('a[href*="pvp_battle.php"]', card)) continue;
            const a = el('a', `section-btn ${P}-view`, 'View battle');
            a.href = `pvp_battle.php?match_id=${id}#battleLogCard`;
            a.title = `Match #${id}`;
            pill.after(a);
        }
    }
    const tuck = sec => sec.classList.add(`${P}-tucked`);
    // The season page (owner, 12/30): achievements in one line, recent battles, both ladders, three buttons for the long
    // sections, the shop. The game's sections stay where they are in the page (hidden) and are lent to the window while it is open.
    function addPvp() {
        const grid = $('.page-inner > .grid');
        if (!grid || $(`.${P}-pvp-new`)) return;
        const lists = recentLists();
        markResults(lists);
        if (lists.length) {
            const row = el('div', `${P}-recent-row ${P}-pvp-new`), btn = el('button', `${P}-recent-btn`), scores = el('span', `${P}-scores`);
            btn.type = 'button';
            for (const { kind, sec } of lists) {
                const score = el('span', `${P}-score`);
                score.title = `Latest ${kind.toLowerCase()} matches, newest first`;
                score.append(el('b', '', kind));
                for (const card of $$('.leader-card', sec).slice(0, 10)) {
                    const r = ['won', 'lost', 'live'].find(c => card.classList.contains(`${P}-${c}`));
                    if (r) score.append(el('i', `${P}-${r}`, { won: 'W', lost: 'L', live: '…' }[r]));
                }
                if (score.children.length === 1) score.append(el('small', '', 'none yet'));
                scores.append(score);
                tuck(sec);
            }
            btn.append(el('strong', '', '⚔️ Recent battles'), scores);
            btn.addEventListener('click', () => openBox('Recent battles', recentLists().map(l => ({ label: l.kind, node: $('.leaderboard-list', l.sec) })), 'recent'));
            row.append(btn);
            grid.before(row);
        }
        addAchievementLine();
        // Buttons for the long sections, after the Solo Ladder.
        const solo = pvpSection('Solo Ladder'), tools = el('div', `${P}-tools ${P}-pvp-new`);
        const tool = (icon, name, info, open) => {
            const b = el('button', `${P}-tool`);
            b.type = 'button';
            b.append(el('strong', '', `${icon} ${name}`), el('small', '', info));
            b.addEventListener('click', open);
            tools.append(b);
        };
        const pill = (sec, name) => clean($$('.info-pill', sec || el('i')).find(n => clean($('strong', n)?.textContent).replace(/:$/, '').toLowerCase() === name)?.querySelector('span')?.textContent);
        const pattern = solo && pvpSection('Attack Pattern'), forms = pattern ? $$('.pattern-mode-card', pattern) : [];
        if (forms.length) {
            const slot = f => (clean($('.strategy-tabs .is-active', f)?.textContent).match(/\d+/) || ['?'])[0], kind = f => /party/i.test(f.id) ? 'Party' : 'Solo';
            tool('🎯', 'Attack patterns', forms.map(f => `${kind(f)}: strategy ${slot(f)}`).join(' · '),
                () => openBox('Attack patterns', forms.map(f => ({ label: kind(f), node: f })), 'tabs'));
            tuck(pattern);
        }
        // Only a plain member list with links goes behind a button. With forms or buttons in it (leader, no party) the section stays:
        // the game's own confirmations open under a window like ours.
        const party = solo && pvpSection('Party Management');
        if (party && $('.member-card', party) && !$(`form, button:not([class*="${P}-"])`, party)) {
            const n = $$('.member-card', party).length;
            tool('👥', 'Party members', `${n} member${n === 1 ? '' : 's'}, invitations`, () => openBox('Party members', [{ label: '', node: party }], 'one'));
            tuck(party);
        }
        const boards = !solo ? [] : ['Solo', 'Party'].map(kind => ({ label: kind, sec: pvpSection(`${kind} Leaderboard`), rank: pill(pvpSection(`${kind} Ladder`), 'leaderboard') })).filter(b => b.sec);
        if (boards.length) {
            tool('🏆', 'Leaderboards', boards.map(b => `${b.label}${b.rank ? ` ${b.rank}` : ''}`).join(' · '),
                () => openBox('Leaderboards', boards.map(b => ({ label: b.label, node: $('.leaderboard-list', b.sec) || $('.empty-message, .empty', b.sec) })), 'tabs'));
            boards.forEach(b => tuck(b.sec));
        }
        if (tools.children.length) solo.after(tools);
        const shop = pvpSection('Season Shop');
        if (solo && shop) { grid.classList.add(`${P}-lay`); shop.classList.add(`${P}-shop`); }
    }
    // Lifetime achievements pay out: say what is ready and what is closest, from the game's own (hidden) achievements window.
    function addAchievementLine() {
        const sec = pvpSection('Lifetime PvP Achievements'), cards = $$('#achievementModal .achievement-card');
        if (!sec || !cards.length || !$('#openAchievementsBtn', sec)) return;
        const reward = c => clean($('.achievement-reward-note', c)?.textContent);
        const ready = cards.filter(c => $('.js-achievement-claim-form', c)), gold = ready.map(c => (reward(c).match(/^([\d,]+) Gold$/i) || [])[1]);
        const next = cards.filter(c => !ready.includes(c)).map(c => ({ c, pct: parseInt(clean($('.achievement-progress-line span:last-child', c)?.textContent), 10) || 0 }))
            .filter(x => x.pct > 0 && x.pct < 100).sort((a, b) => b.pct - a.pct)[0];
        const line = el('div', `${P}-ach ${P}-pvp-new`);
        if (ready.length) line.append(el('b', '', `${ready.length} ready to claim${gold.every(Boolean) ? `: ${gold.reduce((n, g) => n + digits(g), 0).toLocaleString('en-US')} Gold` : ''}`));
        if (next) line.append(el('span', '', `Next: ${clean($('.achievement-title', next.c)?.textContent)}, ${next.pct}%`));
        if (!line.children.length) line.append(el('span', '', 'Nothing to claim right now'));
        sec.classList.add(`${P}-ach-sec`);
        $('.section-title', sec).after(line);
    }
    // A window over the dimmed page. parts: [{ label, node }]; the game's own nodes move in and go back to their place on closing,
    // so their buttons, unsaved edits and other scripts keep working. kind: 'recent' = both lists always side by side,
    // 'tabs' = side by side, on narrow phones one at a time, 'one' = a single part.
    function openBox(title, parts, kind) {
        if (box) return;
        parts = parts.filter(p => p.node || kind === 'recent');
        if (!parts.length) return;
        const dlg = el('dialog', `${P}-box ${P}-box-${kind}`), head = el('div', `${P}-box-head`), body = el('div', `${P}-box-body`), homes = [];
        dlg.setAttribute('aria-label', title);
        head.append(el('strong', '', title));
        const show = i => {
            $$(`.${P}-box-part`, body).forEach((n, j) => n.classList.toggle(`${P}-on`, i === j));
            $$('button[aria-pressed]', head).forEach((n, j) => n.setAttribute('aria-pressed', String(i === j)));
            body.scrollTop = 0;
        };
        parts.forEach(({ label, node }, i) => {
            const part = el('div', `${P}-box-part`);
            if (label) part.append(el('div', `${P}-box-label`, label));
            if (node) { const home = document.createComment(''); node.before(home); homes.push([home, node]); part.append(node); }
            else part.append(el('p', '', 'No battles yet this season.'));
            body.append(part);
            if (kind !== 'tabs' || parts.length < 2) return;
            const b = el('button', '', label);
            b.type = 'button'; b.addEventListener('click', () => show(i));
            b.setAttribute('aria-pressed', 'false');
            head.append(b);
        });
        const x = el('button', `${P}-box-x`, '✕');       // not "Close": the SkillPlayer presses buttons with that name
        x.type = 'button'; x.setAttribute('aria-label', `Close ${title.toLowerCase()}`);
        x.addEventListener('click', closeBox);
        head.append(x);
        dlg.append(head, body);
        let down = null;                                    // a drag that starts inside (selecting a number) doesn't close it
        dlg.addEventListener('pointerdown', e => { down = e.target; });
        dlg.addEventListener('click', e => { if (e.target === dlg && down === dlg) closeBox(); });
        dlg.addEventListener('close', closeBox);
        document.body.append(dlg);
        box = { dlg, homes };
        show(0);
        dlg.showModal();
    }
    function closeBox() {
        if (!box) return;
        const { dlg, homes } = box;
        box = null;
        for (const [home, node] of homes) home.replaceWith(node);
        dlg.remove();
    }
    // A party without a picture (or with one that no longer loads) shows no empty box.
    const PARTY_PIC = '.party-card > :is(.party-image, .party-card-image)';
    const noPic = e => e.target.classList.add(`${P}-nopic`);
    function watchPic() {
        for (const img of $$(PARTY_PIC)) {
            img.addEventListener('error', noPic);
            if (img.complete && !img.naturalWidth) img.classList.add(`${P}-nopic`);
        }
    }
    function removePvp() {
        closeBox();
        $$(PARTY_PIC).forEach(n => { n.removeEventListener('error', noPic); n.classList.remove(`${P}-nopic`); });
        $$(`.${P}-pvp-new, .${P}-view`).forEach(n => n.remove());
        $$(`[data-${P}-line]`).forEach(n => { n.textContent = n.dataset.vdcLine; n.removeAttribute(`data-${P}-line`); });
        for (const c of ['won', 'lost', 'live', 'tucked', 'lay', 'shop', 'ach-sec']) $$(`.${P}-${c}`).forEach(n => n.classList.remove(`${P}-${c}`));
    }

    // Battle log: only classes on the game's lines (their text stays as it is: the SkillPlayer and the game's own details read it).
    let logObs = null, logJump = false;
    function markLog() {
        const box = $('#logBox');
        if (!box) return;
        // The game calls the attackers "ally", also when you are the one defending: your own team is always the blue one.
        const own = document.body.classList.contains(`${P}-def`) ? 'enemy' : 'ally';
        const names = ['ally', 'enemy'].flatMap(side => $$(`#${side}Formation .pSlot`)
            .map(n => [clean(n.dataset.username || $('.uname', n)?.textContent), side === own ? 'ally' : 'enemy'])).filter(n => n[0]).sort((a, b) => b[0].length - a[0].length);
        const ranges = [];
        for (const line of $$('.logLine', box)) {
            const node = $('.logText', line), text = clean(node?.textContent);
            if (names.length && !line.dataset.vdcLog) {
                line.dataset.vdcLog = '1';
                const side = (names.find(([n]) => text.startsWith(n + ' ') || text.startsWith(n + "'")) || [])[1];
                if (side) line.classList.add(`${P}-${side}`);
                if (/ takes the turn\.$/i.test(text)) line.classList.add(`${P}-turn`);
                if (/ falls\.$| wins the room\.$| revives?\b/i.test(text)) line.classList.add(`${P}-key`);
            }
            // "1,224 damage", "2,000 HP": coloured without touching the text (browsers without highlights skip it).
            if (window.Highlight && window.CSS?.highlights && node) for (const t of node.childNodes) {
                const m = t.nodeType === 3 && /\b(?:dealt|suffers|takes|heals|restores|recovers)\b[^\d,.]*([\d,.]*\d)/i.exec(t.data);
                if (!m) continue;
                const r = document.createRange(), end = m.index + m[0].length;
                r.setStart(t, end - m[1].length); r.setEnd(t, end);
                ranges.push(r);
            }
        }
        if (window.Highlight && window.CSS?.highlights) CSS.highlights.set(`${P}-dmg`, new Highlight(...ranges));
    }
    function markEnded() {
        const ended = /victory|ended/i.test($('#matchStatusBadge')?.textContent || '');
        document.body.classList.toggle(`${P}-ended`, ended);
        const note = ended ? clean($('#noteText')?.textContent) : '';
        document.body.classList.toggle(`${P}-win`, /^your (side|team) won/i.test(note));
        document.body.classList.toggle(`${P}-loss`, /^the opposing (side|team) won/i.test(note));
        // Opened with "View battle": the page has its full length only now, so go to the log once more.
        if (ended && logJump) { logJump = false; if (window.scrollY < 2000) $('#battleLogCard')?.scrollIntoView({ block: 'start' }); }
    }
    function enableLog() {
        const box = $('#logBox'), badge = $('#matchStatusBadge');
        if (!box || logObs) return;
        logJump = location.hash === '#battleLogCard';
        document.body.classList.toggle(`${P}-def`, /^your\b/i.test(clean($('#topTeamCard .card-title')?.textContent)));
        logObs = new MutationObserver(() => { markLog(); markEnded(); });
        logObs.observe(box, { childList: true });
        if (badge) logObs.observe(badge, { childList: true, characterData: true, subtree: true });
        for (const f of ['#allyFormation', '#enemyFormation']) { const n = $(f); if (n && !$('.pSlot', n)) logObs.observe(n, { childList: true }); }
        markLog(); markEnded();
    }
    function disableLog() {
        if (!logObs) return;
        logObs.disconnect(); logObs = null;
        window.CSS?.highlights?.delete(`${P}-dmg`);
        document.body.classList.remove(...['ended', 'win', 'loss', 'def'].map(c => `${P}-${c}`));
        for (const line of $$(`[data-${P}-log]`)) {
            line.removeAttribute(`data-${P}-log`);
            line.classList.remove(...['ally', 'enemy', 'turn', 'key'].map(c => `${P}-${c}`));
        }
    }

    let marked = false;
    function mark() {
        if (marked || !DESKTOP.matches || document.readyState === 'loading') return;
        marked = true;
        if (LAYOUT === 'cards') markCards();
        if (/^items/.test(LAYOUT)) markItems();
        if (PAGE === 'pets') markEggs();
        if (PAGE === 'player') learnEggs();
        if (PAGE === 'adventurers_guild') $$('.quest-row, .adv-shop-row').forEach(n => n.classList.add(`${P}-card`));
        if (PAGE === 'guild_dungeon') markGuildDungeons();
        if (PAGE === 'guild_dash') markOpenDungeons();
        if (PAGE === 'merchant') addMaxButtons();
        if (PAGE === 'olympus') enableDamonMax();
        if (PAGE === 'pvp') addPvp();
        if (PAGE === 'pvp' || PAGE === 'pvp_party') watchPic();
        if (PAGE === 'pvp_battle') enableLog();
        enableXp();
    }

    function unmark() {
        marked = false;
        disableDamonMax();
        removePvp();
        disableLog();
        disableXp();
        $$(`.${P}-iname, .${P}-max, .${P}-egg`).forEach(n => n.remove());
        for (const a of ['min', 'type', 'egg']) $$(`[data-vdc-${a}]`).forEach(n => n.removeAttribute(`data-vdc-${a}`));
        for (const c of ['card', 'done', 'open', 'pet', 'pet-acts', 'pet-copies', 'same', 'gd-desc', 'gd-open', 'gd-od']) {
            $$(`.${P}-${c}`).forEach(n => n.classList.remove(`${P}-${c}`));
        }
    }

    function apply() {
        if (!document.body) return;
        const on = DESKTOP.matches;
        for (const c of classes) document.body.classList.toggle(c, on);
        if (on) mark(); else unmark();
    }

    document.addEventListener('click', e => {
        if (!DESKTOP.matches || !(e.target instanceof Element)) return;
        if (e.target.closest('a, button, input, select, textarea, label')) return;
        e.target.closest(`.${P}-card, body.${P}-dash .ny-gems-shop .ny-pack-card`)?.classList.toggle(`${P}-open`);
    });

    // At document-start even <html> may be missing: put the style in when it arrives, the classes when <body> does.
    function begin() {
        const root = document.documentElement;
        if (root && !style.isConnected) { root.append(style); root.dataset.vdc = VERSION; }
        if (document.body) apply();
        return !!document.body;
    }
    if (!begin()) {
        const wait = new MutationObserver(() => { if (begin()) wait.disconnect(); });
        wait.observe(document, { childList: true, subtree: true });
    }
    // After the game's own DOMContentLoaded handlers.
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(apply, 0));
    DESKTOP.addEventListener('change', apply);
})();
