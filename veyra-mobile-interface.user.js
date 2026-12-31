// ==UserScript==
// @name         Veyra - Mobile Interface
// @namespace    veyra-local-tools
// @version      0.5.1
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-mobile-interface.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-mobile-interface.user.js
// @author       Onponmon
// @description  Phone layout for Veyra (iPhone and Android phones, portrait and landscape). Inventory, pets, shops, PvP, leaderboards and the other pages: compact rows and small pictures. Every page: swipeable top-bar stats, a compact mail chip, chat closes on a tap outside it. Home page and All Gates: compact rows and small icons. Wave pages: compact monster rows with their race, a tap on a row selects it, type chips pinned under the top bar, a bottom sheet for Wave Multi Targets / Loot X, Auto Farm and Auto Summon Timers folded to one line, HP / Mana on one line, and a usable results popup. Battle pages: monster name + highlighted race on one line, one-row attack buttons with stamina costs, HP/MP + heal strip under them, smaller monster art, one-line folded info sections with live summaries, and a bottom bar (menu, back, quick sets / potions / chat) that holds the Wave Navigator as a previous / next strip. Guild pages: dungeon hall, instance map and Open Dungeons as compact rows, tighter dungeon floor rows. Expeditions (Dragon Realm Hunters' Lodge and runs): full-screen Lodge popup, party members as one-line rows, small icon tiles, compact item cards with one-line stats, crafting recipes as short cards (ingredient icons with have/need, tap for details; finished upgrades hidden), Loot & donations and the Guild Inventory's Donate materials as one row per item (picture, name, count; tap to donate), a compact Guild Vault header, loot as one row per drop with the timer and Confirm pinned, loot results (between levels and at the end) as one row per award (tap for the rolls), compact enemy details, and a map between battles you can see (buttons and section numbers in one row each, the run status as one line, the map tools in a row). Other pages: a slim bottom bar (menu, back, quick sets / potions / chat) instead of the floating buttons, long text clamped to 3 lines with More, tall sections fold under their heading. ☰ menu: links to Guild Dungeons, Olympus, Black Merchant, Legendary Forge, Weekly Leaderboard and Shadow Army. Merchant: a Max button for the quantity. Install on phones only.
// @match        https://demonicscans.org/*
// @match        https://www.demonicscans.org/*
// @match        https://veyragame.com/*
// @match        https://www.veyragame.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

/*
 * Handoff 2 (veyra/handoff-2-mobile-interface.md), phase 2: wave page, portrait.
 * Since 0.2.0 it runs on every page for the top bar (phase 3 start); the wave layout only on active_wave.php.
 * Since 0.3.0 (phase 4 start): battle.php layout (waves, Wilderness, guild dungeons).
 * 0.3.1 (Handoff 3, veyra/handoff-3-guild-dungeon-mobile.md): battle layout rebuilt on the verified
 * battle.php template (exact selectors; folds that survive the game's in-place refreshes).
 * 0.3.2: no "lethal" ☠ marks on the attack buttons (the game's Retaliation Preview only counts base DEF,
 * so it was wrong both ways; players learn their own limits). 💀 only when you are actually dead.
 * 0.3.3: no hit-back line either (same reason: the preview is misleading).
 * 0.3.4: battle "You" card hidden (the HP/MP strip replaces it); top bar EXP row sized to the screen and
 *        the page no longer scrolls sideways; other pages: long text clamped with More, sections fold.
 * 0.3.5: the game's page scrollbar (a solid strip over the right edge, covering the EXP numbers) is
 *        replaced by a thin glowing position marker; battle: race chip moved up next to the monster's name
 *        (highlighted, for race quests), the duplicate HP text there hidden.
 * 0.3.6: the dark strip on the right edge was the game's closed Quick Sets drawer peeking 13px into the screen
 *        (parked at right:-280px but ~293px wide, above the top bar); closed drawers now parked fully off screen.
 * 0.4.0 (Handoff 4, veyra/handoff-4-battle-navigator-mobile.md): battle pages get a bottom bar
 *        (☰ · ⬅ Back · monster name · ▴ · ⋯) instead of the four floating buttons. On wave battles the
 *        Wave Navigator (#vwn02-root) is moved into it: collapsed, one "◀ previous | next ▶" strip (name, ✓ when
 *        you've damaged it, timer) made of the Navigator's own card buttons; ▴ shows its full hand. Chat panel:
 *        a tap outside it closes it (every page), like the drawers.
 * 0.4.1: battle bar, from the phone test: the back button is a text chip ("↩ Event" / "↩ Wave" / "↩ Dungeon")
 *        instead of a blue arrow that read as "previous"; the strip's ◀ ▶ are plain glyphs (iOS drew them as blue
 *        emoji boxes too) in glowing gold, with a gold edge on each half's arrow side.
 * 0.4.2: home page (game_dash.php): gem shop tiers (Black Friday vault) one line each, tap for the game's own
 *        buttons; Core Activities as compact rows; Game Menu as small icons, 4 per row. Other pages: sections
 *        with 2+ buttons/fields or 4+ links (Stats "Available points", menus) never start folded.
 * 0.4.3 (expedition thread, veyra/04-expedition-hunt-findings.md): every expedition screen. The Lodge popup on
 *        the event map (event_page.php) is full screen and the Lodge inside its iframe is restyled from the map
 *        page (Stay does not run scripts in iframes): party members one line each and "＋ N open places" as one
 *        line, the three Prepare tiles as one row of small icons, the party above them when you are in one,
 *        item / recipe / kit cards with a 44px picture and HP·ATK·Magic·DEF on one line, Forge benches as one
 *        row, Elite hunting records in two columns, long notes clamped to 2 lines (tap to read). Runs
 *        (event_hunt.php map / battle) and the expedition dialog: loot as one row per drop with the timer and
 *        Confirm pinned, enemy details with name / HP / stats first and a small picture, compact powers, votes,
 *        journal and class picker; battle header buttons in one row. Other-pages tidy is off on event_hunt.php.
 * 0.4.4 (expedition thread, from the phone test): Forge crafting list: each recipe is a short card (picture,
 *        rarity, name, one chip per ingredient with its icon and "have/need"); tap for stats, names, the piece to
 *        consume and Craft; "✓ Ready" when craftable. Upgrades you've already done (their input piece was used
 *        up) are hidden, with "N done upgrades hidden · Show" next to the rarity filter; the empty "Equipment to
 *        consume" box is hidden.
 * 0.4.5 (expedition thread): Loot & donations: one short row per item (picture, name, count); tap for rarity,
 *        contribution points and the donate box and button. Lodge page intros clamped to 2 lines (tap to read).
 * 0.4.6 (Handoff 4, user request): All Gates (gates.php): one 72px row per gate (picture, name, ACTIVE badge,
 *        recommended level) instead of a full-width square picture each. Wave pages at LV 400+: the game's Auto
 *        Farm panel folds to one line ("🤖 Auto Farm · PAUSED · Monsters 0 / 100 ▸"); tap it for the full panel
 *        (remembered), which is laid out two fields per row.
 * 0.4.7 (Handoff 4, user request): wave pages: the game's HP / Mana card (.player-resources, two tall rows) is one
 *        line like the battle page's HP / MP strip: "⚡ Hp 47,887 / 48,000" and "🔷 Mana 170 / 200" side by side,
 *        each over a thin bar. CSS only (the card is page-load text; the game doesn't update it).
 * 0.4.8 (Handoff 4, user request): landscape phones get the phone layout too (it was the game's desktop layout:
 *        floating buttons over the cards, cards taller than the screen). Phone = max-width 600px, or landscape with
 *        max-height 500px on a touch screen. In landscape: wave rows two per row, the collapsed sheet is one short
 *        block (select / clear and the five attack buttons on one row), the battle bar puts the ◀ ▶ strip and its
 *        buttons side by side, the expanded Navigator shows all five cards, the top bar stays one row. Every other
 *        page (not wave, battle, expedition map / runs or chat): a slim bottom bar (☰ · ↩ Back · page title · ⋯)
 *        replaces the floating ☰ ⚔️ 🧪 💬 buttons, portrait and landscape.
 * 0.4.9 (Handoff 4, phone test): landscape wave rows: MY DMG / EXP were cut off ("MY DMG 3,04…") because the dead
 *        card's "Auto-loot in …" timer widened the right column; the label is hidden in landscape (⏳ and the time
 *        stay) and the chips wrap instead of being cut. Slim bar title: double-encoded page titles are repaired
 *        (the guild dungeon floor showed "Shadowbridge Warrens â€" Plunder Warrens").
 * 0.4.10 (Handoff 4, user request): guild and guild dungeon pages on phones. Dungeon hall (guild_dungeon.php): each
 *        template and previous instance (clears / failed) is one row (small picture, name, tags, Info / Enter / View)
 *        instead of a 300px square picture; the long description is hidden. Instance map (guild_dungeon_instance.php):
 *        the locations as rows above the map (picture, name, killed / total, ✓ when cleared, Boss, 🔒 when locked),
 *        small pins without labels on the map. Floor (guild_dungeon_location.php): 96px banner strip (tap for the
 *        whole picture), tighter monster rows, Fight / View 36px. Guild page (guild_dash.php): Open Dungeons as rows
 *        and a link to the dungeon hall (the game's guild page has none). Leaderboards: top 3 and your row, "Show all".
 * 0.4.11 (expedition thread, from the phone test): Guild Inventory (Guild Grounds → Event Storage; warehouse.js inside
 *        the Lodge frame): Donate materials is one short row per item (picture, name, how many you own); tap for the
 *        points each, the amount box, "Earn N contribution points" and Donate. The Guild Vault header is compact:
 *        smaller picture, level / storage / your points side by side, the three reserves smaller, the storage note
 *        clamped to 2 lines (tap to read), the three tabs on one row.
 * 0.4.12 (expedition thread, from the run on the phone): loot results ("Loot rolls & awards" during a run and the
 *        "Expedition complete" summary; loot-results.js) were a 128px picture per award, one award per screen. Now one
 *        short row per award: picture, "N x Name", and who got it ("Shared supplies · evilltroll: 2", "Won by …",
 *        "Unclaimed"); tap for rarity, the NPC-share note and the roll breakdown. The note above the list is clamped
 *        to 2 lines.
 * 0.4.13 (expedition thread, from the full run on the phone): the map between battles (event_hunt.php, map view). The map is
 *        the full-screen picture behind everything, and on phones the game stacked Stats & gear / Loot results / Journey
 *        log / Retreat as four full-width rows, with a large run-status box and the map tools over the middle of the
 *        screen: the map was almost hidden. Now the four buttons are one row, the ten section numbers fit one row, the
 *        run status is one slim line under them ("Run level 13 · 5 / 5 hunters standing / …"), the map tools (+ − Follow
 *        party, View section) are one small row above a shorter battle / vote box, and the map stays visible in between.
 * 0.4.14 (mobile polish 1-6, from phone recording 19:31): no more flash of the game's floating ☰ ⚔️ 🧪 💬 buttons and the
 *        "N unread letters" badge while a page loads (@run-at document-start with a small phone-only style sheet; the
 *        layout itself still starts after DOMContentLoaded). Battle pages: each class skill is one compact chip under the
 *        attack buttons ("Judgment Seal · 30 MP", the game's own button) instead of two headings and a big tile. Instance
 *        map: a locked boss row reads "Boss Room · Boss 🔒" (was "Boss Room (Boss) — locked · Boss"), and the bar title
 *        "Shadowbridge Warrens · #12345" (was cut off at "— Instance #…"). Guild page: Open Dungeons rows ~64px with
 *        Enter / Info at the right of the name.
 * 0.4.15 (user request): guild dungeon bar titles show only the area you are in: "Shadowbridge Warrens" on the instance
 *        map (no "· #12345"), "Plunder Warrens" on a floor (was cut off at "Shadowbridge Warrens — Plunder W…").
 * 0.4.16 (user request, phone test of 0.4.15): the bottom bar's title (page title, or the monster name on battle pages) is
 *        centered in the bar instead of starting right after the ↩ Back chip (in landscape, while the ◀ ▶ strip sits beside
 *        the buttons, they stay packed and left-aligned so the strip keeps its width).
 * 0.4.17 (expedition thread, user request): expedition battle board on phones. The tiles are too small for the Enemy Class
 *        Colors dots, so each enemy's role label (Warrior, Tank, Mage, Healer, Archer, Assassin) is a solid strip in that
 *        role's colour (the same colours as the dots), and an enemy whose next action is an area attack (the game's CONE,
 *        ROW… chip) gets an orange edge; LETHAL / DANGER (arena-wide) a red one. Read from the game's own tile (role from
 *        its title, action from its chip); nothing else changes.
 * 0.4.18 (packaging step 2, user request 2026-12-02): the 0.4.17 battle-board marking (role strips, orange / red edges)
 *        moved to the Expedition Suite, which shows it on desktop too. Removed here (XP_ROLES, xpRoleCss, xpIntents,
 *        data-vmi-intent) so the two never both apply. Contract: this script's expedition CSS never restyles .unit-role
 *        or outlines .unit on the battle board. Everything else unchanged.
 * 0.4.19 (user request 2026-12-14): while the game's side menu (☰) is open, the page behind it no longer scrolls. A swipe
 *        in the menu scrolls its link list (down to the last links) and stops at its ends instead of moving the wave /
 *        dungeon / other page underneath; a swipe on the dimmed page or the menu header does nothing. The game's menu,
 *        its links and its open / close handlers are untouched.
 * 0.4.20 (user phone test of 0.4.19): the side menu lock worked on wave and dungeon pages but not on others (Collections,
 *        Achievements). It no longer depends on finding the menu once at start-up and watching one attribute: whether a
 *        side menu is open is checked at the start of every touch and after every tap (by data-open, an open class, or
 *        the menu panel actually being on screen), and a menu added to the page later is picked up too. Every page.
 * 0.4.21 (user request 2026-12-23): the remaining pages get the same compact scale. Every page without its own layout: 22px
 *        page title, tighter panels, the page's "Back to …" button hidden while the bar's ↩ does the same. Collections and
 *        Achievements: one ~70px row per card (name, count, minimum damage, bar, reward, button), a tap opens the items or
 *        the description. Stats: compact cards, one line per attribute. Creative contest: short cover, two ads per row.
 *        Olympus map: compact shop / stable / forge popups.
 * 0.4.22 (12/23, from the owner's page captures): layouts for the pages that had none. Inventory, Pets, Merchant,
 *        Blacksmith: one row per item with a small picture, its name and the game's own button; a pet's other buttons and
 *        sigils on a tap. Power Crystals, PvP and its popups, PvP match, Adventurer's Guild, Battle Pass, Weekly (the
 *        Damage column no longer cut off), profile, guild directory, Game Updates, Guide. Event map: compact Human
 *        Sanctuary popups; Lodge caravans, roost and feast with small pictures. Home: one-line "Active players today";
 *        wave pages: Auto Summon Timers one row each. Fix: a tap on an Inventory title worked the game's fold and ours.
 * 0.4.23 (12/23, from 14 more captures): the winter event (event_page.php?event=15): short hero and snowman picture, one row
 *        per boss, prizes five across, small merchant portraits, lists without their own scroll box, short packs and login
 *        days. Black Merchant, Legendary Forge, Decraft, Relics, Weekly Treasury: one short row or card per item. Guild
 *        Members (the columns lay on top of each other): two lines per member, tap for the joined date. Treasury and
 *        its ledger (Amount and Note ran off the screen): two lines per entry. World map: smaller pins.
 * 0.4.24 (12/23, user report): winter event popups (carousel prizes, rules, stages, rewards) open in the middle of the
 *        screen you are on. The game's own CSS put them at the top of the page, out of sight when you had scrolled down.
 * 0.4.25 (12/23, user request): winter event: rewards popup as wide as the phone, two items per row with a small icon (ten
 *        items fit without scrolling). "Skip animation" button while the carousel spins: the prizes are already decided
 *        when the wheel starts, so it only cuts the game's waiting short; nothing is sent.
 * 0.4.26 (12/23): expedition loot dialog: the game's "Shared automatically among active hunters" note is shown on each
 *        shared drop again (small, under the name; rarity on the right). Dagorath Expedition Auto only confirms shared loot
 *        when it can see that text on two cards, and this layout hid it.
 * 0.4.27 (12/26, user request): 1000-stamina chip (World Breaker Slash) next to 200 in the wave sheet and on battle
 *        pages; a tap presses the game's own 200 button with the 1000 values. Not added when a 1000 button is already there.
 * 0.4.28 (12/29, user request): PvP match, Solo: the whole battle on one screen. Fighters as short cards side by side
 *        (landscape: you, controls, enemy), turn / tokens / timer on one row, the three buttons on one row, the log takes
 *        what is left and scrolls inside. Hidden because it is on the page twice: title, "#1", target, class bar, the two
 *        status badges. Sizes follow the screen height (short phones a bit smaller). Party matches unchanged. A small panel floating above the bar can reserve room (--vmi-float-h).
 *
 * 0.4.29 (12/29, user request): ☰ menu links to six pages the game leaves out (Olympus, Shadow Army, Guild Dungeons, Black
 *        Merchant, Legendary Forge, Weekly Leaderboard). Merchant: "Max" fills the game's quantity box with the most you can
 *        still buy with your gold; Buy and its confirmation are the game's. For all phones, no longer iPhone only.
 *        Max also in Damon's shop (Olympus, weekly limits) and the Merchant Quarter (Dragon Realm, Dragon Silver); those two
 *        buy without asking again.
 * 0.4.30 (12/29, user request): "Skip animation" (0.4.25) removed; the winter event page has its own skip toggle now. The
 *        compact rewards popup stays.
 * 0.4.31 (12/29, user request): wave pages in landscape: five small cards per row (four on small phones) instead of two rows
 *        side by side; a tap on the picture selects the monster. Battle pages: Possible Loot as short rows with 40px pictures
 *        (72px before), three per row in landscape; the rarity shows in the section title only.
 * 0.4.32 (12/29, owner's phone test): wave monsters: a tap anywhere on a card that isn't a control opens the details (iPhones
 *        ignored taps on the text; before only name and HP bar counted), ▾ beside the HP in landscape shows it. Dead cards in
 *        landscape: Claim and View side by side, as in the Guild Dungeon Suite.
 * 0.4.33 (12/29, owner's phone test): wave monsters in landscape: the opened details are as small as the rest of the card
 *        (full HP, then ATK, DEF and players joined as chips), and an open card keeps its width, so its neighbours stay put.
 * 0.4.34 (12/29, owner's phone test): solo PvP match in landscape: battle log text as small as in portrait (iPhones enlarge
 *        long lines sideways unless told not to); the log's time shows its first digit.
 * 0.4.35 (12/30, owner request): PvP season page: "Recent battles" button at the top opens the game's Solo and Party lists in a
 *        pop-up; wins green, losses red, "View battle" on finished matches. PvP match: each side of the battle log in its
 *        colour, a line between turns, damage highlighted; a finished match shows the whole log, whole sentences.
 * 0.5.1 (12/31, owner request): Inventory: the game has a new page of its own; our old rows are gone and the new page is only made
 *   tighter: a slim banner, three cards per row in portrait, in landscape the equipped gear beside the cards on every phone,
 *   its Dashboard link as the bar's ↩ chip. Power Crystals: a tap on a linked crystal lights up its slot and its card under
 *   Activated Crystals (the other way round too), until the next tap.
 * 0.5.0 (12/30, planned rework with the owner): wave pages. A tap anywhere on a living monster selects it (the game's own checkbox)
 *   and the whole row lights up; the details that opened on a tap are gone (they are behind View / Continue), the race is always
 *   shown at the picture. Type chips stay under the top bar while you scroll. Claim beside View in portrait too. Shorter bottom
 *   sheet in portrait. Auto Summon Timers fold to one line with the next spawn.
 * 0.4.39 (12/30, owner request): Pets & Eggs: each egg shows its rarity (Legendary, Epic ...) beside the count, in the game's
 *   colours. The game only says it on the player page: 13 known eggs are built in, others are remembered when a player page
 *   showing them is open.
 * 0.4.38 (12/30, owner request): PvP season page: Party members before Leaderboards. Party Management and Party
 *   Invitations pages compact: slim members, small formation slots, short header, party chat field and Send in one row.
 *   From the owner's phone pictures: folded sections no longer show half a line of text (every page), long names stay in
 *   their formation slot, no empty box for a party picture that doesn't load, dates in Recent battles on their own line,
 *   the PvP season page starts shorter (no intro, Back on the banner, the season
 *   notice opens with a tap) so Recent battles are on the first screen.
 * 0.4.37 (12/30, owner request): party PvP match compact: fighters about a quarter of their height, the formation keeps
 *   its shape, the team's name sits in its empty corner. Your own team is always blue and the other red, on the cards and
 *   in the log (the game calls the attackers "ally", so the log had it the wrong way round when you defended, solo too);
 *   the result line is green for a win, red for a loss. Portrait: both teams and the controls on one screen; landscape:
 *   you, controls with the log, enemies.
 * 0.4.36 (12/30, owner request): PvP season page rearranged: achievements in one line (what is ready to claim, what is next), the
 *        recent battles bar below it with Solo and Party results, slimmer shop rows. Attack patterns, leaderboards, party members
 *        and recent battles open in a window over the dimmed page.
 *
 * Layout only. No game requests, no automation:
 *  - The game's own panel, Loot X row and buttons are MOVED (never cloned) into the
 *    bottom sheet; the player still taps the game's own controls.
 *  - Type chips at LV 200+ set the game's #fNameSel and dispatch `change` (the game's
 *    client-side filter does the work). Below LV 200 the chips hide non-matching living
 *    cards with inline display:none, which this script tracks and undoes.
 *  - Cards are never reordered, visually reordered (CSS order) or CSS-hidden.
 *  - Floating buttons are hidden and opened from the sheet by clicking the game's own
 *    (hidden) button, so their drawers and handlers stay untouched.
 *  - "Close & refresh" only reloads the page.
 *  - 1000-stamina chip (0.4.27): on a tap it presses the game's own 200 button with the 1000 values; no request of ours.
 *  - Battle page: attack buttons are the game's own (relabelled with CSS only); the heal
 *    row and the Claim Loot button are moved; info sections are folded with CSS.
 * Active only on phones (max-width 600px, or landscape at most 500px tall on a touch screen); everything is undone
 * on a wider / taller screen.
 * Works with or without the Active Wave Suite (slots .vws-slot-timer/-metrics/-loot).
 */

(() => {
    'use strict';

    const VERSION = '0.5.1';
    const P = 'vmi';
    // 0.4.8: landscape phones too (touch screen, at most 500px tall); tablets and desktop windows are left alone.
    const PHONE = '(max-width: 600px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse)';

    // ------------------------------------------------ start (0.4.14, mobile polish #4)
    // The script starts at document-start, before the page is drawn, with one small style sheet: on phones only (the
    // same media query), the game's floating ☰ ⚔️ 🧪 💬 buttons and the "N unread letters" badge stay invisible until the
    // layout below has run (it hides the buttons and turns the badge into the ✉ chip), so they no longer flash on a blank
    // page. Nothing else happens before DOMContentLoaded; then (after the game's own DOMContentLoaded handlers) main()
    // runs exactly as the document-idle script did, and the early sheet is removed in the same task (no repaint between).
    // Chat and expedition pages keep the game's floating buttons, so there only the badge is held back.
    if (document.getElementById(`${P}-early`) || document.getElementById(`${P}-style`)) return;
    const KEEP_FABS = /\/(chat|guild_chat|council_chat|event_page|event_hunt)\.php$/i.test(location.pathname);
    const early = document.createElement('style');
    early.id = `${P}-early`;
    early.textContent = `@media ${PHONE}{${KEEP_FABS ? '' : '#nav_fab,#openQuickSetDrawerBtn,#openBattleDrawerBtn,#gcw_toggle,'}` +
        `a.gtb-mail-notice{visibility:hidden!important;}}`;
    // Stay (WKWebView) runs document-start scripts once <html> exists; some managers run them even earlier.
    const put = () => (document.head || document.documentElement).appendChild(early);
    if (document.documentElement) put();
    else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); put(); } }).observe(document, { childList: true });
    const start = () => {
        try { main(); } finally { early.remove(); }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0), { once: true });
    else start();

    // Everything below is the layout script as before (body not re-indented, to keep the diff readable).
    function main() {
    if (!document.body || document.getElementById(`${P}-style`)) return;
    const WAVE = /\/active_wave\.php$/i.test(location.pathname) && !!document.querySelector('.monster-container');
    const BATTLE = /\/battle\.php$/i.test(location.pathname);

    const MAX_SELECTED = 10;
    const MQ = window.matchMedia(PHONE);
    const FILTER_KEY = `${P}-filter:${location.pathname}${location.search}`;
    const SHEET_KEY = `${P}-sheet-open`;

    // ---------------------------------------------------------------- helpers

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const clean = v => String(v ?? '').replace(/\s+/g, ' ').trim();
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };
    const setText = (node, t) => { if (node && node.textContent !== t) node.textContent = t; };
    const num = v => {
        const s = clean(v).replace(/,/g, '');
        if (!/^\d+(\.\d+)?$/.test(s)) return null;
        return Number(s);
    };
    const short = n => {
        if (n == null) return '?';
        const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
        for (const [u, s] of units) {
            if (n >= u) {
                const v = n / u;
                return `${v.toFixed(v < 100 ? 2 : 1).replace(/\.?0+$/, '')}${s}`;
            }
        }
        return String(n);
    };
    const store = {
        get(area, key, fallback) {
            try { const v = window[area].getItem(key); return v === null ? fallback : JSON.parse(v); }
            catch (_) { return fallback; }
        },
        set(area, key, value) {
            try { window[area].setItem(key, JSON.stringify(value)); } catch (_) { /* ignore */ }
        }
    };
    const fire = (node, type) => node.dispatchEvent(new Event(type, { bubbles: true }));
    const isAlive = card => card.dataset.dead !== '1';

    // ----------------------------------------------------------------- state

    let on = false;
    let mode = null;                 // 'attack' | 'loot' | 'filter'
    const moved = [];                // {node, parent, next}: native nodes we moved
    const created = new Set();       // our nodes, removed on disable
    const hiddenByUs = new Set();    // cards hidden by the below-200 filter
    let own = Object.assign({ name: '', joined: true, unjoined: true },
        store.get('sessionStorage', FILTER_KEY, {}));
    let ui = {};                     // sheet parts
    let chipSig = '';
    let observer = null, modalObserver = null, sizeObserver = null, statusObserver = null, barObserver = null;
    let tickTimer = null, scanTimer = null;

    function make(tag, cls, text) {
        const node = el(tag, cls, text);
        created.add(node);
        return node;
    }

    function move(node, parent, before = null) {
        if (!node || !parent) return;
        if (node.parentNode === parent && (before === null ? !node.nextSibling : node.nextSibling === before)) return;
        moved.push({ node, parent: node.parentNode, next: node.nextSibling });
        parent.insertBefore(node, before);
    }

    function restoreMoved() {
        while (moved.length) {
            const { node, parent, next } = moved.pop();
            if (!parent || !parent.isConnected) continue;
            parent.insertBefore(node, next && next.parentNode === parent ? next : null);
        }
    }

    // ---------------------------------------------------------------- styles

    function installStyle() {
        const style = el('style');
        style.id = `${P}-style`;
        const B = `body.${P}-on`;
        const C = `${B} .monster-card`;
        const T = `body.${P}-bt`;
        style.textContent = `
/* ---------- page chrome ---------- */
/* Quick repeated taps (−/+, select strips, chips) must not trigger Safari's double-tap zoom.
   manipulation still allows scrolling and pinch zoom. */
#${P}-sheet,#${P}-chips,#${P}-info,${B} .monster-container,${B} #batchAttackModal,${B} #batchLootModal{touch-action:manipulation;}
${B}{padding-bottom:calc(var(--${P}-sheet-h,0px) + 14px)!important;}
${B} #nav_fab,${B} #openQuickSetDrawerBtn,${B} #openBattleDrawerBtn,${B} #gcw_toggle{display:none!important;}
${B} #gcw_container{bottom:calc(var(--${P}-sheet-h,0px) + 8px)!important;}
${B}:not(.${P}-info-open) .${P}-fold{display:none!important;}
${B} .wave-title{font-size:18px!important;margin:0 auto 8px!important;}
${B} .batch-loot-card{padding:10px!important;gap:8px!important;margin-bottom:10px!important;}
${B} .bl-row-top{gap:8px!important;}
${B} .bl-left{display:flex!important;flex-wrap:wrap!important;gap:8px!important;}
${B} .bl-left button{min-height:40px;}
#${P}-info{display:block;margin:0 auto 10px;min-height:36px;padding:0 14px;border-radius:18px;
  border:1px solid rgba(255,255,255,.22);background:rgba(16,18,26,.92);color:#e6e9ff;
  font:600 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;}

/* ---------- type chips ---------- */
/* Pinned under the top bar while the list scrolls (0.5.0). Above everything inside a card (z 7), below every floating layer. */
#${P}-chips{position:sticky;top:var(--${P}-top-h,0px);z-index:20;background:rgba(13,15,21,.96);border-radius:0 0 12px 12px;
  display:flex;gap:6px;overflow-x:auto;padding:6px 6px;margin:0 0 6px;
  scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;}
#${P}-chips::-webkit-scrollbar{display:none;}
#${P}-chips[hidden]{display:none!important;}
/* Opaque: some waves (Grakthar Wave 3) have a busy patterned background behind the strip. */
#${P}-chips button{flex:none;min-height:36px;padding:0 12px;border-radius:18px;
  border:1px solid rgba(255,255,255,.22);background:rgba(16,18,26,.92);color:#e6e9ff;
  box-shadow:0 1px 4px rgba(0,0,0,.5);
  font:600 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;white-space:nowrap;cursor:pointer;}
#${P}-chips button[aria-pressed="true"]{background:#e6e9ff;border-color:#e6e9ff;color:#10121a;}
#${P}-chips button span{opacity:.7;margin-left:5px;font-variant-numeric:tabular-nums;}

/* ---------- rows ---------- */
${B} .monster-container{grid-template-columns:minmax(0,1fr)!important;gap:8px!important;justify-content:stretch!important;}
${C}{box-sizing:border-box!important;width:100%!important;max-width:none!important;justify-self:stretch!important;
  display:grid;grid-template-columns:52px minmax(0,1fr) auto; /* no !important: inline display:none (filters) must win */
  grid-template-areas:"thumb name timer" "thumb hp hpt" "thumb met act" "loot loot loot";
  column-gap:8px;row-gap:0;align-items:center;padding:8px 10px 8px 8px!important;text-align:left!important;
  transform:none!important;transition:none!important;}
${C}.${P}-sel{grid-template-columns:40px 52px minmax(0,1fr) auto;
  grid-template-areas:"sel thumb name timer" "sel thumb hp hpt" "sel thumb met act" "sel loot loot loot";}
${C} > *{grid-column:1/-1;margin-left:0!important;margin-right:0!important;min-width:0;}
${C} > img.monster-img{grid-area:thumb;width:52px!important;height:52px!important;max-width:none!important;
  object-fit:cover;margin:0!important;align-self:start;}
/* A tap on the row works the game's checkbox (0.5.0). cursor: iPhones send no tap for plain text to a listener on the page
   unless it looks clickable. The light is an inset shadow: it lies on the card's own background, under its contents. */
${C}.${P}-sel{cursor:pointer;-webkit-tap-highlight-color:transparent;}
${C}.${P}-sel:has(.pickMonster:checked){border-color:#4be08a!important;
  box-shadow:inset 0 0 0 100vmax rgba(0,255,140,.13),0 0 0 1px #4be08a!important;}
${C} > h3{grid-area:name;margin:0!important;font-size:14px!important;line-height:1.3!important;
  overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}
${C} > .monster-stats{display:none!important;}
/* Race: always shown, under the picture (landscape: on it). A little wider than the picture for "Divine Entity". */
${C} > .monster-race-line{grid-area:thumb;align-self:end;justify-self:center;display:block!important;max-width:66px!important;
  margin:55px -7px 0!important;padding:0!important;line-height:1!important;pointer-events:none;}
${C} > .monster-race-line .monster-race-tag{display:block!important;box-sizing:border-box;max-width:66px;margin:0!important;padding:2px 4px!important;
  font-size:9.5px!important;line-height:1.2!important;letter-spacing:-.01em!important;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${C} > .monster-race-line .monster-race-caption{display:none!important;}
${C} > .monster-select-row{display:contents!important;}
${C} .pickWrap{grid-area:sel;position:static!important;align-self:stretch;justify-self:stretch;
  display:flex!important;align-items:center;justify-content:center;min-height:44px;margin:0!important;
  padding:0!important;border-radius:10px!important;transform:none!important;}
${C} .pickWrap > span{display:none!important;}
${C} .pickWrap input[type=checkbox]{margin:0!important;}
${C} > .monster-select-row > .party-chip{grid-area:met;justify-self:start;margin:4px 0 0!important;}
html[data-vws-suite] ${C} > .monster-select-row > .party-chip{display:none!important;}
${C}:has(> .vws-slot-metrics) > .monster-select-row > .party-chip{display:none!important;}
${C} > .hp-bar{grid-area:hp;height:8px!important;margin:4px 0 0!important;align-self:center;}
${C} > .${P}-hp{grid-area:hpt;justify-self:end;margin-top:4px!important;font:600 11px/1.2 system-ui,-apple-system,sans-serif;
  opacity:.85;white-space:nowrap;font-variant-numeric:tabular-nums;}
${C} > .${P}-act{grid-area:act;justify-self:end;align-self:end;display:flex!important;gap:6px;
  margin:4px 0 0!important;flex-wrap:nowrap;justify-content:flex-end;}
${C} > .${P}-act .join-btn,${C} > .${P}-act .continue-btn,${C} > .${P}-act button,
${C} > .${P}-act.join-btn,${C} > .${P}-act.continue-btn{margin:0!important;padding:7px 10px!important;
  font-size:13px!important;line-height:1.2!important;min-height:34px;white-space:nowrap;box-sizing:border-box;}
${C} > .${P}-act a{text-decoration:none;}
${C} > .${P}-act .continue-btn,${C} > .${P}-act-join > button.join-btn{font-size:0!important;}
${C} > .${P}-act .continue-btn::after{content:'Continue';font-size:13px;}
${C} > .${P}-act-join > button.join-btn::after{content:'Join';font-size:13px;}
${C} > .${P}-dt{grid-area:timer;justify-self:end;margin:0!important;}
${C} > .${P}-dt .death-timer,${C} > .death-timer.${P}-dt{padding:2px 6px!important;font-size:11px!important;gap:4px!important;}
${C} > .stack-badge{grid-column:auto;top:2px!important;right:2px!important;padding:2px 6px!important;font-size:10px!important;}
${C} > .${P}-lx{position:absolute;top:4px;left:4px;z-index:7;padding:2px 6px;border-radius:9px;
  background:rgba(0,0,0,.78);border:1px solid rgba(255,255,255,.5);color:#fff;
  font:700 11px/1.2 system-ui,-apple-system,sans-serif;pointer-events:none;}
@media (hover:none){${C}:hover{transform:none!important;}}
/* Dead monster: Claim (Active Wave Suite) beside View (0.5.0). Once the slot has a message (result, error) it takes a line of its own. */
${C}:has(> .vws-slot-claim > .vws-claim-btn):not(:has(> .vws-slot-claim > .vws-claim-msg)){grid-template-columns:52px minmax(0,1fr) auto auto;
  grid-template-areas:"thumb name timer timer" "thumb hp hpt hpt" "thumb met claim act";}
${C}:not(:has(> .vws-slot-claim > .vws-claim-msg)) > .vws-slot-claim:has(> .vws-claim-btn){grid-area:claim;align-self:end;margin:4px 0 0!important;}
${C}:has(> .vws-slot-claim) > .${P}-act{text-decoration:none!important;}
${C}:has(> .vws-slot-claim) > .${P}-act button,${C} > .vws-slot-claim .vws-claim-btn{min-height:40px!important;padding:7px 10px!important;font-size:13px!important;line-height:1.2!important;white-space:nowrap;}
${C}:has(> .vws-slot-claim) > .vws-slot.vws-slot-metrics.is-dead{flex-wrap:wrap!important;row-gap:3px!important;align-self:center;}

/* Active Wave Suite slots (contract in the suite header) */
${C} > .vws-slot.vws-slot-timer{grid-area:timer;position:static!important;left:auto!important;top:auto!important;
  transform:none!important;justify-self:end;max-width:none!important;z-index:auto!important;
  padding:2px 6px!important;font-size:11px!important;}
${C} > .vws-slot.vws-slot-metrics,${C} > .vws-slot.vws-slot-metrics.is-dead{grid-area:met;position:static!important;
  top:auto!important;right:auto!important;flex-direction:row!important;flex-wrap:nowrap!important;
  align-items:center!important;gap:4px!important;margin:4px 0 0!important;max-width:none!important;z-index:auto!important;}
${C} > .vws-slot.vws-slot-metrics > span{flex:0 1 auto!important;min-width:0!important;padding:2px 5px!important;
  font-size:10px!important;text-align:left!important;box-shadow:none!important;}
${C} > .vws-slot.vws-slot-loot{grid-area:loot;display:flex!important;flex-wrap:wrap!important;align-items:center!important;
  gap:4px!important;margin:5px 0 0!important;padding:3px 5px!important;}
${C} > .vws-slot-loot .vws-loot-head{margin:0!important;gap:4px!important;}
${C} > .vws-slot-loot .vws-loot-label{display:none!important;}
${C} > .vws-slot-loot .vws-loot-items{gap:3px!important;}
${C} > .vws-slot-loot .vws-item{width:26px!important;height:26px!important;}
${C} > .vws-slot-loot .vws-detail,${C} > .vws-slot-loot .vws-note{flex:1 1 100%!important;margin-top:2px!important;}

/* ---------- bottom sheet ---------- */
#${P}-sheet{position:fixed;left:0;right:0;bottom:0;z-index:9990;box-sizing:border-box;display:flex;flex-direction:column;
  max-height:78vh;max-height:78dvh;padding:0 10px max(8px,env(safe-area-inset-bottom));
  background:rgba(13,15,21,.97);border-top:1px solid rgba(255,255,255,.16);border-radius:14px 14px 0 0;
  box-shadow:0 -8px 24px rgba(0,0,0,.55);color:#e6e9ff;
  font:13px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-text-size-adjust:100%;}
#${P}-sheet *{box-sizing:border-box;}
#${P}-sheet [hidden]{display:none!important;}
.${P}-grab{display:block;width:100%;height:16px;margin:0;padding:0;border:0;background:none;cursor:pointer;flex:none;}
.${P}-grab::before{content:'';display:block;width:40px;height:4px;margin:6px auto;border-radius:2px;background:rgba(255,255,255,.3);}
.${P}-head{display:flex;align-items:center;gap:8px;min-height:44px;flex:none;}
.${P}-hbtn{position:relative;flex:none;min-width:44px;height:40px;padding:0 10px;border-radius:10px;
  border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;
  font:600 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;}
.${P}-hbtn.${P}-icon{font-size:19px;}
.${P}-hbtn.${P}-dot::after{content:'';position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:#e74c3c;}
.${P}-title{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;}
.${P}-title b,.${P}-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.${P}-title b{font-size:13px;}
.${P}-sub{font-size:12px;opacity:.8;font-variant-numeric:tabular-nums;}
.${P}-pop{display:flex;gap:8px;padding:6px 0 2px;flex:none;}
.${P}-pop button{flex:1 1 0;min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.18);
  background:rgba(255,255,255,.07);color:inherit;font:600 13px/1.1 system-ui,-apple-system,sans-serif;cursor:pointer;}
.${P}-body{min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-top:4px;}

/* attack mode: the game's Wave Multi Targets panel */
#${P}-sheet #waveQolPanel{max-width:none!important;margin:0!important;padding:0!important;border:0!important;
  background:none!important;box-shadow:none!important;gap:4px!important;}
#${P}-sheet .qol-top{gap:6px!important;}
#${P}-sheet .qol-title{display:none!important;}
/* Collapsed: only Select visible / Clear. Expanded adds Joined / Unjoined / CAP. The type dropdown stays
   in the DOM (the chips drive it) but is hidden: the chips replace it. */
#${P}-sheet .qol-filters{display:flex!important;flex-wrap:wrap!important;gap:2px 14px!important;align-items:center!important;
  padding:0!important;margin:0!important;}
#${P}-sheet .qol-filters .select-wrap{display:none!important;}
#${P}-sheet:not([data-open="1"]) .qol-filters > :not(.qol-select-actions){display:none!important;}
#${P}-sheet .qol-filters label{min-height:36px;display:inline-flex!important;align-items:center;gap:6px;}
#${P}-sheet .qol-select-actions{display:flex!important;gap:6px!important;flex:1 1 100%!important;order:9;}
#${P}-sheet .qol-select-actions .btn{flex:1 1 0;min-height:34px!important;height:34px;margin:0!important;
  padding:0 8px!important;font-size:13px!important;line-height:1!important;}
#${P}-sheet #vws-warning{margin:0!important;}
#${P}-sheet .qol-attacks{display:grid!important;grid-template-columns:repeat(var(--${P}-qn,5),minmax(0,1fr))!important;
  gap:6px!important;margin:0!important;}
#${P}-sheet .qol-attacks::before{display:none!important;}
/* Shorter sheet (0.5.0): the timing bar is one line; its second line only with a selection (that is when it can warn). */
#${P}-sheet #vws-warning{padding-top:4px!important;padding-bottom:4px!important;}
${B}:not(:has(.pickMonster:checked)) #${P}-sheet #vws-warning .vws-w-detail{display:none!important;}
#${P}-sheet .btnQuickJoinAttack{min-height:46px!important;width:auto!important;margin:0!important;
  padding:0!important;font-size:0!important;}
#${P}-sheet .btnQuickJoinAttack::after{content:attr(data-stam);font-size:16px;font-weight:700;}
/* The game's status/progress line is shown in the sheet head instead (see updateSub). */
#${P}-sheet #batchAttackStatus{display:none!important;}
.${P}-sub.${P}-busy{opacity:1;font-weight:700;}

/* loot mode: the game's Loot X row */
#${P}-sheet .bl-row-bottom{background:none!important;border:0!important;box-shadow:none!important;
  padding:0 0 2px!important;gap:6px!important;margin:0!important;}
#${P}-sheet .bl-lootline,#${P}-sheet .bl-loot-chunk{gap:6px!important;align-items:center!important;}
#${P}-sheet #lootCount{width:64px!important;min-height:40px;font-size:16px!important;text-align:center;}
#${P}-sheet #btnLootX{min-height:44px;}
#${P}-sheet #vws-lootx{margin:0!important;}
.${P}-step{width:40px;height:40px;flex:none;border-radius:10px;border:1px solid rgba(255,255,255,.2);
  background:rgba(255,255,255,.08);color:inherit;font:700 18px/1 system-ui,sans-serif;cursor:pointer;}

/* filter mode (below LV 200) */
.${P}-own{display:flex;flex-wrap:wrap;gap:6px 16px;padding:2px 0 6px;}
#${P}-sheet:not([data-open="1"]) .${P}-own{display:none;}
.${P}-own label{display:inline-flex;align-items:center;gap:6px;min-height:40px;}
.${P}-own input{width:20px;height:20px;margin:0;}
.${P}-own p{flex:1 1 100%;margin:0;font-size:11px;opacity:.7;}

/* ---------- results popups ---------- */
${B} #batchAttackModal,${B} #batchLootModal{z-index:10060!important;padding:10px!important;box-sizing:border-box!important;}
${B} #batchAttackModal .blm-box,${B} #batchLootModal .blm-box{width:100%!important;max-width:none!important;
  max-height:86vh!important;max-height:86dvh!important;overflow:hidden!important;display:flex!important;
  flex-direction:column!important;padding:14px!important;box-sizing:border-box!important;}
${B} .blm-box .blm-head{flex:none;font-size:16px!important;margin:0 0 6px!important;}
${B} .blm-box .blm-note,${B} .blm-box .blm-summary{flex:none;margin:0 0 6px!important;}
${B} #bamList,${B} #batchLootItems{flex:1 1 auto!important;min-height:0!important;overflow:auto!important;
  -webkit-overflow-scrolling:touch;overscroll-behavior:contain;margin-top:4px!important;}
${B} .blm-box .blm-actions{flex:none;display:flex!important;gap:8px!important;margin-top:10px!important;}
${B} .blm-box .blm-actions button{flex:1 1 0;min-height:44px;}
${B} .${P}-rname{font-weight:400;opacity:.8;}

/* ---------- top bar (every page) ---------- */
html.${P}-phone .gtb-left{overflow-x:auto!important;overflow-y:hidden!important;flex-wrap:nowrap!important;
  justify-content:flex-start!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;
  overscroll-behavior-x:contain;padding-right:6px;min-width:0;
  -webkit-mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);
  mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);}
html.${P}-phone .gtb-left.${P}-end{-webkit-mask-image:none;mask-image:none;}
html.${P}-phone .gtb-left::-webkit-scrollbar{display:none;}
html.${P}-phone .gtb-left > *{flex:0 0 auto!important;}
html.${P}-phone .gtb-left .gtb-label{display:inline!important;}
html.${P}-phone .gtb-right > a.gtb-mail-notice.${P}-mail{position:static!important;flex:0 0 auto;align-self:center;
  gap:4px!important;padding:6px 8px!important;font-size:0!important;line-height:1!important;touch-action:manipulation;}
html.${P}-phone a.gtb-mail-notice.${P}-mail > span[aria-hidden]{font-size:15px;}
html.${P}-phone a.gtb-mail-notice.${P}-mail::after{content:attr(data-vmi-count);font-size:13px;font-weight:800;}
/* LV / EXP row (0.3.4): mail chip and LV take their own width, the EXP block takes the rest of the row
   (flex 1 1 0%) and its numbers shrink with the screen instead of running past the right edge. */
html.${P}-phone .game-topbar{max-width:100vw!important;}
html.${P}-phone .gtb-inner{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;}
html.${P}-phone .gtb-right{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;width:100%!important;
  max-width:100%!important;min-width:0!important;box-sizing:border-box!important;gap:6px!important;}
html.${P}-phone .gtb-right > .gtb-level{flex:0 0 auto!important;}
html.${P}-phone .gtb-right > .gtb-exp{flex:1 1 0%!important;width:auto!important;min-width:0!important;max-width:100%!important;}
html.${P}-phone .gtb-exp-top{gap:6px;min-width:0;font-size:clamp(10px,2.9vw,12px)!important;}
html.${P}-phone .gtb-exp-top > span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
html.${P}-phone .gtb-exp-top > span:first-child{flex:0 0 auto;}
html.${P}-phone .gtb-exp-top > span:last-child{flex:0 1 auto;min-width:0;font-variant-numeric:tabular-nums;}
/* Pages with something wider than the screen could be pushed sideways, which slid the right end of the
   top bar (the EXP numbers) off the screen. Phones only: clip sideways overflow at the page edge. */
html.${P}-phone{overflow-x:hidden;}
@supports (overflow:clip){html.${P}-phone,html.${P}-phone body{overflow-x:clip!important;}}
/* Page scrollbar (0.3.5): the game styles a solid one that sits over the right edge (EXP numbers). Hidden on
   phones; #vmi-scroll, a thin glowing marker with no track, shows where you are on the page. */
html.${P}-phone{scrollbar-width:none;}
html.${P}-phone::-webkit-scrollbar,html.${P}-phone body::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;background:transparent!important;}
#${P}-scroll{position:fixed;right:2px;top:0;width:4px;height:40px;border-radius:3px;z-index:9998;pointer-events:none;
  background:rgba(255,255,255,.92);box-shadow:0 0 5px 1px rgba(170,205,255,.9),0 0 14px 2px rgba(120,170,255,.55);
  opacity:.5;transition:opacity .35s;will-change:transform;}
#${P}-scroll.${P}-active{opacity:1;transition:opacity .1s;}
#${P}-scroll[hidden]{display:none!important;}
/* Closed drawers (0.3.6): the game parks #qsDrawer at right:-280px, but it is 260px + 32px padding + border
   = ~293px wide, so 13px stayed on screen as a dark full-height strip above the top bar (z 10002), covering
   the EXP numbers and the right edge of every page. Park closed drawers fully off screen; open ones are untouched. */
html.${P}-phone body:not(.qsdrawer-open) #qsDrawer{right:calc(-100vw - 40px)!important;}
html.${P}-phone body:not(.drawer-open) #battleDrawer{right:calc(-100vw - 40px)!important;}
/* Side menu (0.4.19): while #sideDrawer is open (html.vmi-menu, set from its data-open), the page behind it can't
   scroll; the menu's link list keeps its scroll to itself (no chaining into the page at its ends). */
html.${P}-menu,html.${P}-menu body{overflow:hidden!important;}
html.${P}-phone #sideDrawer .side-nav,html.${P}-phone .side-drawer .side-nav{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}

/* ---------- other pages (0.3.4): long text and sections ---------- */
/* Long text: 3 lines and a fade, More / Less button under it (tapping the text opens it too). */
html.${P}-phone .${P}-wall:not(.${P}-wall-open){max-height:var(--${P}-wall-h,4.2em)!important;overflow:hidden!important;
  -webkit-mask-image:linear-gradient(to bottom,#000 40%,transparent);mask-image:linear-gradient(to bottom,#000 40%,transparent);
  cursor:pointer;}
html.${P}-phone button.${P}-more{display:block!important;width:auto!important;min-width:0!important;min-height:32px!important;
  margin:4px 0 8px!important;padding:6px 14px!important;border-radius:999px!important;border:1px solid rgba(255,255,255,.18)!important;
  background:rgba(255,255,255,.07)!important;color:#cfd4ff!important;box-shadow:none!important;filter:none!important;
  font:600 12px/1 system-ui,-apple-system,'Segoe UI',sans-serif!important;letter-spacing:0!important;text-transform:none!important;
  touch-action:manipulation;cursor:pointer;}
/* Sections: tap the heading to fold or open. Folded = the box is clipped just under its heading. */
html.${P}-phone .${P}-sec-fold{max-height:var(--${P}-sec-h,48px)!important;overflow:hidden!important;}
html.${P}-phone .${P}-sec-fold > *{flex-shrink:0!important;}
html.${P}-phone .${P}-sec-fold > .${P}-sec-below{visibility:hidden!important;}
html.${P}-phone .${P}-sec-head{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
html.${P}-phone .${P}-sec-ind{display:inline-block;margin-left:8px;font-size:.75em;line-height:1;opacity:.7;
  vertical-align:middle;font-weight:700;text-decoration:none;pointer-events:none;}
html.${P}-phone .${P}-sec-ind::before{content:"▾";}
html.${P}-phone .${P}-sec-fold .${P}-sec-ind::before{content:"▸";}

/* ---------- home page, game_dash.php (0.4.2) ---------- */
/* Gem shop promos (.ny-gems-shop: Black Friday "Midnight Vault" and the other seasonal shops): one line per tier,
   tap it to show the game's own bonus lines and buy buttons. Nothing here is ever clicked by the script. */
body.${P}-dash .ny-gems-shop .vault-sigil,body.${P}-dash .ny-gems-shop .vault-stamp{display:none!important;}
body.${P}-dash .ny-gems-shop .ny-shop-header{display:block!important;margin:6px 0 10px!important;}
body.${P}-dash .ny-gems-shop .ny-shop-text h2{font-size:24px!important;line-height:1.1!important;margin:2px 0!important;letter-spacing:0!important;}
body.${P}-dash .ny-gems-shop .ny-subtext{margin:2px 0 0!important;font-size:12px!important;}
body.${P}-dash .ny-gems-shop .ny-packs-grid{display:flex!important;flex-direction:column!important;gap:6px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto 16px;align-items:center;
  column-gap:10px;row-gap:8px;min-height:0!important;padding:10px 12px!important;cursor:pointer;transform:none!important;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;}
body.${P}-dash .ny-gems-shop .ny-pack-card::after{content:"▸";grid-column:3;grid-row:1;font-size:13px;opacity:.75;text-align:right;}
body.${P}-dash .ny-gems-shop .ny-pack-card.${P}-open::after{content:"▾";}
body.${P}-dash .ny-gems-shop .ny-pack-ribbon{position:static!important;grid-column:1;grid-row:1;padding:0!important;margin:0!important;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block!important;}
body.${P}-dash .ny-gems-shop .ny-pack-meta{grid-column:2;grid-row:1;display:flex!important;align-items:baseline;gap:10px!important;
  margin:0!important;white-space:nowrap;}
body.${P}-dash .ny-gems-shop .ny-pack-gems{font-size:15px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-price{font-size:15px!important;}
body.${P}-dash .ny-gems-shop .ny-pack-card > :not(.ny-pack-ribbon):not(.ny-pack-meta){grid-column:1/-1;}
body.${P}-dash .ny-gems-shop .ny-pack-card:not(.${P}-open) > :not(.ny-pack-ribbon):not(.ny-pack-meta){display:none!important;}
body.${P}-dash .ny-gems-shop .ny-shop-foot{margin-top:8px!important;}
body.${P}-dash .ny-gems-shop .ny-tiny{font-size:11px!important;}
/* Core Activities: one row per activity, a 64px picture and the title; the whole row is the game's link. */
body.${P}-dash .hero-grid{display:flex!important;flex-direction:column!important;gap:6px!important;}
body.${P}-dash .hero-grid .event-card{width:100%!important;max-width:none!important;margin:0!important;display:grid!important;
  grid-template-columns:64px minmax(0,1fr);align-items:center;min-height:0!important;overflow:hidden;}
body.${P}-dash .hero-grid .event-media{width:64px!important;height:64px!important;min-height:0!important;aspect-ratio:auto!important;}
body.${P}-dash .hero-grid .event-media img{width:64px!important;height:64px!important;object-fit:cover!important;}
body.${P}-dash .hero-grid .event-badge{font-size:9px!important;padding:1px 4px!important;top:3px!important;left:3px!important;right:auto!important;}
body.${P}-dash .hero-grid .event-body{padding:6px 10px!important;min-width:0;}
body.${P}-dash .hero-grid .event-title{font-size:15px!important;margin:0!important;line-height:1.25!important;}
body.${P}-dash .hero-grid .event-body > div{font-size:12px!important;margin:2px 0 0!important;line-height:1.3!important;}
body.${P}-dash .hero-grid .event-body > div span[style*="block"]{display:inline!important;margin:0 0 0 4px!important;}
body.${P}-dash .hero-grid .event-cta{display:none!important;}
body.${P}-dash .hero-header{margin-bottom:8px!important;}
/* Game Menu: small icons, 4 per row, name under each (the game's own links). */
body.${P}-dash .gates-flex{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px!important;}
body.${P}-dash .gates-flex > a.gate-link{display:block;min-width:0;}
body.${P}-dash .gates-flex .gate-card{width:auto!important;margin:0!important;border-radius:10px!important;transform:none!important;}
body.${P}-dash .gates-flex .gate-card img{aspect-ratio:1/1;width:100%!important;height:auto!important;}
body.${P}-dash .gates-flex .gate-card-name{padding:4px 2px 6px!important;font-size:11px!important;line-height:1.2!important;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:calc(2.4em + 10px);}

/* ---------- All Gates, gates.php (0.4.6) ---------- */
/* One row per gate: 72px picture (ACTIVE badge on it), name and recommended level; the whole row is the game's link. */
body.${P}-gates .back-row{margin:10px auto 0!important;padding:0 12px!important;}
body.${P}-gates .back-btn{padding:6px 12px!important;font-size:13px!important;}
body.${P}-gates .container{padding:10px 12px!important;}
body.${P}-gates .container > h1{font-size:22px!important;margin:0 0 4px!important;}
body.${P}-gates .container > .sub{font-size:12px!important;line-height:1.35!important;margin:0 0 10px!important;}
body.${P}-gates .grid{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;gap:8px!important;}
body.${P}-gates .gate-card{width:100%!important;max-width:none!important;display:grid!important;
  grid-template-columns:72px minmax(0,1fr) 18px;align-items:center;column-gap:12px;border-radius:12px!important;
  transform:none!important;-webkit-tap-highlight-color:transparent;}
body.${P}-gates .gate-card::after{content:"\\203A";font-size:24px;line-height:1;opacity:.6;justify-self:end;padding-right:8px;}
body.${P}-gates .gate-card .media{width:72px!important;height:72px!important;aspect-ratio:auto!important;}
body.${P}-gates .gate-card .badge{top:3px!important;left:3px!important;padding:1px 5px!important;font-size:9px!important;letter-spacing:0!important;}
body.${P}-gates .gate-card .body{padding:8px 0!important;min-width:0;}
body.${P}-gates .gate-card .title{font-size:17px!important;margin:0 0 4px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-gates .gate-card .meta{margin:0!important;}
body.${P}-gates .gate-card .pill{font-size:11px!important;padding:3px 8px!important;}
body.${P}-gates .gate-card .cta{display:none!important;}

/* ---------- every other page (0.4.21): the same compact scale as the home, gates and guild pages ---------- */
/* Pages without a layout of their own (inventory, pets, shops, …): page title 22px, tighter panels. The page's own
   "Back to …" button is hidden while the bottom bar's ↩ chip does the same (it clicks this very link). */
body.${P}-pg h1{font-size:22px!important;line-height:1.2!important;margin:0 0 6px!important;letter-spacing:0!important;}
body.${P}-pg .panel{padding:10px 12px!important;margin:8px 0!important;}
body.${P}-pg.${P}-dk .${P}-pg-back{display:none!important;}

/* Collections and Achievements: one short row per card: name and count, a thin bar, reward and button. A tap on the
   row opens the needed items / the description. Claimed ones are dimmed, claimable ones get a gold edge. */
/* The game leaves 0 on the left and 20px on the right of the page here. */
body.${P}-cards{padding-left:8px!important;padding-right:8px!important;}
body.${P}-cards .wrap > br{display:none;}
body.${P}-cards .notice{padding:6px 10px!important;margin:4px 0 8px!important;font-size:12px;line-height:1.4;}
body.${P}-cards .panel > .desc{font-size:12px!important;line-height:1.4!important;margin:0 0 8px!important;}
body.${P}-cards .gate-menu{gap:6px!important;margin:6px 0 8px!important;padding:2px 1px!important;scrollbar-width:none!important;}
body.${P}-cards .gate-menu::-webkit-scrollbar{display:none;}
body.${P}-cards .gate-tab{min-height:36px!important;padding:0 10px!important;gap:6px!important;font-size:13px;}
body.${P}-cards .gate-count{font-size:11px!important;padding:1px 5px!important;min-width:0!important;}
body.${P}-cards .gate-selection{margin:0 0 6px!important;font-size:12px!important;}
body.${P}-cards .grid{gap:6px!important;}
body.${P}-cards .${P}-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;align-content:start;
  column-gap:10px!important;row-gap:4px!important;padding:8px 10px!important;border-radius:10px!important;cursor:pointer;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;}
body.${P}-cards .${P}-card > .title{grid-column:1;grid-row:1;font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-cards .${P}-card > .title::before{content:"▸";display:inline-block;width:14px;font-size:11px;opacity:.6;}
body.${P}-cards .${P}-card.${P}-open > .title::before{content:"▾";}
body.${P}-cards .${P}-card.${P}-open > .title{white-space:normal;}
body.${P}-cards .${P}-card > .row:has(+ .bar){grid-column:2;grid-row:1;margin:0!important;gap:8px!important;font-size:12px;
  font-variant-numeric:tabular-nums;white-space:nowrap;}
body.${P}-cards .${P}-card > .row[data-vmi-min]::before{content:"≥ " attr(data-vmi-min) " dmg";color:#9295ac;}
body.${P}-cards .${P}-card > .bar{grid-column:1/-1;grid-row:2;height:4px!important;}
body.${P}-cards .${P}-card > .bar + .row{grid-column:1/-1;grid-row:3;margin:0!important;}
body.${P}-cards .${P}-card > .bar + .row > :first-child{min-width:0;font-size:12px!important;line-height:1.35!important;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;}
body.${P}-cards .${P}-card.${P}-open > .bar + .row > :first-child{white-space:normal;}
body.${P}-cards .${P}-card .btn{flex:none;min-height:36px;padding:5px 14px!important;font-size:13px;}
body.${P}-cards .${P}-card .btn[disabled]{min-height:0;padding:2px 8px!important;font-size:11px;}
body.${P}-cards .${P}-card:has(.claim-btn:not([disabled])){border-color:#ffd369!important;}
body.${P}-cards .${P}-card.${P}-done{opacity:.6;}
body.${P}-cards .${P}-card.${P}-done.${P}-open{opacity:1;}
body.${P}-cards .${P}-card > .desc,body.${P}-cards .${P}-card > .req-list{grid-column:1/-1;grid-row:4;font-size:12px!important;line-height:1.4!important;}
body.${P}-cards .${P}-card:not(.${P}-open) > .desc,body.${P}-cards .${P}-card:not(.${P}-open) > .req-list{display:none!important;}
body.${P}-cards .req-list{gap:4px!important;}
body.${P}-cards .req-item{padding:4px 8px 4px 4px!important;gap:8px!important;border-radius:8px!important;}
body.${P}-cards .req-img{width:32px!important;height:32px!important;border-radius:6px!important;}
body.${P}-cards .req-item > div{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;column-gap:8px;}

/* Stats (stats.php, "Attributes"): plain compact cards; each attribute on one line with its buttons. */
body.${P}-stats .attributes{padding:10px 12px!important;font-size:13px;}
body.${P}-stats .attributes-header{margin-bottom:8px!important;align-items:center!important;}
body.${P}-stats .attributes-header :is(.eyebrow,.muted),body.${P}-stats :is(.section-heading,.loadout-header) .eyebrow{display:none!important;}
body.${P}-stats .attributes h1{margin:0!important;}
body.${P}-stats .attributes h2{font-size:17px!important;margin:0!important;}
body.${P}-stats .attributes h3{font-size:14px!important;}
body.${P}-stats .attributes .small{font-size:11px;line-height:1.45;}
body.${P}-stats :is(.growth-grid,.breakdown-grid,.loadout-grid){gap:8px!important;}
body.${P}-stats .attributes .stat-card{padding:10px 12px!important;}
body.${P}-stats .pool-heading{margin:4px 0 8px!important;flex-wrap:nowrap!important;}
body.${P}-stats .hero-number{font-size:26px!important;margin-bottom:2px!important;}
body.${P}-stats .attributes .pool-ring{width:72px!important;height:72px!important;margin:0!important;}
body.${P}-stats .pool-ring::before{inset:7px!important;}
body.${P}-stats .pool-ring strong{font-size:13px!important;}
body.${P}-stats .pool-ring span{font-size:8px!important;}
body.${P}-stats .core-chips{gap:6px!important;}
body.${P}-stats .core-chips > div{display:flex;justify-content:space-between;align-items:baseline;padding:5px 8px!important;}
body.${P}-stats .core-chips strong{font-size:13px!important;}
body.${P}-stats .points-pill{font-size:15px!important;padding:1px 10px!important;}
body.${P}-stats .allocation-card > .card-title + .muted{display:none!important;}
body.${P}-stats .attributes .allocation-row{display:grid!important;grid-template-columns:78px minmax(0,1fr);align-items:center!important;gap:8px!important;padding:6px 0!important;}
body.${P}-stats .allocation-row > div:first-child{display:grid!important;grid-template-columns:7px minmax(0,1fr);column-gap:6px!important;row-gap:0!important;}
body.${P}-stats .allocation-row .row-value{grid-column:2;margin:0!important;}
body.${P}-stats .attributes .allocation-controls{grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.3fr)!important;gap:4px!important;}
body.${P}-stats .attributes .allocation-controls .allocate{min-height:40px!important;min-width:0!important;padding:4px 2px!important;font-size:11px!important;}
body.${P}-stats .allocation-feedback{min-height:0!important;padding-top:4px!important;}
body.${P}-stats .section-heading{margin:14px 0 6px!important;text-align:left!important;}
body.${P}-stats .card-label{margin-bottom:4px!important;}
body.${P}-stats .section-number{font-size:20px!important;margin-bottom:2px!important;}
body.${P}-stats .metric-list{margin-top:6px!important;}
body.${P}-stats .metric-list > div{padding:3px 0!important;}
body.${P}-stats .permanent-relic-bonuses{margin-top:8px!important;padding-top:8px!important;}
body.${P}-stats .distribution{margin-top:8px!important;}
body.${P}-stats .meter{margin-top:3px!important;}
body.${P}-stats .distribution small{margin-top:1px!important;}
body.${P}-stats .hp-content{flex-direction:row!important;margin:6px 0!important;gap:16px!important;}
body.${P}-stats .hp-ring{width:88px!important;height:88px!important;}
body.${P}-stats .hp-ring::before{inset:8px!important;}
body.${P}-stats .hp-ring strong{font-size:12px!important;}
body.${P}-stats .hp-legend{max-width:none!important;}
body.${P}-stats .hp-legend > div{margin:3px 0!important;}
body.${P}-stats .hp-legend small{display:inline!important;margin-left:6px;}
body.${P}-stats .attributes .class-analysis{margin-top:8px!important;}
body.${P}-stats .attributes .passive-text{margin-top:4px!important;line-height:1.45!important;}
body.${P}-stats .class-core-grid{grid-template-columns:1fr 1fr!important;gap:6px!important;margin:8px 0!important;}
body.${P}-stats .class-core-grid > div{padding:6px 8px!important;}
body.${P}-stats .class-core-grid strong{font-size:12px!important;}
body.${P}-stats .loadout-section{margin-top:12px!important;padding-top:10px!important;}
body.${P}-stats .loadout-header{align-items:center!important;flex-wrap:nowrap!important;gap:8px!important;}
body.${P}-stats .loadout-header .button{min-height:36px!important;padding:5px 10px!important;font-size:11px!important;}
body.${P}-stats .loadout-note{margin:6px 0 8px!important;}
body.${P}-stats .loadout-card{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;align-items:baseline;}
body.${P}-stats .loadout-card > *{grid-column:1/-1;}
body.${P}-stats .loadout-card > h3{grid-column:1;grid-row:1;text-align:left!important;}
body.${P}-stats .loadout-card > .set-number{grid-column:2;grid-row:1;margin:0!important;font-size:18px!important;}
body.${P}-stats .loadout-card > h3 + .muted{grid-column:1;grid-row:2;text-align:left!important;}
body.${P}-stats .loadout-card > .set-number + .muted{grid-column:2;grid-row:2;}
body.${P}-stats .loadout-card > :is(.set-number,.set-number + .muted){text-align:right!important;}
body.${P}-stats .loadout-meter{margin-top:6px!important;height:6px!important;}
body.${P}-stats .loadout-card > .metric-list{display:grid;grid-template-columns:1fr 1fr;column-gap:16px;margin-top:2px!important;}
body.${P}-stats .loadout-card > .metric-list > div{font-size:11px;}
body.${P}-stats :is(.loadout-details,.pet-details){margin-top:6px!important;padding-top:8px!important;}
body.${P}-stats .loadout-details :is(th,td){padding:4px 3px!important;}
body.${P}-stats .loadout-details table{margin-top:6px!important;}
body.${P}-stats .attributes .pet-set h3{text-align:left!important;}
body.${P}-stats .combined-stat{margin-top:4px!important;padding-top:5px!important;}
body.${P}-stats .attributes .source-button{margin-top:6px!important;min-height:36px!important;padding:5px 10px!important;}
body.${P}-stats .attributes .set-rule{margin-top:6px!important;}
body.${P}-stats .attributes .pet-entry{margin-top:8px!important;padding-top:8px!important;}
body.${P}-stats .pet-identity img{width:40px!important;height:40px!important;}
body.${P}-stats .attributes .pet-numbers{margin-top:4px!important;}
body.${P}-stats .attributes .stats-dialog{padding:14px!important;}
body.${P}-stats .attributes .dialog-heading h2{font-size:18px!important;}

/* Creative contest (creative_contest.php): short cover, two ads per row. */
body.${P}-contest .wrap > .bar{padding:6px 0!important;}
body.${P}-contest .coverart{height:64px!important;}
body.${P}-contest .intro{padding:10px 12px!important;}
body.${P}-contest .intro h1{font-size:22px!important;letter-spacing:0!important;margin:4px 0!important;}
body.${P}-contest .intro p{font-size:12px!important;line-height:1.45!important;margin:4px 0!important;}
body.${P}-contest .intro .label{margin-top:6px!important;}
body.${P}-contest nav{margin:4px 0 10px!important;}
body.${P}-contest h2{font-size:18px!important;margin:2px 0 8px!important;}
body.${P}-contest h3{font-size:15px!important;margin:2px 0 6px!important;}
body.${P}-contest .entry-heading{margin-bottom:8px!important;gap:6px 12px!important;}
body.${P}-contest :is(.sheet,.proof,.phase){padding:12px!important;}
body.${P}-contest .tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;}
body.${P}-contest .tile .copy{padding:6px 8px!important;column-gap:6px!important;}
body.${P}-contest .tile .copy small{font-size:9px!important;letter-spacing:.04em!important;}
body.${P}-contest .tile .copy h3{font-size:12px!important;line-height:1.25!important;margin:2px 0 0!important;display:-webkit-box;-webkit-line-clamp:2;
  -webkit-box-orient:vertical;overflow:hidden;}
body.${P}-contest .poster span{font-size:10px!important;padding:2px 6px!important;bottom:4px!important;left:4px!important;}
body.${P}-contest .empty{padding:20px 12px!important;}
body.${P}-contest #tiers .ec-ranking-board{padding:10px!important;}
body.${P}-contest #tiers .ec-reward-range{padding:5px 0!important;}
body.${P}-contest #tiers .ec-reward-item img{width:36px!important;height:36px!important;}

/* Olympus map (olympus.php): the map is the game's; its shop, stable, forge and domain popups are compact. */
body.${P}-oly .modal{padding:12px!important;border-radius:14px!important;}
body.${P}-oly .modal h2{font-size:18px!important;margin:0 0 4px!important;}
body.${P}-oly .modal p,body.${P}-oly .brontes-forge-intro{font-size:13px;line-height:1.4!important;margin:4px 0 8px!important;}
body.${P}-oly .modal .eyebrow{font-size:9px!important;padding:3px 8px!important;}
body.${P}-oly .modal-actions{margin-top:10px!important;}
body.${P}-oly .damon-shop-head{margin-bottom:6px!important;}
body.${P}-oly .damon-shop-balance{padding:4px 10px!important;font-size:13px;margin-top:4px!important;}
body.${P}-oly .damon-shop-grid{gap:6px!important;margin-top:6px!important;}
body.${P}-oly .damon-item-card{grid-template-columns:48px minmax(0,1fr)!important;gap:10px!important;padding:8px!important;border-radius:12px!important;}
body.${P}-oly .damon-item-img{width:48px!important;height:48px!important;border-radius:10px!important;}
body.${P}-oly .damon-item-meta{font-size:12px!important;margin-top:2px!important;}
body.${P}-oly .damon-buy-row{margin-top:6px!important;}
body.${P}-oly .${P}-max{min-height:38px;margin:0;padding:0 12px;border:1px solid #4a4d78;border-radius:12px;background:#2d3050;color:#FFD369;font-family:inherit;font-weight:700;font-size:13px;line-height:1;cursor:pointer;}
body.${P}-oly .stable-hidden-section{margin-top:8px!important;padding:8px 10px!important;border-radius:12px!important;font-size:13px;}
body.${P}-oly .brontes-forge-board{gap:6px!important;margin:8px 0!important;}
body.${P}-oly .brontes-slot{min-height:84px!important;padding:8px 10px!important;border-radius:12px!important;}
body.${P}-oly .brontes-slot-title{margin-bottom:4px!important;}
body.${P}-oly .brontes-empty{min-height:44px!important;font-size:13px;}
body.${P}-oly .brontes-forge-sigil{width:36px!important;height:36px!important;font-size:18px!important;}
body.${P}-oly .brontes-forge-cost{padding:6px 10px!important;font-size:13px;}
body.${P}-oly :is(.brontes-picked,.brontes-pick-card){grid-template-columns:48px minmax(0,1fr)!important;gap:10px!important;}
body.${P}-oly :is(.brontes-picked,.brontes-pick-card) img{width:48px!important;height:48px!important;border-radius:10px!important;}
body.${P}-oly .brontes-pick-card{padding:8px!important;border-radius:12px!important;}
body.${P}-oly .brontes-picker-list{gap:6px!important;margin-top:8px!important;}

/* ---------- item, shop, PvP and list pages (0.4.22) ---------- */
/* Built from the owner's page captures (2026-12-23). One row per thing: small picture, name, one line of facts, its
   button on the right. Only the look changes: the order, the buttons and every form are the game's own. */

/* Pets & Eggs: the item row. The name comes from the item's own info button (data-name)
   and is an element of ours: the game draws the legendary glow with ::before / ::after. */
body.${P}-items .container{padding:4px 10px!important;}
body.${P}-items .section{margin-bottom:14px!important;}
body.${P}-items .section-title{font-size:16px!important;margin:0 0 6px!important;text-align:left!important;min-height:28px;line-height:28px;}
body.${P}-items .grid{gap:6px!important;justify-content:flex-start!important;}
body.${P}-items .slot-box{display:grid!important;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:10px!important;
  row-gap:2px!important;width:100%!important;max-width:none!important;min-width:0!important;height:auto!important;min-height:0!important;
  margin:0!important;padding:6px 8px!important;box-sizing:border-box!important;text-align:left!important;}
body.${P}-items .slot-box > .${P}-iname{grid-column:2;grid-row:1;min-width:0;
  font-size:13px;font-weight:700;line-height:1.25;color:#f1f3ff;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}
body.${P}-items .slot-box:is(.legendary,.pet-card-legendary) > .${P}-iname{color:#ffd369;}
body.${P}-items .slot-box > :is(img,.item-container,.pet-img-wrap,.empty){grid-column:1;grid-row:1/span 2;width:44px!important;height:44px!important;
  min-height:0!important;margin:0!important;}
body.${P}-items .slot-box > .empty{font-size:9px!important;overflow:hidden;}
body.${P}-items .slot-box :is(.item-container,.pet-img-wrap) > img{width:100%!important;height:100%!important;object-fit:cover;display:block;}
body.${P}-items .slot-box > :is(.legend-badge,.orb-tag){display:none!important;}
body.${P}-items .slot-box > .info-btn,body.${P}-items .slot-box > div:has(> .info-btn):not(.pet-img-wrap){grid-column:3;grid-row:1;justify-self:end;margin:0!important;}
body.${P}-items .slot-box .info-btn{width:26px!important;height:26px!important;margin:0!important;}
body.${P}-items .slot-box > .label{grid-column:2/-1;grid-row:2;display:flex!important;flex-wrap:wrap;align-items:center;gap:0 5px;margin:0!important;
  min-width:0;font-size:12px!important;font-weight:400!important;line-height:1.35;color:#b9bfda;}
body.${P}-items .slot-box:has(> .btn) > .label{grid-column:2;}
body.${P}-items .slot-box .label > br{display:none;}
body.${P}-items .slot-box .label[data-vmi-type]::before{content:attr(data-vmi-type) " ·";}
body.${P}-items .slot-box .label > div{order:-1;margin:0!important;font-size:12px!important;}
body.${P}-items .slot-box .btn{margin:0!important;min-height:30px;padding:4px 12px!important;font-size:12px!important;}
body.${P}-items .slot-box .label > .btn{margin-left:auto!important;}
body.${P}-items .slot-box > .btn{grid-column:3;grid-row:2;}
body.${P}-items .slot-box > .qty-badge{grid-column:2;grid-row:2;justify-self:start;margin:0!important;padding:0!important;}
body.${P}-items .slot-box:has(> .qty-badge) > .label{grid-column:3;}
body.${P}-items .slot-box > .pet-element-line{grid-column:2/-1;grid-row:3;justify-self:start;margin:0!important;}
/* Inventory (0.5.1): the game's own page since 12/31 (#armory), only tighter: a slim banner, three or more cards per row, and in
   landscape the equipped gear and the cards both on the first screen. */
body.${P}-inv .vault-banner > div{height:48px!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:16px!important;padding-left:0!important;}
body.${P}-inv .vault-banner h1{margin:0!important;}
body.${P}-inv .vault-banner .filigree{display:none!important;}
body.${P}-inv .armory-layout{padding-top:8px!important;}
body.${P}-inv .rack{padding:10px 12px!important;margin-bottom:8px!important;}
body.${P}-inv .rack-heading h2,body.${P}-inv .bag-line h2{font-size:19px!important;}
body.${P}-inv .builds{margin-top:8px!important;}
body.${P}-inv .choose-preset{margin:8px 0!important;}
body.${P}-inv .gear-totals{padding:6px 0!important;margin:8px 0!important;}
body.${P}-inv .tools{margin:8px 0!important;gap:6px!important;}
/* 16px: Safari zooms into a smaller search box. */
body.${P}-inv #bag-search{font-size:16px!important;}
body.${P}-inv .bag-line{margin:8px 0!important;}
body.${P}-inv .bag-grid{grid-template-columns:repeat(auto-fill,minmax(106px,1fr))!important;gap:6px!important;}
body.${P}-inv .bag-item{padding:5px!important;gap:5px!important;}
body.${P}-inv .item-art{aspect-ratio:1.4!important;}
body.${P}-inv .item-caption{padding:0 2px!important;}
body.${P}-inv .item-caption small{display:block;letter-spacing:0!important;line-height:1.25;}
body.${P}-inv .item-caption strong{font-size:12px!important;line-height:1.25!important;margin-top:1px!important;}
body.${P}-inv .attributes{font-size:12px!important;padding:0 2px!important;}
body.${P}-inv .bag-item .btn{padding:4px 2px!important;font-size:12px!important;line-height:1.2!important;}
body.${P}-inv .bag-item input{width:100%!important;}

/* Pets: picture, name, level and stats, power, a thin EXP bar, and the Equip / Unequip button. Tap for the rest
   (Links, Promote, Ascend, Awaken, sigils). */
/* Egg rarity (0.4.39): beside the count; name, rarity and border in the same colour. */
body.${P}-petp .slot-box[data-vmi-egg="legendary"]{--vmi-egg:#ffd369;}
body.${P}-petp .slot-box[data-vmi-egg="epic"]{--vmi-egg:#cda4ff;}
body.${P}-petp .slot-box[data-vmi-egg="mythical"]{--vmi-egg:#a9dcff;}
body.${P}-petp .qty-badge[data-vmi-rarity]::after{content:" · " attr(data-vmi-rarity);color:var(--vmi-egg,#b9bfda);}
body.${P}-petp .slot-box:is([data-vmi-egg="legendary"],[data-vmi-egg="epic"],[data-vmi-egg="mythical"]){border-color:color-mix(in srgb,var(--vmi-egg) 60%,transparent)!important;}
body.${P}-petp .slot-box:is([data-vmi-egg="legendary"],[data-vmi-egg="epic"],[data-vmi-egg="mythical"]) > .${P}-iname{color:var(--vmi-egg);}
body.${P}-petp h1{margin-top:4px!important;}
body.${P}-petp > div:has(> a[href*="team="]){margin:6px 10px 0!important;gap:6px!important;}
body.${P}-petp > div:has(> a[href*="team="]) > a{flex:1 1 0;min-width:0;padding:8px 4px!important;font-size:12px!important;text-align:center;}
body.${P}-petp > div:has(> a[href*="qset="]){flex-wrap:nowrap!important;justify-content:flex-start!important;overflow-x:auto;scrollbar-width:none;}
body.${P}-petp > div:has(> a[href*="qset="])::-webkit-scrollbar{display:none;}
body.${P}-petp > div:has(> a[href*="qset="]) > a{flex:none!important;padding:8px 10px!important;}
body.${P}-petp .${P}-pet{position:relative!important;grid-template-columns:56px minmax(0,1fr)!important;cursor:pointer;-webkit-tap-highlight-color:transparent;
  touch-action:manipulation;}
body.${P}-petp .${P}-pet > .${P}-iname{padding-right:78px;-webkit-line-clamp:1;}
body.${P}-petp .${P}-pet:not(.${P}-open) > .label{padding-right:78px;}
body.${P}-petp .${P}-pet > .label{font-size:11px!important;gap:0;word-spacing:-1px;}
body.${P}-petp .${P}-pet > .pet-img-wrap{width:56px!important;height:56px!important;align-self:start;}
body.${P}-petp .${P}-pet .pet-stars-overlay{font-size:9px!important;padding:0 4px!important;bottom:2px!important;line-height:1.3!important;}
body.${P}-petp .${P}-pet :is(.pet-image-badges,.pet-race){display:none!important;}
body.${P}-petp .${P}-pet > .label{display:block!important;}
body.${P}-petp .${P}-pet .pet-power{font-size:11px!important;line-height:1.35!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-petp .${P}-pet .exp-top{font-size:10px!important;color:#9aa0be!important;line-height:1.3;}
body.${P}-petp .${P}-pet .exp-bar{height:4px!important;margin:1px 0 0!important;}
body.${P}-petp .${P}-pet .exp-bar-inner{height:100%!important;}
body.${P}-petp .${P}-pet:not(.${P}-open) :is(.info-btn,.levelup-row,.pet-sigils-panel,.${P}-pet-copies){display:none!important;}
body.${P}-petp .${P}-pet:not(.${P}-open) .${P}-pet-acts{position:absolute;top:6px;right:8px;margin:0!important;}
body.${P}-petp .${P}-pet:not(.${P}-open) .${P}-pet-acts > .btn:not(:first-child){display:none!important;}
body.${P}-petp .${P}-pet.${P}-open > :not(.pet-img-wrap):not(.label):not(.${P}-iname){grid-column:1/-1;}
body.${P}-petp .${P}-pet.${P}-open .pet-power{white-space:normal;}
body.${P}-petp .${P}-pet .info-btn{width:22px!important;height:22px!important;}
body.${P}-petp .${P}-pet.${P}-open .${P}-pet-acts{justify-content:flex-start!important;gap:6px!important;margin:6px 0 0!important;}
body.${P}-petp .levelup-row{margin:6px 0 0!important;}
body.${P}-petp .levelup-row .btn{min-height:34px!important;height:auto!important;}
body.${P}-petp .pet-sigils-panel{margin-top:8px!important;padding:6px!important;}
body.${P}-petp .pet-sigils-title{font-size:10px!important;margin:0 0 4px!important;}
body.${P}-petp .pet-sigils-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-petp .pet-sigil-slot{width:auto!important;min-width:0!important;min-height:40px!important;padding:4px!important;gap:5px!important;}
body.${P}-petp .pet-sigil-orb{width:24px!important;height:24px!important;flex:none!important;}
body.${P}-petp .pet-sigil-copy{min-width:0;}
body.${P}-petp .pet-sigil-copy > *{font-size:10px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-petp .empty.slot-box{display:flex!important;flex-direction:row!important;flex-wrap:wrap;justify-content:flex-start!important;gap:4px 8px!important;}
body.${P}-petp .empty.slot-box > *{margin:0!important;}
body.${P}-petp .pet-gen-tag{padding:2px 8px!important;font-size:10px!important;}

/* Blacksmith: picture, name, stats and Forge on one line, the materials under it. */
body.${P}-smith .container{padding:8px 10px!important;}
body.${P}-smith .topbar{margin:0 0 6px!important;}
body.${P}-smith .topbar .title{font-size:22px!important;letter-spacing:0!important;}
body.${P}-smith .gate-menu{gap:6px!important;margin:4px 0!important;padding:2px 1px!important;scrollbar-width:none!important;}
body.${P}-smith .gate-menu::-webkit-scrollbar{display:none;}
body.${P}-smith .gate-tab{min-height:36px!important;padding:0 10px!important;font-size:13px!important;}
body.${P}-smith .gate-count{font-size:11px!important;padding:1px 5px!important;min-width:0!important;}
body.${P}-smith .gate-selection{margin:2px 0 6px!important;font-size:12px!important;}
body.${P}-smith .recipe-grid{gap:6px!important;}
body.${P}-smith .recipe-grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr) 26px auto;align-items:center;column-gap:10px!important;
  row-gap:2px!important;padding:8px!important;min-height:0!important;text-align:left!important;border-radius:10px!important;}
body.${P}-smith .card > .hover-wrap{display:contents!important;}
body.${P}-smith .card .result-img{grid-column:1;grid-row:1/span 2;width:48px!important;height:48px!important;margin:0!important;border-radius:8px!important;}
body.${P}-smith .card > .hover-wrap > .info-btn{grid-column:3;grid-row:1/span 2;position:static!important;width:26px!important;height:26px!important;margin:0!important;transform:none!important;}
body.${P}-smith .card > :is(.legendary-badge,.mythical-badge,.sparkles){display:none!important;}
body.${P}-smith .card > .result-name{grid-column:2;grid-row:1;margin:0!important;font-size:14px!important;line-height:1.25!important;text-align:left!important;}
body.${P}-smith .card.legendary > .result-name{color:#ffd369!important;}
body.${P}-smith .card.mythical > .result-name{color:#9be7f5!important;}
body.${P}-smith .card > :is(.result-attack,.result-defense){grid-column:2;grid-row:2;margin:0!important;font-size:12px!important;white-space:nowrap;justify-self:start;}
body.${P}-smith .card > .result-attack + .result-defense{margin-left:88px!important;}
body.${P}-smith .card > .forge{grid-column:4;grid-row:1/span 2;margin:0!important;width:auto!important;}
body.${P}-smith .card > .forge .forge-btn{width:auto!important;min-height:36px;margin:0!important;padding:6px 12px!important;}
body.${P}-smith .card > .reqs{grid-column:1/-1;grid-row:3;justify-content:flex-start!important;gap:4px 10px!important;margin:4px 0 0!important;}
body.${P}-smith .reqs .req{flex-direction:row!important;align-items:center!important;gap:4px!important;width:auto!important;margin:0!important;}
body.${P}-smith .reqs .req img{width:26px!important;height:26px!important;margin:0!important;border-radius:5px!important;}
body.${P}-smith .reqs .qty{margin:0!important;font-size:11px!important;font-variant-numeric:tabular-nums;}

/* Merchant: one row per item; amount and Buy on the right. Gem packs: one line and two small buttons. */
body.${P}-shop .topbar-actions{gap:10px!important;}
body.${P}-shop h1{margin:0!important;white-space:nowrap;}
body.${P}-shop .topbar-actions .muted{font-size:12px;line-height:1.35;}
body.${P}-shop .panel h2{font-size:17px!important;margin:0!important;}
body.${P}-shop .curr-badge{padding:3px 10px!important;font-size:12px!important;}
body.${P}-shop .panel > .grid{gap:6px!important;margin-top:8px!important;grid-template-columns:minmax(0,1fr)!important;}
body.${P}-shop .panel > .grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr)!important;align-items:center!important;gap:10px!important;
  padding:6px 8px!important;min-height:0!important;}
body.${P}-shop .card .thumb{width:48px!important;height:48px!important;min-width:0!important;}
body.${P}-shop .card .thumb img{width:100%!important;height:100%!important;}
body.${P}-shop .card .info{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px!important;min-width:0;}
body.${P}-shop .card .info > .row{margin:0!important;}
body.${P}-shop .card .info > .row:first-child{grid-column:1/-1;flex-wrap:nowrap!important;}
body.${P}-shop .card .name{font-size:14px!important;line-height:1.25;min-width:0;}
body.${P}-shop .card .chip{font-size:9px!important;padding:1px 6px!important;}
body.${P}-shop .card .info-btn{width:26px!important;height:26px!important;}
body.${P}-shop .card .info > .row:nth-child(2){flex-direction:column!important;align-items:flex-start!important;gap:0!important;font-size:12px;line-height:1.35;}
body.${P}-shop .card .info > .row:nth-child(2) > *{font-size:12px!important;}
body.${P}-shop .card .actions{display:flex!important;flex-direction:row!important;align-items:center;gap:6px!important;margin:0!important;}
body.${P}-shop .card .qty-wrap{padding:0!important;gap:0!important;width:auto!important;margin:0!important;}
body.${P}-shop .card .qty-btn{width:32px!important;height:34px!important;}
body.${P}-shop .card .qty-input{width:34px!important;min-width:0!important;padding:0!important;}
body.${P}-shop .card .buy-btn{width:auto!important;min-height:36px;margin:0!important;padding:4px 14px!important;}
body.${P}-shop .${P}-max{height:34px;margin:0;padding:0 9px;border:0;border-left:1px solid #2b2d44;border-radius:0 9px 9px 0;background:#2d3050;color:#FFD369;font-family:inherit;font-weight:700;font-size:12px;line-height:1;cursor:pointer;}
body.${P}-shop .actions:has(.buy-btn:disabled) .${P}-max{display:none;}
/* Narrow phones: amount, Max and Buy under the price instead of squeezing it. */
@media (max-width:419px){body.${P}-shop .card .actions:has(.${P}-max):not(:has(.buy-btn:disabled)){grid-column:1/-1;justify-content:flex-end;}}
body.${P}-shop .gems-shop{width:100%;padding:0!important;}
body.${P}-shop .gems-shop .shop-icon{display:none!important;}
body.${P}-shop .gems-shop .shop-header{margin:0 0 8px!important;}
body.${P}-shop .gems-shop .subtext{font-size:12px!important;line-height:1.35!important;margin:2px 0 0!important;}
body.${P}-shop .packs-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
body.${P}-shop .pack-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 10px!important;padding:8px 10px!important;min-height:0!important;}
body.${P}-shop .pack-card > .badge{position:static!important;justify-self:start;font-size:10px!important;}
body.${P}-shop .pack-card > .pack-meta{display:flex!important;align-items:baseline;gap:12px!important;margin:0!important;}
body.${P}-shop .pack-meta :is(.pack-gems,.pack-price){font-size:15px!important;}
body.${P}-shop .pack-card > .pack-cta-row{grid-column:1/-1;display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important;margin:0!important;}
body.${P}-shop .pack-cta{min-height:36px!important;padding:4px 8px!important;font-size:11px!important;line-height:1.25!important;margin:0!important;}

/* Power Crystals: each equipment slot is one row with its four crystal places under it. */
body.${P}-crys .page-wrap{padding:8px 10px!important;}
body.${P}-crys .top-actions{margin:0 0 6px!important;gap:6px!important;}
body.${P}-crys .top-actions .btn{min-height:32px!important;padding:5px 10px!important;font-size:12px!important;}
body.${P}-crys .hero{padding:10px 12px!important;gap:8px!important;margin:0 0 8px!important;}
body.${P}-crys :is(.hero,.panel-head) p{font-size:12px!important;line-height:1.35!important;margin:2px 0 0!important;}
body.${P}-crys .hero-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;width:100%;}
body.${P}-crys .hero-chip{min-width:0!important;padding:5px 6px!important;}
body.${P}-crys .hero-chip .n{font-size:14px!important;line-height:1.3!important;margin:0!important;}
body.${P}-crys .hero-chip .l{font-size:10px!important;}
body.${P}-crys .notice{padding:6px 10px!important;margin:0 0 8px!important;font-size:12px!important;line-height:1.35!important;gap:8px!important;}
body.${P}-crys .panel-head{margin:0 0 8px!important;padding:0!important;}
body.${P}-crys .panel-head h2{font-size:17px!important;margin:0!important;}
body.${P}-crys .socket-sets{margin-top:6px!important;gap:6px!important;}
body.${P}-crys .socket-sets .btn{min-height:36px!important;padding:5px 12px!important;font-size:13px!important;}
body.${P}-crys .equipment-grid{gap:6px!important;grid-template-columns:minmax(0,1fr)!important;}
body.${P}-crys .equipment-card{display:grid!important;grid-template-columns:52px minmax(0,1fr)!important;align-items:center;gap:4px 10px!important;padding:8px!important;min-height:0!important;border-radius:12px!important;}
body.${P}-crys .equip-left{display:contents!important;}
body.${P}-crys .art-button{grid-column:1;grid-row:1;width:52px!important;height:52px!important;padding:0!important;}
body.${P}-crys :is(.art-button .art-frame,.art-button img){width:52px!important;height:52px!important;min-height:0!important;border-radius:8px!important;padding:0!important;margin:0!important;}
body.${P}-crys .legend-ribbon{display:none!important;}
body.${P}-crys .equipment-card.legendary strong{color:#ffd369;}
body.${P}-crys .equipment-card > div:last-child{grid-column:2;grid-row:1;min-width:0;font-size:13px;line-height:1.35;}
body.${P}-crys .equipment-card > div:last-child :is(strong,small){font-size:12px!important;}
body.${P}-crys .stat-pills{display:inline-flex!important;gap:6px!important;margin:0 0 0 6px!important;}
body.${P}-crys .stat-pills .pill{padding:0!important;border:0!important;background:none!important;font-size:11px!important;color:#b9bfda;}
body.${P}-crys .slot-row{grid-column:1/-1;grid-row:2;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px!important;width:100%!important;margin:0!important;}
body.${P}-crys .slot-btn{width:auto!important;height:38px!important;min-width:0!important;}
body.${P}-crys .slot-btn img{height:32px!important;width:auto!important;max-width:100%;object-fit:contain;}
body.${P}-crys .linked-thumb-row{display:none!important;}
body.${P}-crys :is(.crystal-grid,.inactive-grid){grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;}
body.${P}-crys .crystal-card{padding:6px!important;min-width:0!important;gap:4px!important;}
body.${P}-crys .crystal-image{width:64px!important;height:64px!important;min-height:0!important;margin:0 auto!important;padding:0!important;}
body.${P}-crys .crystal-image img{width:64px!important;height:64px!important;}
body.${P}-crys .crystal-card .star-badge{top:auto!important;bottom:0!important;padding:0 5px!important;font-size:9px!important;line-height:1.5!important;}
body.${P}-crys .crystal-card .qty-chip{min-height:0!important;margin:0 auto!important;padding:1px 8px!important;font-size:11px!important;}
body.${P}-crys .crystal-card .level-line span{font-size:11px!important;}
body.${P}-crys .crystal-card .level-line{font-size:11px!important;margin:2px 0!important;flex-wrap:wrap;justify-content:center;gap:0 6px!important;}
body.${P}-crys .crystal-card .btn{min-height:32px!important;padding:4px 6px!important;font-size:11px!important;}
body.${P}-crys .crystal-card .card-actions{gap:4px!important;margin:0!important;}

/* The pointed-at crystal: its slot and its card. */
body.${P}-crys :is(.slot-btn,.crystal-card).${P}-lit{border-color:#ffd369!important;border-style:solid!important;box-shadow:0 0 0 2px #ffd369,0 0 16px rgba(255,211,105,.65)!important;}

/* PvP season and Adventurer's Guild: same skeleton (picture strips, sections, pills). */
body.${P}-hub .page-wrap{padding:6px 10px!important;box-sizing:border-box!important;}
body.${P}-hub .page-inner{width:100%!important;max-width:none!important;padding:0!important;margin:0!important;}
body.${P}-hub .back-row{margin:0 0 6px!important;}
body.${P}-hub .back-btn{padding:5px 12px!important;font-size:12px!important;}
body.${P}-hub .panel--banner{padding:0!important;min-height:0!important;height:auto!important;overflow:hidden;}
body.${P}-hub :is(.banner-img,.section-banner-img,.party-card-image){display:block;width:100%!important;height:64px!important;min-height:0!important;max-height:none!important;object-fit:cover!important;}
body.${P}-hub .section-banner{margin:0 0 8px!important;height:64px!important;min-height:0!important;overflow:hidden;}
body.${P}-hub .banner{padding:10px 12px!important;margin:0 0 8px!important;border-radius:12px!important;}
body.${P}-hub .banner-content{gap:8px!important;}
body.${P}-hub .banner-label{display:none!important;}
body.${P}-hub .banner-title{margin:0 0 4px!important;}
body.${P}-hub :is(.banner-subtitle,.section-subtitle,.section-note,.quest-rule){font-size:12px!important;line-height:1.4!important;}
body.${P}-hub .banner-subtitle{margin:0 0 6px!important;}
body.${P}-hub :is(.banner-pill-row,.section-stat-row){gap:4px!important;margin-top:4px!important;}
body.${P}-hub :is(.banner-pill,.info-pill){padding:3px 8px!important;}
body.${P}-hub .banner-content > *{min-width:0;max-width:100%;}
body.${P}-hub .banner-badge{width:100%!important;max-width:100%!important;box-sizing:border-box!important;min-width:0!important;padding:8px 10px!important;gap:2px!important;border-radius:10px!important;}
body.${P}-hub .banner-badge-value{font-size:14px!important;}
body.${P}-hub .banner-badge-note{font-size:12px!important;line-height:1.4!important;}
body.${P}-hub .section{padding:10px 12px!important;margin:0 0 8px!important;border-radius:12px!important;}
body.${P}-hub .section-header{gap:8px!important;margin:0 0 6px!important;}
body.${P}-hub .grid,body.${P}-hub .grid-col{gap:0!important;}
body.${P}-hub .quest-rule{padding:6px 10px!important;margin:4px 0!important;}

/* PvP */
body.${P}-pvp :is(.action-btn,.section-btn,.danger-btn,.reward-trigger){padding:8px 12px!important;font-size:11px!important;letter-spacing:.02em!important;}
body.${P}-pvp .reward-trigger-row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important;margin-top:8px!important;}
body.${P}-pvp .reward-trigger{min-width:0!important;width:auto!important;white-space:normal!important;line-height:1.25!important;padding:6px 4px!important;font-size:10px!important;border-radius:10px!important;text-align:center;}
body.${P}-pvp .button-row{gap:6px!important;margin-top:8px!important;}
body.${P}-pvp .party-card{padding:8px!important;gap:8px!important;}
body.${P}-pvp .party-name{font-size:16px!important;}
body.${P}-pvp .shop-list{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
body.${P}-pvp .shop-card{display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;align-items:center;gap:10px!important;padding:6px 8px!important;}
body.${P}-pvp :is(.shop-thumb-wrap,.shop-thumb){width:44px!important;height:44px!important;min-height:0!important;margin:0!important;}
body.${P}-pvp .shop-main{display:grid!important;grid-template-columns:minmax(0,1fr) 26px auto!important;align-items:center;gap:0 8px!important;min-width:0;}
body.${P}-pvp .shop-main > *{grid-column:1;margin:0!important;min-height:0!important;text-align:left!important;}
body.${P}-pvp .shop-name{font-size:13px!important;line-height:1.25!important;height:auto!important;}
body.${P}-pvp .shop-card{position:relative;}
body.${P}-pvp .shop-thumb-wrap{position:static!important;}
body.${P}-pvp .shop-info-btn{position:absolute!important;top:50%!important;right:122px!important;bottom:auto!important;left:auto!important;margin-top:-13px!important;}
body.${P}-pvp .shop-main > .shop-buy-row{grid-column:3;grid-row:1/span 3;width:106px!important;display:flex!important;flex-direction:row!important;align-items:center;justify-content:flex-end;gap:4px!important;}
body.${P}-pvp .shop-buy-row > *{flex:0 0 auto!important;min-width:0!important;box-sizing:border-box;}
body.${P}-pvp .shop-buy-row > input{width:46px!important;height:34px!important;padding:2px 6px!important;}
body.${P}-pvp .shop-buy-row > button{width:56px!important;height:34px!important;padding:2px!important;}
body.${P}-pvp .leaderboard-list{gap:4px!important;}
body.${P}-pvp .leader-card{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;padding:5px 8px!important;gap:8px!important;border-radius:10px!important;}
body.${P}-pvp .leader-left{gap:8px!important;min-width:0;}
body.${P}-pvp .leader-avatar{width:32px!important;height:32px!important;}
body.${P}-pvp .leader-score{width:auto!important;padding:2px 8px!important;font-size:12px!important;flex:none;}
body.${P}-pvp .leader-card > .info-pill{flex:none;}
body.${P}-pvp .rank-chip{height:auto!important;min-height:0!important;min-width:30px!important;padding:2px 4px!important;font-size:11px!important;}
body.${P}-pvp .leader-name{font-size:13px!important;line-height:1.3!important;}
body.${P}-pvp .leader-meta-line{font-size:11px!important;line-height:1.3!important;margin:0!important;}
body.${P}-pvp .member-list{gap:4px!important;}
body.${P}-pvp .member-card{padding:5px 8px!important;border-radius:10px!important;}
body.${P}-pvp .member-main{gap:8px!important;}
body.${P}-pvp .member-main .avatar{width:36px!important;height:36px!important;}
body.${P}-pvp :is(.member-name,.member-meta-line){font-size:12px!important;line-height:1.35!important;margin:0!important;}
body.${P}-pvp .pattern-mode-card{padding:8px 10px!important;}
body.${P}-pvp .strategy-tabs{gap:6px!important;}
body.${P}-pvp .strategy-tabs button{padding:6px 4px!important;}
body.${P}-pvp .pattern-settings-grid{gap:6px!important;}
body.${P}-pvp .priority-box{padding:8px!important;margin:6px 0!important;}
body.${P}-pvp .pattern-grid{gap:4px!important;}
body.${P}-pvp .pattern-row{display:grid!important;grid-template-columns:44px minmax(0,1fr) 84px!important;align-items:center;gap:8px!important;padding:4px 8px!important;}
body.${P}-pvp .pattern-rank{font-size:11px!important;}
body.${P}-pvp .pattern-check{font-size:10px!important;line-height:1.2!important;gap:5px!important;margin:0!important;}
body.${P}-pvp .pattern-check input{flex:none;}
body.${P}-pvp .pattern-mode-card select{min-height:36px!important;padding:6px 8px!important;}
body.${P}-pvp .ram-grid{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
body.${P}-pvp .ram-piece{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0 10px!important;padding:8px!important;}
body.${P}-pvp .ram-piece > :is(img,.ram-art){grid-column:1;grid-row:1/span 4;}
body.${P}-pvp .ram-piece img{width:52px!important;height:52px!important;aspect-ratio:auto!important;}
body.${P}-pvp .ram-art{display:flex!important;flex-direction:column;gap:4px!important;}
body.${P}-pvp .ram-art > span,body.${P}-pvp .ram-alt > span{display:none!important;}
body.${P}-pvp .ram-piece > :is(strong,small){grid-column:2;font-size:12px!important;line-height:1.35!important;margin:0!important;}
body.${P}-pvp .ram-piece > strong{font-size:14px!important;}
body.${P}-pvp .ram-piece > form{grid-column:1/-1;display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px!important;margin:6px 0 0!important;}
body.${P}-pvp .ram-piece > form > small{font-size:11px!important;line-height:1.35!important;}
/* PvP popups: rewards two per row, achievements tighter. */
body.${P}-pvp .rewardModal{padding:8px!important;}
body.${P}-pvp .rewardHead,body.${P}-pvp .achievementModalHead{padding:8px 12px!important;}
body.${P}-pvp .rewardBody{padding:8px!important;}
body.${P}-pvp .rewardLine{padding:8px!important;margin:0 0 6px!important;font-size:12px;line-height:1.4;}
body.${P}-pvp .rewardGrid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-pvp .rewardCard{padding:4px 6px!important;gap:8px!important;align-items:center!important;min-width:0;}
body.${P}-pvp .rewardCard img{width:32px!important;height:32px!important;}
body.${P}-pvp .rewardCard :is(div,strong){font-size:12px!important;line-height:1.3!important;min-width:0;}
body.${P}-pvp .achievementModalBody{padding:8px!important;}
body.${P}-pvp .achievementTabs{gap:6px!important;}
body.${P}-pvp .achievement-grid{gap:6px!important;}
body.${P}-pvp .achievement-card{padding:8px 10px!important;border-radius:10px!important;}
body.${P}-pvp .achievement-title{font-size:13px!important;}
body.${P}-pvp .achievement-desc{font-size:11px!important;margin:0!important;}
body.${P}-pvp .achievement-tier{font-size:9px!important;padding:2px 8px!important;}
body.${P}-pvp .achievement-progress-line{margin-top:2px!important;font-size:11px!important;}
body.${P}-pvp .achievement-bar{height:5px!important;margin:2px 0!important;}
body.${P}-pvp .achievement-actions{margin-top:4px!important;}
/* Party Management and Party Invitations (pvp_party.php, pvp_party_invitations.php): short header, small formation slots, slim members. */
body.${P}-pty .hero{padding:12px 16px!important;margin-bottom:12px!important;}
body.${P}-pty .hero h1{margin:0!important;font-size:20px!important;}
body.${P}-pty .hero p{font-size:13px!important;line-height:1.45!important;}
body.${P}-pty .hero-grid{display:block!important;}
body.${P}-pty .hero-grid :is(p,.hero-card){display:none!important;}
body.${P}-pty .hero-grid .info-row{margin-top:8px!important;}
body.${P}-pty .top-actions{margin:0 0 10px!important;}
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
body.${P}-pty .page{padding:8px 8px 24px!important;}
body.${P}-pty .formation-preview{grid-template-columns:repeat(3,minmax(0,1fr))!important;}
body.${P}-pty .member-list{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));}
body.${P}-pty .chat-send{display:flex!important;gap:8px;padding:8px!important;}
body.${P}-pty .chat-send > input{flex:1 1 auto;min-width:0;width:auto!important;margin:0!important;}
body.${P}-pty .chat-send > button{flex:none;margin:0!important;}
/* PvP match, Solo (0.4.28; the game's body.solo-duel-test): the whole battle on one screen. Party matches (0.4.37) share everything but the fighter cards.
   Hidden because it is on the page twice: the title (bottom bar), "#1", your target and class bar (fighter cards), the two status badges (buttons, note). */
/* 0.4.34: Safari enlarges wide text blocks in landscape (the battle log came out about 1.7 times its size). */
body.${P}-pvpb:is(.solo-duel-test,.party-battle),body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logBox{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .wrap{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-areas:"ally enemy" "control control" "logs logs"!important;
  grid-template-rows:auto auto minmax(0,1fr)!important;gap:8px!important;max-width:none!important;margin:0!important;padding:0 8px!important;box-sizing:border-box;
  --room:calc(100px + var(--${P}-sheet-h,0px) + var(--${P}-float-h,0px) + 14px);min-height:calc(100vh - var(--room))!important;}   /* 100px: the page's top padding; 74px in landscape */
/* Sizes follow the screen height: --s goes from 0px (620px and less) to 8px (720px and more; landscape 330 to 410px). svh stays
   the same when the browser bars slide away, so nothing jumps while scrolling. */
body.${P}-pvpb:is(.solo-duel-test,.party-battle){--s:8px;}
@supports (height:100svh){body.${P}-pvpb:is(.solo-duel-test,.party-battle){--s:clamp(0px,calc((100svh - 620px) * .08),8px);}}
@supports (height:100dvh){body.${P}-pvpb:is(.solo-duel-test,.party-battle) .wrap{min-height:calc(100dvh - var(--room))!important;}}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .wrap > .topbar{position:absolute!important;height:1px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;clip-path:inset(50%);}
body.${P}-pvpb.solo-duel-test #mobileDuelTimerSlot{display:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) :is(#topTeamCard,#bottomTeamCard,#battleControlCard,#battleLogCard){margin:0!important;min-width:0!important;border-radius:14px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) :is(#topTeamCard,#bottomTeamCard,#battleControlCard){height:auto!important;min-height:0!important;}
body.${P}-pvpb.solo-duel-test :is(#topTeamCard,#bottomTeamCard,#battleControlCard) > .card-h{display:none!important;}
body.${P}-pvpb.solo-duel-test :is(#topTeamCard,#bottomTeamCard) > .card-b{display:flex!important;flex-direction:column!important;align-items:stretch!important;height:100%!important;min-height:0!important;padding:0!important;box-sizing:border-box!important;}
body.${P}-pvpb.solo-duel-test :is(#topTeamCard,#bottomTeamCard) > .card-b::before{display:none!important;}
body.${P}-pvpb.solo-duel-test .formation--solo{display:grid!important;flex:1 1 auto;grid-template-columns:minmax(0,1fr)!important;width:100%!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .pSlot{display:grid!important;grid-template-columns:calc(32px + var(--s)) auto minmax(0,1fr)!important;grid-template-rows:auto auto auto auto 1fr!important;
  grid-template-areas:"pic name name" "pic state hint" "hp hp hp" "adv adv adv" "foot foot foot"!important;gap:0 8px!important;align-items:center!important;justify-items:stretch!important;
  width:100%!important;max-width:none!important;height:100%!important;min-height:0!important;padding:8px!important;border-radius:13px!important;box-sizing:border-box!important;transform:none!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .pSlot > :is(.emptyResource,.fighterEffectHint:empty){display:none!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .pfp{grid-area:pic;width:calc(32px + var(--s))!important;height:calc(32px + var(--s))!important;margin:0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .uname{grid-area:name;display:block!important;width:auto!important;max-width:none!important;min-height:0!important;font-size:13px!important;line-height:1.3!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterMeta{grid-area:state;width:auto!important;min-height:0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .numtag{display:none!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterState{font-size:10px!important;line-height:1.4;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterEffectHint{grid-area:hint;display:block!important;width:auto!important;min-height:0!important;font-size:10px!important;line-height:1.4!important;text-align:right!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpWrap{grid-area:hp;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-areas:"amt pct" "bar bar";align-items:baseline;width:auto!important;max-width:none!important;margin:7px 0 0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpText{display:contents!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpText > :first-child{display:none!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpText > :last-child{grid-area:pct;font-size:11px;font-weight:800;color:#c9d3e6;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpAmount{grid-area:amt;justify-content:flex-start!important;flex-wrap:nowrap!important;margin:0!important;font-size:12px!important;line-height:1.35;white-space:nowrap;}
body.${P}-pvpb.solo-duel-test .formation--solo .hpBar{grid-area:bar;height:8px!important;margin:3px 0 0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .advUnit{grid-area:adv;display:block!important;width:auto!important;max-width:none!important;min-height:0!important;margin:5px 0 0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .advMeter{height:4px!important;margin-top:2px!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterFooter{grid-area:foot;align-self:end;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:7px 0 0!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterFooter .tokChip{display:block!important;flex:none;width:auto!important;font-size:13px!important;white-space:nowrap;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterFooter small{display:inline!important;margin-left:4px;font-size:10px!important;}
body.${P}-pvpb.solo-duel-test .formation--solo .fighterFooter .effectBtn{flex:0 1 108px;width:auto!important;min-height:0!important;height:calc(30px + var(--s) * .5)!important;margin:0!important;padding:0 8px!important;border-radius:10px!important;font-size:11px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleControlCard > .card-b{gap:0!important;padding:8px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .actionRow{display:grid!important;grid-template-columns:minmax(0,1fr) auto 40px!important;gap:8px!important;align-items:stretch!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .turnBox{grid-column:1!important;grid-row:1!important;min-width:0!important;gap:0!important;justify-content:center!important;padding:2px 10px!important;border-radius:10px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .turnBox .turnLbl{display:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .turnBox .turnVal{font-size:14px!important;line-height:1.3!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .turnBox #turnMeta{font-size:11px!important;line-height:1.3!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .combatTokenPanel{grid-column:2!important;grid-row:1!important;min-width:0!important;justify-content:center!important;align-items:center!important;padding:2px 10px!important;border-radius:10px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .combatTokenPanel > :is(.lbl,#targetHint),body.${P}-pvpb:is(.solo-duel-test,.party-battle) #advancedResourcePill{display:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .tokenValueWrap{gap:6px!important;margin:0!important;align-items:center!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .tokenValueWrap::after{content:"tokens";font-size:10px;color:rgba(224,242,255,.6);}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .tokenOrb{width:18px!important;height:18px!important;box-shadow:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .combatTokenPanel :is(.val,#myTokens){font-size:18px!important;line-height:1.1!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .timer{grid-column:3!important;grid-row:1!important;position:static!important;width:40px!important;height:40px!important;min-width:40px!important;max-width:40px!important;margin:0!important;font-size:15px!important;box-shadow:0 0 0 2px rgba(0,242,255,.10)!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #attackBtn{grid-column:1/-1!important;width:100%!important;min-height:0!important;height:calc(40px + var(--s) * .5)!important;margin:0!important;padding:0 10px!important;font-size:13px!important;box-shadow:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #noteText{min-height:0!important;margin:6px 0 0!important;padding:0!important;font-size:11.5px!important;line-height:1.35!important;text-align:center;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .ctrlRow{display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px!important;margin:7px 0 0!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .ctrlRow > .badge{display:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .ctrlRow > button{width:auto!important;min-width:0!important;height:calc(34px + var(--s) * .75)!important;min-height:0!important;margin:0!important;padding:0 4px!important;border-radius:10px!important;font-size:10.5px!important;line-height:1.2!important;letter-spacing:.02em!important;white-space:normal!important;}
/* PvP match, Party (0.4.37): the game's order (enemies, controls, your team, log), the formation's shape kept, about 65px per fighter. */
body.${P}-pvpb.party-battle{--fs:10px;--pic:0px;}
body.${P}-pvpb.party-battle .wrap{grid-template-columns:minmax(0,1fr)!important;grid-template-areas:"enemy" "control" "ally" "logs"!important;grid-template-rows:auto auto auto minmax(0,1fr)!important;}
body.${P}-pvpb.party-battle #topTeamCard{grid-area:enemy;}
body.${P}-pvpb.party-battle #battleControlCard{grid-area:control;}
body.${P}-pvpb.party-battle #bottomTeamCard{grid-area:ally;}
body.${P}-pvpb.party-battle #battleLogCard{grid-area:logs;}
body.${P}-pvpb.party-battle #battleControlCard > .card-h{display:none!important;}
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
body.${P}-pvpb.party-battle .formation .pSlot{grid-template-columns:minmax(0,1fr) auto!important;grid-template-areas:"name state" "hp hp" "adv foot" "tok foot"!important;column-gap:5px!important;row-gap:1px!important;padding:3px 6px!important;}
body.${P}-pvpb.party-battle .formation .pSlot:has(> .emptyResource){grid-template-areas:"name state" "hp hp" "hint foot" "tok foot"!important;}
body.${P}-pvpb.party-battle .formation :is(.pfp,.numtag,.advMeter,.advUnit:not(.emptyResource) ~ .fighterEffectHint){display:none!important;}
body.${P}-pvpb.party-battle .formation .resourceCaption{justify-content:flex-start!important;gap:4px!important;white-space:nowrap;overflow:hidden;}
body.${P}-pvpb.party-battle .formation .fighterEffectHint{min-height:1.3em!important;}
/* "ALLY" / "ENEMY" / "DOWN" go: the team's colour, title and the dimmed card say it; "TURN" and "TARGET" stay. */
body.${P}-pvpb.party-battle .formation .pSlot:not(.turn,.targeted) .fighterState{display:none!important;}
body.${P}-pvpb.party-battle .formation .hpWrap{column-gap:4px;}
body.${P}-pvpb.party-battle .formation .fighterState{font-size:9px!important;}
body.${P}-pvpb.party-battle .formation .pSlot:not(.turn,.targeted) .uname{grid-column:1/-1!important;}
body.${P}-pvpb.party-battle .formation .advChip{overflow:hidden;text-overflow:ellipsis;}
body.${P}-pvpb.party-battle .formation .resourceCaption > :last-child{flex:none;}
body.${P}-pvpb.party-battle :is(#topTeamCard,#bottomTeamCard) > .card-b{padding:5px!important;}
body.${P}-pvpb.party-battle .formation .fighterFooter .tokChip{text-align:left!important;}
/* "Details (2)" as a small ⓘ, gold with effects on (the hint beside it names the first one). */
body.${P}-pvpb.party-battle .formation .fighterFooter .effectBtn{align-self:end;width:32px!important;height:27px!important;min-height:0!important;padding:0!important;font-size:0!important;}
body.${P}-pvpb.party-battle .formation .effectBtn::after{content:"ⓘ";font-size:15px;line-height:1;}
body.${P}-pvpb.party-battle .formation .effectBtn.hasEffects::after{color:#fcd979;}
/* Turn, tokens and timer in one row; attack and the leader's buttons in the next; the note in one line. */
body.${P}-pvpb.party-battle #battleControlCard > .card-b{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:stretch!important;gap:6px!important;padding:6px!important;}
body.${P}-pvpb.party-battle :is(.actionRow,.ctrlRow){display:contents!important;}
body.${P}-pvpb.party-battle .turnBox{flex:1 1 30%!important;}
body.${P}-pvpb.party-battle :is(.combatTokenPanel,.timer){flex:none!important;width:auto;}
body.${P}-pvpb.party-battle #attackBtn{flex:2 1 40%!important;width:auto!important;justify-content:center!important;text-align:center;}
body.${P}-pvpb.party-battle .ctrlRow > button{flex:1 1 20%!important;height:auto!important;justify-content:center!important;text-align:center;}
body.${P}-pvpb.party-battle #noteText{order:9;flex:1 0 100%!important;max-width:100%;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-pvpb.party-battle .formation .fighterFooter small{display:inline!important;margin-left:3px;font-size:9px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard > .card-h{min-height:0!important;padding:6px 12px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard .card-title{font-size:12px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard .card-h .badge{padding:2px 8px!important;font-size:10px!important;}
/* The log takes the rest of the screen (at least 80 to 90px) and scrolls inside; an entry is two lines at most (a tap on it opens the game's details), the time without the date. */
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard{display:flex!important;flex-direction:column!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard > .card-h{flex:none;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) #battleLogCard > .card-b{display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:0!important;gap:0!important;padding:6px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logBox{flex:1 1 0!important;height:auto!important;min-height:calc(80px + var(--s) * 1.25)!important;max-height:none!important;padding:2px 6px!important;border-radius:10px!important;box-sizing:border-box;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logLine{align-items:baseline!important;gap:8px!important;padding:4px 2px!important;border-radius:0!important;transform:none!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logText{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal!important;overflow:hidden!important;overflow-wrap:anywhere;line-height:1.35;}
/* The date wraps onto a line of its own above the visible one, so only the whole time shows, in any font. */
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logTime{display:flex!important;flex-direction:column;justify-content:flex-end;align-self:flex-start;flex:0 0 54px;width:54px;height:16px;overflow:hidden;white-space:normal!important;text-align:right;font-size:10.5px!important;line-height:16px!important;}

/* Season page (pvp.php): achievements in one line, recent battles, ladders, buttons, shop; the long sections open in a window. */
body.${P}-pvp .grid .${P}-tucked{display:none!important;}
body.${P}-pvp .${P}-recent-row{margin:0 0 8px;}
body.${P}-pvp .${P}-recent-btn{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;width:100%;min-height:48px;padding:8px 12px;border:1px solid rgba(255,195,70,.55);border-radius:12px;background:#16213a;color:#fff;font:400 14px/1.2 Arial,sans-serif;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation;}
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
body.${P}-pvp .${P}-ach-sec{padding:8px 12px!important;}
.${P}-ach{display:flex;flex-wrap:wrap;gap:2px 16px;margin-top:4px;font-size:13px;line-height:1.35;color:#9fb0c8;}
.${P}-ach b{color:#4ade80;}
body.${P}-pvp .${P}-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;order:1;margin:0 0 8px;}
body.${P}-pvp .${P}-tool{display:flex;flex-direction:column;justify-content:center;gap:5px;min-width:0;min-height:60px;padding:8px 10px;border:1px solid rgba(148,163,184,.35);border-radius:12px;background:#16213a;color:#fff;font:400 13px/1.25 Arial,sans-serif;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation;}
.${P}-tool small{font-size:11px;line-height:1.3;color:#9fb0c8;}
body.${P}-pvp .grid.${P}-lay{display:block!important;}
/* Shop: name, then price and what is left on one line. */
body.${P}-pvp .${P}-shop{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 12px;}
body.${P}-pvp .${P}-shop > *{grid-column:1/-1;}
body.${P}-pvp .${P}-shop > :is(.section-banner),body.${P}-pvp .${P}-shop .section-subtitle{display:none!important;}
body.${P}-pvp .${P}-shop > .section-header{grid-column:1;margin:0!important;}
body.${P}-pvp .${P}-shop > .section-stat-row{grid-column:2;margin:0!important;}
body.${P}-pvp .${P}-shop .shop-list{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;margin:0!important;}
body.${P}-pvp .${P}-shop .shop-card{grid-template-columns:40px minmax(0,1fr)!important;height:auto!important;padding:4px 8px!important;border-radius:10px!important;}
body.${P}-pvp .${P}-shop :is(.shop-thumb-wrap,.shop-thumb){width:40px!important;height:40px!important;}
body.${P}-pvp .${P}-shop .shop-main{display:block!important;padding-right:140px;}
body.${P}-pvp .${P}-shop .shop-name{min-height:0!important;}
body.${P}-pvp .${P}-shop :is(.shop-price-line,.shop-stock-line){display:inline!important;font-size:12px!important;line-height:1.35!important;}
body.${P}-pvp .${P}-shop .shop-price-line::after{content:" · ";color:#9fb0c8;}
body.${P}-pvp .${P}-shop .shop-main > .shop-buy-row{position:absolute;right:8px;top:50%;transform:translateY(-50%);margin:0!important;}
/* Results */
body.${P}-pvp .leader-card:is(.${P}-won,.${P}-lost,.${P}-live){border-left-width:4px!important;}
body.${P}-pvp .leader-card.${P}-won{border-left-color:#4ade80!important;background:rgba(34,197,94,.10)!important;}
body.${P}-pvp .leader-card.${P}-lost{border-left-color:#f87171!important;background:rgba(239,68,68,.10)!important;}
body.${P}-pvp .leader-card.${P}-live{border-left-color:#fbbf24!important;background:rgba(251,191,36,.10)!important;}
/* Header short enough for Recent battles on the first screen (0.4.38): no intro, the season notice behind its title. */
body.${P}-pvp .back-row:has(+ .panel--banner){position:relative;z-index:2;width:max-content!important;height:0!important;min-height:0!important;margin:0 0 0 8px!important;padding:0!important;overflow:visible!important;}
body.${P}-pvp .back-row:has(+ .panel--banner) > *{position:absolute!important;top:8px;left:0;margin:0!important;white-space:nowrap;}
body.${P}-pvp .back-row + .panel--banner{margin-top:0!important;}
body.${P}-pvp .back-row + .panel--banner img{height:54px!important;}
body.${P}-pvp .banner-subtitle{display:none!important;}
body.${P}-pvp .banner-badge:has(> .${P}-note-btn){padding:0 10px!important;}
body.${P}-pvp .banner-badge:has(> .${P}-note-btn):not(.${P}-note-open) > :not(.${P}-note-btn),body.${P}-pvp .${P}-note-btn + .banner-badge-title{display:none!important;}
body.${P}-pvp .banner-badge.${P}-note-open{padding-bottom:10px!important;}
.${P}-note-btn{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:36px;margin:0;padding:0;border:0;background:none;color:#dce7f7;font:700 11px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:.14em;text-transform:uppercase;text-align:left;cursor:pointer;touch-action:manipulation;}
.${P}-note-btn::after{content:"▾";font-size:14px;color:#ffd76a;}
.${P}-note-btn[aria-expanded="true"]::after{content:"▴";}
body.${P}-pvp .leader-card :is(.${P}-result,.${P}-when){white-space:nowrap;}
body.${P}-pvp .leader-card.${P}-won .${P}-result{color:#4ade80;font-weight:700;}
body.${P}-pvp .leader-card.${P}-lost .${P}-result{color:#f87171;font-weight:700;}
body.${P}-pvp .leader-card.${P}-live .${P}-result{color:#fbbf24;font-weight:700;}
body.${P}-pvp .leader-card:is(.${P}-won,.${P}-lost,.${P}-live) > .leader-left{flex:1 1 auto;min-width:0;}
body.${P}-pvp .leader-card > .${P}-view{flex:none;white-space:nowrap;text-decoration:none;min-height:36px;display:inline-flex!important;align-items:center;padding:0 12px!important;font-size:11px!important;letter-spacing:.02em!important;}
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
@media (max-width:600px){
.${P}-scores{flex-direction:column;}
.${P}-box-tabs .${P}-box-head button[aria-pressed]{display:block;}
.${P}-box-tabs .${P}-box-label,.${P}-box-tabs .${P}-box-part:not(.${P}-on){display:none!important;}
.${P}-box-tabs .${P}-box-body{grid-auto-flow:row;}
/* Recent battles, two lists side by side: a press anywhere on a card opens the battle. */
.${P}-box-recent .${P}-box-body{gap:6px;padding:8px 6px 12px;}
.${P}-box-recent .leader-avatar{display:none!important;}
.${P}-box-recent .leader-card{position:relative;padding:6px 18px 6px 8px!important;flex-wrap:wrap;gap:4px!important;}
.${P}-box-recent :is(.leader-left,.leader-left > div){min-width:0;max-width:100%;}
.${P}-box-recent .${P}-sep{display:none;}
.${P}-box-recent .${P}-when{display:block;}
.${P}-box-recent .leader-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-pvp .${P}-box-recent .leader-card > .${P}-view{position:absolute;inset:0;display:flex!important;align-items:center;justify-content:flex-end;padding:0 6px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:0!important;}
body.${P}-pvp .${P}-box-recent .leader-card > .${P}-view::after{content:"›";font-size:18px;color:#ffd76a;}
}
@media (min-width:601px){body.${P}-pvp .${P}-lay .${P}-shop .shop-list{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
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
body.${P}-pvpb #battleLogCard{scroll-margin-top:92px;}
body.${P}-pvpb .logLine{padding:4px 6px!important;}
body.${P}-pvpb .logLine.${P}-turn{margin-top:4px;}
/* A finished match: the log at its full length, whole sentences; the page scrolls. While a match runs, one screen as before. */
body.${P}-pvpb.${P}-ended .logBox{flex:none!important;height:auto!important;max-height:none!important;overflow:visible!important;}
body.${P}-pvpb.${P}-ended .logText{display:block!important;-webkit-line-clamp:none!important;white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere;line-height:1.4;font-size:13px;}

/* Adventurer's Guild: a quest is its title, objective and reward; tap for the story. Shop and ranks: short rows. */
body.${P}-adv .quests-header{gap:4px!important;margin:0 0 6px!important;}
body.${P}-adv .quests-header-text{width:100%!important;max-width:none!important;}
body.${P}-adv :is(.quest-row,.adv-shop-row){padding:7px 10px!important;gap:3px!important;}
body.${P}-adv .${P}-card{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
body.${P}-adv .quest-main-title{font-size:13px!important;margin:0!important;line-height:1.35;}
body.${P}-adv .quest-main-title::before{content:"▸";display:inline-block;width:14px;font-size:11px;opacity:.6;}
body.${P}-adv .${P}-open .quest-main-title::before{content:"▾";}
body.${P}-adv .${P}-card:not(.${P}-open) :is(.quest-main-desc,.quest-tags,.adv-shop-item-desc,.adv-shop-tags){display:none!important;}
body.${P}-adv .quest-main-desc{margin:2px 0 4px!important;}
body.${P}-adv .quest-requirements{border:0!important;background:none!important;padding:0!important;margin:0!important;gap:6px!important;}
body.${P}-adv .quest-req-label{display:none!important;}
body.${P}-adv .quest-req-text{font-size:12px!important;line-height:1.35!important;}
body.${P}-adv .quest-side{display:flex!important;align-items:center;justify-content:space-between;gap:8px!important;text-align:left!important;}
body.${P}-adv .quest-reward-label{display:none!important;}
body.${P}-adv .quest-reward{font-size:12px!important;margin:0!important;}
body.${P}-adv .quest-cooldown-box{display:flex!important;align-items:center;gap:6px;width:auto!important;padding:2px 8px!important;margin:0!important;flex:none;}
body.${P}-adv .quest-cooldown-label{font-size:0!important;margin:0!important;}
body.${P}-adv .quest-cooldown-label::before{content:"⏳";font-size:11px;}
body.${P}-adv .quest-cooldown-timer{font-size:12px!important;line-height:1.4!important;margin:0!important;}
body.${P}-adv .quest-side button{min-height:32px!important;padding:4px 12px!important;margin:0!important;flex:none;}
body.${P}-adv .adv-shop-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;}
body.${P}-adv .adv-shop-stats{margin:2px 0 0!important;}
body.${P}-adv .adv-shop-side{text-align:right!important;}
body.${P}-adv :is(.adv-shop-price,.adv-shop-limit){font-size:11px!important;margin:0 0 2px!important;}
body.${P}-adv .rank-row{display:grid!important;grid-template-columns:72px minmax(0,1fr)!important;gap:8px!important;padding:5px 10px!important;align-items:center;}
body.${P}-adv .rank-desc{font-size:11px!important;line-height:1.35!important;margin:0!important;}
body.${P}-adv .leaderboard-table :is(th,td){padding:4px 6px!important;}

/* Battle Pass: short header, smaller reward tiles. */
body.${P}-bp .bp-hero{min-height:0!important;height:auto!important;padding:0!important;margin:0 0 8px!important;}
body.${P}-bp .bp-hero__content{position:relative!important;inset:auto!important;transform:none!important;padding:8px 12px!important;}
body.${P}-bp h1{font-size:18px!important;margin:0!important;}
body.${P}-bp .bp-hero p{font-size:12px!important;margin:2px 0 6px!important;}
body.${P}-bp .hero-row{gap:6px!important;margin:0!important;}
body.${P}-bp .btn-ghost{padding:5px 10px!important;font-size:12px!important;}
body.${P}-bp .wrap{padding:8px 10px!important;}
body.${P}-bp .wrap > .card{padding:10px 12px!important;margin:0 0 8px!important;}
body.${P}-bp .title{font-size:17px!important;}
body.${P}-bp .bp-scroll{gap:6px!important;}
body.${P}-bp .level-card{padding:6px!important;min-width:84px!important;width:84px!important;box-sizing:border-box!important;}
body.${P}-bp .level-card .lvl-top{gap:3px!important;margin:0 0 4px!important;}
body.${P}-bp .level-card .lvl-badge{font-size:9px!important;padding:1px 4px!important;}
body.${P}-bp .level-card :is(.item-tile,.item-tile img){width:52px!important;height:52px!important;min-width:0!important;margin:0 auto!important;}
body.${P}-bp .level-card .item-qty{font-size:10px!important;padding:1px 4px!important;}
body.${P}-bp .level-card .scroll-arrow[disabled]{display:none!important;}
body.${P}-bp .level-card .claim-area{margin-top:4px!important;}
body.${P}-bp .claimed-tag{font-size:10px!important;padding:2px 4px!important;}

/* These pages leave 0 on the left and 20px on the right (like Collections and Achievements). */
body:is(.${P}-shop,.${P}-week,.${P}-prof,.${P}-patch){padding-left:8px!important;padding-right:8px!important;}

/* Guide: section titles like everywhere else. */
body.${P}-guide .wrap{padding:4px 8px!important;}
body.${P}-guide .panel .title{font-size:17px!important;line-height:1.3!important;margin:0!important;}
body.${P}-guide .panel h2{font-size:17px!important;line-height:1.3!important;margin:0 0 4px!important;}
body.${P}-guide .panel h3{font-size:14px!important;margin:8px 0 2px!important;}
body.${P}-guide .panel :is(p,li,.note,.tip,.callout){font-size:13px!important;line-height:1.45!important;}
body.${P}-guide .panel > .muted{font-size:12px;line-height:1.4;margin:4px 0 6px;}
body.${P}-guide .toc{gap:6px!important;margin:6px 0 0!important;}
body.${P}-guide .toc a{padding:5px 10px!important;font-size:12px!important;}

/* Weekly leaderboard: the Damage column fits on the screen (it was cut off), about 20 players per screen. */
body.${P}-week .topbar{margin:4px 0!important;font-size:12px;}
body.${P}-week .panel > .sub{font-size:12px!important;line-height:1.35!important;margin:0 0 6px!important;}
body.${P}-week #quick-rank-display{padding:8px 10px!important;margin:6px 0!important;}
body.${P}-week table.table{table-layout:fixed!important;width:100%!important;min-width:0!important;font-size:12px!important;}
body.${P}-week table.table :is(th,td){padding:3px 6px!important;}
body.${P}-week table.table th.rank{width:38px!important;}
body.${P}-week table.table th.right{width:128px!important;}
body.${P}-week table.table td.right{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:12px!important;}
body.${P}-week table.table td .btn{display:inline-block!important;max-width:100%;box-sizing:border-box;padding:5px 8px!important;font-size:12px!important;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;}

/* Player profile */
body.${P}-prof .player-profile-head{gap:12px!important;align-items:flex-start!important;}
body.${P}-prof .player-profile-head .avatar{width:64px!important;height:64px!important;flex:none!important;}
body.${P}-prof .player-profile-head .avatar img{width:100%!important;height:100%!important;}
body.${P}-prof .player-profile-head h1{margin:0!important;}
body.${P}-prof .player-profile-head .muted{font-size:12px;}
body.${P}-prof :is(.profile-guild,.profile-stats){margin-top:4px!important;gap:4px!important;}
body.${P}-prof .profile-pill{padding:3px 8px!important;font-size:11px!important;}
body.${P}-prof .sec-title{font-size:16px!important;}
body.${P}-prof .${P}-sec-head > .toggle{display:none!important;}
body.${P}-prof .titles-grid .muted{font-size:12px;grid-column:1/-1;}
body.${P}-prof .panel.section > .grid{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
body.${P}-prof .grid > .card{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;gap:10px!important;padding:5px 8px!important;min-height:0!important;}
body.${P}-prof .grid > .card :is(.thumb,.thumb img){width:40px!important;height:40px!important;min-width:0!important;}
body.${P}-prof .grid > .card .row{gap:2px 8px!important;margin:0!important;}
body.${P}-prof .grid > .card .name{font-size:13px!important;line-height:1.25;}
body.${P}-prof .grid > .card :is(.stat,.rarity-pill,.rarity){font-size:11px!important;padding:1px 6px!important;}
body.${P}-prof .grid > .card .desc{font-size:11px!important;line-height:1.35!important;margin:1px 0 0!important;display:-webkit-box;-webkit-line-clamp:2;
  -webkit-box-orient:vertical;overflow:hidden;}

/* Guild Directory */
body.${P}-gdir .guild-directory{padding:8px 10px!important;}
body.${P}-gdir .gd-hero{padding:0 0 8px!important;margin:0 0 8px!important;gap:6px!important;}
body.${P}-gdir .gd-hero .gd-kicker,body.${P}-gdir .gd-hero > .gd-button{display:none!important;}
body.${P}-gdir .gd-hero p{font-size:12px!important;line-height:1.35!important;margin:0!important;}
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
body.${P}-gdir .gd-badge{white-space:nowrap;width:max-content!important;max-width:none!important;grid-column:3;grid-row:1;justify-self:end;margin:0!important;padding:1px 7px!important;font-size:9px!important;}
body.${P}-gdir .gd-tag{grid-column:2;grid-row:1;margin:0!important;font-size:10px!important;}
body.${P}-gdir .gd-card h2{grid-column:2;grid-row:2;margin:0!important;font-size:15px!important;line-height:1.25!important;min-width:0;}
body.${P}-gdir .gd-card h2 a{font-size:15px!important;}
body.${P}-gdir .gd-card-description{grid-column:1/-1;grid-row:3;margin:4px 0 0!important;font-size:12px!important;line-height:1.35!important;min-height:0!important;height:auto!important;
  -webkit-line-clamp:2!important;}
body.${P}-gdir .gd-capacity{grid-column:1/-1;grid-row:4;margin:4px 0 0!important;padding:0!important;display:flex!important;align-items:center;gap:10px;font-size:11px;}
body.${P}-gdir .gd-capacity > span{white-space:nowrap;}
body.${P}-gdir .gd-capacity > div{flex:1;margin:0!important;}
body.${P}-gdir .gd-card-link{grid-column:3;grid-row:2;width:auto!important;min-height:30px!important;margin:2px 0 0!important;padding:3px 10px!important;font-size:0!important;}
body.${P}-gdir .gd-card-link::after{content:"View";font-size:12px;}

/* Game Updates: one short row per note instead of a four-column table that ran off the screen. */
body.${P}-patch .panel > .muted{font-size:12px;line-height:1.35;margin:0 0 6px;}
body.${P}-patch .panel table,body.${P}-patch .panel tbody{display:block!important;width:100%!important;min-width:0!important;}
body.${P}-patch .panel thead{display:none!important;}
body.${P}-patch .panel tr{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:0 8px;padding:7px 0;border-bottom:1px solid #2B2D44;}
body.${P}-patch .panel td{display:block;width:auto!important;padding:0!important;border:0!important;min-width:0;font-size:12px!important;line-height:1.35;}
body.${P}-patch .panel td.date{grid-column:1/-1;grid-row:1;font-size:10px!important;opacity:.7;}
body.${P}-patch .panel td:nth-child(2){grid-column:1;grid-row:2;overflow-wrap:anywhere;}
body.${P}-patch .panel td:nth-child(2) > div:first-child{font-size:13px;}
body.${P}-patch .panel .cat{font-size:10px!important;padding:1px 6px!important;}
body.${P}-patch .panel .viewBtn{min-height:32px;padding:4px 10px!important;font-size:12px!important;}

/* Home: page title and "Active players today" on one line each. */
body.${P}-dash .container > h1{font-size:22px!important;margin:6px 0!important;}
body.${P}-dash .active-players-today{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;
  padding:6px 12px!important;margin:0 0 8px!important;min-height:0!important;}
body.${P}-dash .active-players-today-note{display:none!important;}
body.${P}-dash .active-players-today-label{font-size:12px!important;}
body.${P}-dash .active-players-today-count{font-size:18px!important;line-height:1.3!important;}

/* Auto Summon Timers fold to their title line (0.5.0), like Auto Farm. */
${B} .${P}-as{padding:8px 10px!important;}
${B} .${P}-as > .${P}-as-head{cursor:pointer;min-height:28px;gap:8px!important;flex-wrap:nowrap!important;-webkit-tap-highlight-color:transparent;}
${B} .${P}-as > .${P}-as-head > :first-child{flex:none;font-size:14px;}
${B} .${P}-as > .${P}-as-head > :not(:first-child):not(.${P}-as-sum){display:none!important;}
.${P}-as-sum{flex:1 1 auto;min-width:0;text-align:right;font-size:12px;color:#cfd3ef;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}
.${P}-as-sum::after{content:' ▾';}
.${P}-as-open .${P}-as-sum::after{content:' ▴';}
${B} .${P}-as:not(.${P}-as-open) > :not(.${P}-as-head){display:none!important;}
/* Wave pages: one row per auto-summon timer. */
${B} .auto-summon-card{display:flex!important;align-items:center;gap:8px!important;width:100%!important;max-width:none!important;min-width:0!important;
  padding:5px 8px!important;margin:0!important;box-sizing:border-box!important;border-radius:10px!important;}
${B} .auto-summon-head{flex:1 1 0;min-width:0;gap:8px!important;margin:0!important;}
${B} .auto-summon-img{width:34px!important;height:34px!important;border-radius:8px!important;flex:none;}
${B} .auto-summon-meta{min-width:0;}
${B} .auto-summon-name{font-size:13px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${B} .auto-summon-sub{font-size:11px!important;margin:0!important;}
${B} .auto-summon-card > .auto-summon-status{flex:0 1 auto;max-width:108px;width:auto!important;margin:0!important;padding:3px 8px!important;font-size:10px!important;line-height:1.25!important;}
${B} .batch-loot-card > div:has(> .auto-summon-card){gap:4px!important;}

/* ---------- event 15, relics, forges, Black Merchant, Weekly Treasury, guild tables, world map (0.4.23) ---------- */
body:is(.${P}-bmer,.${P}-forge,.${P}-decr,.${P}-relic,.${P}-gmem,.${P}-gtre,.${P}-gled,.${P}-map){padding-left:8px!important;padding-right:8px!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .container,body:is(.${P}-gmem,.${P}-gtre,.${P}-gled,.${P}-map) .wrap,body.${P}-relic .relic-shell{padding:4px 0!important;width:auto!important;max-width:none!important;}

/* Black Merchant, Legendary Forge, Decraft: short banner, title and gold on one line, one row per item. */
body:is(.${P}-bmer,.${P}-forge,.${P}-gtre) img.banner{display:block!important;width:100%!important;height:64px!important;max-height:64px!important;min-height:0!important;object-fit:cover!important;}
body.${P}-bmer .storePanel > img.banner{height:44px!important;margin:6px 0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .topbar{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:6px 0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .topbar .title{font-size:22px!important;line-height:1.2!important;margin:0!important;}
body:is(.${P}-bmer,.${P}-forge) .topbar-ctl{width:auto!important;flex:none!important;}
body.${P}-bmer .storeHead{gap:6px!important;margin:0!important;}
body.${P}-bmer .storeDesc{font-size:12px!important;line-height:1.4!important;margin:2px 0 0!important;}
body.${P}-bmer .currencyBox{padding:4px 10px!important;margin:0!important;}
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .grid{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;margin:6px 0 0!important;}
body:is(.${P}-bmer,.${P}-forge) .cardWrap{display:block!important;margin:0!important;min-height:0!important;}
body.${P}-bmer .cardWrap > .card{margin:0!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap;align-items:center!important;gap:4px 8px!important;height:auto!important;min-height:0!important;padding:6px 8px!important;}
body.${P}-bmer .card > .row{flex:1 1 0!important;min-width:0!important;gap:10px!important;align-items:center!important;margin:0!important;}
body.${P}-bmer .card > .row > div{min-width:0;font-size:12px;line-height:1.35;}
body.${P}-bmer .card .img{width:44px!important;height:44px!important;flex:none!important;}
body.${P}-bmer .card > .row > div > *{margin:0!important;}
body.${P}-bmer .card > .actions{flex:none!important;width:auto!important;margin:0!important;padding:0!important;gap:6px!important;flex-wrap:nowrap!important;}
body.${P}-bmer .card .qty{width:46px!important;min-width:0!important;height:34px!important;padding:2px 6px!important;box-sizing:border-box!important;}
body.${P}-bmer .card .buy{width:58px!important;min-width:0!important;height:34px!important;padding:2px!important;}
body.${P}-bmer .card > .hint{flex:1 1 100%;margin:0!important;}

body.${P}-decr .note{font-size:12px!important;line-height:1.4!important;margin:0 0 6px!important;}
body.${P}-decr .grid > .card{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto!important;align-items:center!important;gap:0 10px!important;padding:6px 8px!important;min-height:0!important;text-align:left!important;}
body.${P}-decr .card > *{grid-column:1/-1;margin:0!important;text-align:left!important;font-size:11px;}
body.${P}-decr .card > .img{grid-column:1;grid-row:1/span 3;width:48px!important;height:48px!important;}
body.${P}-decr .card > .name{grid-column:2;grid-row:1;font-size:14px!important;line-height:1.3;text-align:left!important;}
body.${P}-decr .card.legendary > .name{color:#ffd45e;}
body.${P}-decr .card > .legendary-badge{display:none!important;}
body.${P}-decr .card > :is(.meta,.qty){grid-column:2;font-size:11px!important;line-height:1.35!important;text-align:left!important;}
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
body.${P}-forge .card > :is(.stats,.power,.hint,.muted){font-size:11px!important;line-height:1.4!important;text-align:left!important;}
body.${P}-forge .card > :is(.next,.matRow){grid-column:1/-1!important;}
body.${P}-forge .card > .next{display:flex!important;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:4px 8px!important;margin:4px 0 0!important;}
body.${P}-forge .card .nextTitle{margin:0!important;font-size:11px!important;}
body.${P}-forge .card .nextStats{margin:0!important;gap:4px!important;flex-wrap:wrap;}
body.${P}-forge .card .delta{padding:1px 6px!important;font-size:11px!important;}
body.${P}-forge .card > .matRow{display:flex!important;justify-content:flex-start!important;gap:4px 10px!important;margin:4px 0 0!important;}
body.${P}-forge .card .mat{display:flex!important;flex-direction:row!important;align-items:center;gap:4px!important;width:auto!important;}
body.${P}-forge .card .mat img{width:28px!important;height:28px!important;}
body.${P}-forge .card .mat .qty{margin:0!important;font-size:11px!important;}
body.${P}-forge .card > .gold{grid-column:1/span 2!important;font-size:12px!important;text-align:left!important;}
body.${P}-forge .card > .actions{grid-column:3!important;width:auto!important;padding:0!important;}
body.${P}-forge .card > .actions:not(.gold + .actions){grid-column:1/-1!important;}
body.${P}-forge .card .upgrade{width:auto!important;min-height:34px!important;padding:4px 14px!important;}

/* Relics */
body.${P}-relic .relic-hero{padding:10px 12px!important;margin:0 0 8px!important;min-height:0!important;}
body.${P}-relic .relic-hero-top{margin:0!important;min-height:0!important;}
body.${P}-relic .relic-hero .relic-kicker{display:none!important;}
body.${P}-relic .relic-hero p{font-size:12px!important;line-height:1.4!important;margin:0!important;}
body.${P}-relic .relic-summary{padding:8px 12px!important;margin:0 0 8px!important;}
body.${P}-relic .summary-head{margin:0!important;}
body.${P}-relic .summary-head strong{font-size:13px!important;}
body.${P}-relic .summary-grid{margin:4px 0!important;gap:4px!important;}
body.${P}-relic .summary-empty{padding:0!important;font-size:12px!important;}
body.${P}-relic .summary-foot{margin:0!important;}
body.${P}-relic .collection-row{margin:0 0 8px!important;}
body.${P}-relic .collection-spine{padding:8px 12px!important;gap:4px!important;}
body.${P}-relic .collection-spine > div:first-child > span{display:none!important;}
body.${P}-relic .collection-spine h2{font-size:17px!important;line-height:1.25!important;margin:0!important;}
body.${P}-relic .collection-side{gap:10px!important;margin:0!important;}
body.${P}-relic .collection-progress strong{font-size:12px!important;}
body.${P}-relic .collection-progress .progress-track{height:4px!important;margin:2px 0!important;}
body.${P}-relic .collection-progress small{font-size:11px!important;}
body.${P}-relic .collection-toggle{min-height:34px!important;padding:4px 14px!important;}
body.${P}-relic .relic-row{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;padding:4px 8px 8px!important;}
body.${P}-relic .relic-row[hidden]{display:none!important;}
body.${P}-relic .relic-card{grid-template-columns:40px minmax(0,1fr)!important;align-items:center!important;gap:0 10px!important;padding:5px 8px!important;min-height:0!important;}
body.${P}-relic .relic-art{width:40px!important;height:40px!important;min-height:0!important;}
body.${P}-relic .relic-art img{width:36px!important;height:36px!important;max-height:none!important;object-fit:contain!important;}
body.${P}-relic .relic-info{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 8px;}
body.${P}-relic .relic-info > *{margin:0!important;}
body.${P}-relic .relic-info h3{grid-column:1;grid-row:1;font-size:13px!important;line-height:1.3!important;}
body.${P}-relic .relic-tier{grid-column:2;grid-row:1;font-size:9px!important;}
body.${P}-relic .relic-lines{grid-column:1;grid-row:2;display:flex!important;flex-direction:row!important;flex-wrap:wrap;gap:0 8px!important;}
body.${P}-relic .relic-lines span{font-size:11px!important;}
body.${P}-relic .relic-meta{grid-column:2;grid-row:2;justify-self:end;}
body.${P}-relic .relic-meta span{padding:0 6px!important;font-size:9px!important;}

/* Weekly Treasury (weekly_deals.php; the page has no top bar) */
body.${P}-deal .shell{padding:8px!important;width:auto!important;}
body.${P}-deal .topbar{margin:0 0 6px!important;}
body.${P}-deal .topbar .back{min-height:36px!important;padding:4px 12px!important;font-size:13px!important;}
body.${P}-deal .hero{padding:10px 12px!important;margin:0 0 8px!important;min-height:0!important;}
body.${P}-deal :is(.hero,.section-head) .eyebrow{display:none!important;}
body.${P}-deal .hero h1{font-size:22px!important;line-height:1.2!important;margin:0!important;}
body.${P}-deal .hero-copy{font-size:12px!important;line-height:1.4!important;margin:4px 0 6px!important;}
body.${P}-deal .hero-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin:0!important;}
body.${P}-deal .hero-stat{padding:5px 10px!important;min-height:0!important;}
body.${P}-deal .hero-stat span{font-size:10px!important;}
body.${P}-deal .hero-stat strong{font-size:14px!important;margin:0!important;}
body.${P}-deal .section-head{flex-direction:row!important;align-items:baseline!important;justify-content:space-between!important;margin:8px 0 6px!important;gap:8px!important;}
body.${P}-deal .section-head h2{font-size:17px!important;margin:0!important;}
body.${P}-deal .section-head p{font-size:11px!important;margin:0!important;}
body.${P}-deal .deal-grid{gap:6px!important;}
body.${P}-deal .deal-card{display:grid!important;grid-template-columns:56px minmax(0,1fr) auto!important;align-items:start;align-content:start;gap:2px 10px!important;padding:8px 10px!important;min-height:0!important;width:auto!important;}
body.${P}-deal .deal-content{display:contents!important;}
body.${P}-deal .deal-card :is(.deal-meta,.deal-title,.deal-description,.reward-list,.options,.deal-footer){margin:0!important;}
body.${P}-deal .deal-art{grid-column:1;grid-row:1/span 2;width:56px!important;height:56px!important;min-height:0!important;aspect-ratio:auto!important;border-radius:8px;overflow:hidden;}
body.${P}-deal .deal-art::after,body.${P}-deal .deal-art::before{display:none!important;}
body.${P}-deal .deal-art img{min-height:0!important;position:static!important;display:block;width:100%!important;height:100%!important;object-fit:cover!important;}
body.${P}-deal .deal-title{grid-column:2;grid-row:1;font-size:15px!important;line-height:1.3!important;min-height:0!important;}
body.${P}-deal .deal-meta{grid-column:3;grid-row:1/span 2;flex-direction:column!important;align-items:flex-end!important;gap:3px!important;}
body.${P}-deal .deal-meta .pill{padding:1px 7px!important;font-size:9px!important;min-height:0!important;}
body.${P}-deal .deal-description{grid-column:2;grid-row:2;font-size:11px!important;line-height:1.35!important;min-height:0!important;}
body.${P}-deal .deal-content > :is(.reward-list,.options,.deal-footer){grid-column:1/-1;}
body.${P}-deal .deal-card .reward-list{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:4px!important;}
body.${P}-deal .deal-card .reward-chip{flex:none!important;width:auto!important;padding:2px 8px 2px 3px!important;gap:5px!important;font-size:11px!important;min-height:0!important;}
body.${P}-deal .options{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;max-height:none!important;}
body.${P}-deal .option-inner{height:100%;box-sizing:border-box;padding:6px 8px!important;}
body.${P}-deal .option-name{font-size:12px!important;line-height:1.3!important;margin:0 0 3px!important;}
body.${P}-deal .option .reward-chip{border:0!important;background:none!important;padding:0!important;}
body.${P}-deal .deal-footer{display:flex!important;align-items:center!important;justify-content:space-between!important;padding:4px 0 0!important;border:0!important;}
body.${P}-deal .deal-footer .price > span{display:none!important;}
body.${P}-deal .deal-footer .price strong{font-size:15px!important;}
body.${P}-deal .deal-footer .buy{min-height:36px!important;padding:4px 16px!important;font-size:13px!important;}

/* Guild Members: the eight columns lay on top of each other. Two lines per member; a tap adds the joined date. */
body.${P}-gmem .hdr{gap:4px 10px!important;}
body.${P}-gmem .hdr > img{width:36px!important;height:36px!important;}
body.${P}-gmem .hdr .title{flex:1 1 0;min-width:0;font-size:17px!important;}
body.${P}-gmem .hdr > .muted{flex:1 1 100%;font-size:12px;}
body.${P}-gmem :is(table,tbody){display:block!important;width:100%!important;min-width:0!important;}
body.${P}-gmem thead{display:none!important;}
body.${P}-gmem tbody tr{display:flex!important;flex-wrap:wrap;align-items:center;gap:0 10px;padding:5px 0;border-bottom:1px solid #2a2c40;cursor:pointer;-webkit-tap-highlight-color:transparent;}
body.${P}-gmem tbody td{display:block;width:auto!important;padding:0!important;border:0!important;font-size:11px!important;line-height:1.5;white-space:nowrap;}
body.${P}-gmem tbody td:nth-child(1){flex:1 1 75%;min-width:0;font-size:13px!important;}
body.${P}-gmem tbody td:nth-child(1) > div{min-width:0;}
body.${P}-gmem tbody td:nth-child(1) a{min-width:0;overflow:hidden;text-overflow:ellipsis;}
body.${P}-gmem tbody .avatar{width:26px!important;height:26px!important;flex:none;}
body.${P}-gmem tbody .role{padding:1px 7px!important;font-size:10px!important;}
body.${P}-gmem tbody td:nth-child(6){order:1;margin-left:34px;}
body.${P}-gmem tbody td:nth-child(7){order:2;}
body.${P}-gmem tbody td:nth-child(8){order:3;}
body.${P}-gmem tbody td:nth-child(4){order:4;}
body.${P}-gmem tbody td:nth-child(5){order:5;margin-left:auto;}
body.${P}-gmem tbody td:nth-child(3){order:6;flex:1 1 100%;padding-left:34px!important;}
body.${P}-gmem tbody td:nth-child(n+9){order:7;}
body.${P}-gmem tbody tr:not(.${P}-open) td:nth-child(3){display:none;}
@media (max-width:360px){body.${P}-gmem tbody tr{column-gap:6px;}body.${P}-gmem tbody td:nth-child(n+3){font-size:10px!important;}body.${P}-gmem tbody td:nth-child(6){margin-left:0;}}
body.${P}-gmem tbody td:nth-child(6)::before{content:"Lv ";color:#9aa0be;}
body.${P}-gmem tbody td:nth-child(8)::before{content:"PvP ";color:#9aa0be;}
body.${P}-gmem tbody td:nth-child(4)::before{content:"Contrib. ";color:#9aa0be;}
body.${P}-gmem tbody td:nth-child(3)::before{content:"Joined ";}

/* Treasury and its ledger: who, resource and amount on one line; kind, note and time under it. */
body.${P}-gled .panel > h2{font-size:22px!important;line-height:1.2!important;}
body.${P}-gled .filters{gap:6px!important;margin:0 0 6px!important;}
body:is(.${P}-gtre,.${P}-gled) table:has(th:nth-child(6)),body:is(.${P}-gtre,.${P}-gled) table:has(th:nth-child(6)) tbody{display:block!important;width:100%!important;min-width:0!important;}
body:is(.${P}-gtre,.${P}-gled) table:has(th:nth-child(6)) thead{display:none!important;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)){display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:baseline;gap:0 8px;padding:5px 0;border-bottom:1px solid #2a2c40;}
body:is(.${P}-gtre,.${P}-gled) tr > td:nth-last-child(6):first-child{grid-column:3/-1;grid-row:2;justify-self:end;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td{display:block;width:auto!important;padding:0!important;border:0!important;font-size:11px!important;line-height:1.45;color:#9aa0be;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td:nth-child(2){grid-column:1/span 2;grid-row:1;min-width:0;font-size:13px!important;color:#EDEFF6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td:nth-child(3){grid-column:1;grid-row:2;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td:nth-child(4){grid-column:3;grid-row:1;text-transform:capitalize;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td:nth-child(5){grid-column:4;grid-row:1;font-size:13px!important;font-variant-numeric:tabular-nums;color:#EDEFF6;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td.pos{color:#7ee09a;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td.neg{color:#ff8f8f;}
body:is(.${P}-gtre,.${P}-gled) tr:has(> td:nth-child(6)) > td:nth-child(6){grid-column:2;grid-row:2;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
body.${P}-gled .pagi{flex-wrap:nowrap!important;justify-content:flex-start!important;overflow-x:auto;gap:4px!important;margin:8px 0 0!important;scrollbar-width:none;}
body.${P}-gled .pagi > *{flex:none!important;padding:6px 10px!important;font-size:12px!important;}
body.${P}-gtre .emblem{width:44px!important;height:44px!important;}
body.${P}-gtre .panel .row .row > div > div:first-child{font-size:17px!important;}
body.${P}-gtre .panel > .row{margin-top:6px!important;gap:6px!important;}
body.${P}-gtre .panel .muted{font-size:12px;}
body.${P}-gtre .panel > h3{font-size:16px!important;margin:0 0 6px!important;}
body.${P}-gtre .wrap > .grid{gap:0!important;}
body.${P}-gtre table:not(:has(th:nth-child(3))) :is(th,td){padding:4px 8px!important;font-size:13px!important;}
body.${P}-gtre .panel > .grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;}
body.${P}-gtre .panel > .grid > br{display:none!important;}
body.${P}-gtre .panel input{width:100%!important;height:36px!important;padding:4px 10px!important;box-sizing:border-box!important;}
body.${P}-gtre .qd{padding:6px 8px!important;font-size:12px!important;}

/* Guild page: buildings as short rows. */
body.${P}-gd-guild .panel table :is(th,td){padding:4px 8px!important;font-size:13px!important;}

/* World map: smaller pins, so they no longer cover each other's names. */
body.${P}-map .wrap > h2{font-size:22px!important;margin:4px 0!important;}
body.${P}-map .intro{font-size:12px!important;line-height:1.4!important;margin:0 0 8px!important;}
body.${P}-map .pin .icon{width:46px!important;height:46px!important;}
body.${P}-map .pin{width:auto!important;}
body.${P}-map .legend{font-size:12px!important;margin-top:6px!important;}

/* ---------- winter event, "The Winter That Stole Midnight" (event_page.php?event=15) ---------- */
/* Matched by its own sections (:has), so other events are left alone and content that arrives later is styled too. */
body.${P}-evt:has(#content > #court) .hero{border-radius:12px 12px 0 0!important;}
body.${P}-evt:has(#content > #court) main > header{padding:8px 4px!important;}
body.${P}-evt:has(#content > #court) .hero .copy{padding:56px 14px 10px!important;}
body.${P}-evt:has(#content > #court) .hero h1{font-size:24px!important;letter-spacing:0!important;margin:2px 0 4px!important;}
body.${P}-evt:has(#content > #court) .hero .copy p{font-size:12px!important;line-height:1.4!important;margin:0!important;max-width:none!important;}
body.${P}-evt:has(#content > #court) .over{font-size:9px!important;}
body.${P}-evt:has(#content > #court) main > nav{padding:0 4px!important;gap:2px!important;justify-content:flex-start!important;scrollbar-width:none!important;}
body.${P}-evt:has(#content > #court) main > nav :is(a,button){padding:11px 8px!important;font-size:14px!important;}
body.${P}-evt:has(#content > #court) section{margin-top:8px!important;padding:10px 12px!important;scroll-margin-top:8px;}
body.${P}-evt:has(#content > #court) section h2{font-size:19px!important;line-height:1.2!important;margin:2px 0 6px!important;}
body.${P}-evt:has(#content > #court) section h3{font-size:15px!important;margin:4px 0!important;}
body.${P}-evt:has(#content > #court) section p{font-size:12px!important;line-height:1.4!important;margin:2px 0 8px!important;}
body.${P}-evt:has(#content > #court) .note{font-size:11px!important;margin:8px 0 0!important;}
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
body.${P}-evt:has(#content > #court) .foe span{grid-column:3;grid-row:1/span 2;margin:0!important;padding:2px 6px!important;font-size:9px!important;}
body.${P}-evt:has(#content > #court) .raid-clock{flex:none;width:92px;padding:4px 6px!important;font-size:11px!important;}
/* Carousel: ten prizes in two rows of five, the wish buttons between them. */
body.${P}-evt:has(#content > #court) #parcels{margin:6px 0!important;}
body.${P}-evt:has(#content > #court) #parcels button{min-width:48px!important;padding:5px 2px!important;gap:2px!important;font-size:12px!important;}
body.${P}-evt:has(#content > #court) #parcels .icon{width:32px!important;}
body.${P}-evt:has(#content > #court) #wheel{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) #wheel .hub{grid-area:2/1/3/6!important;padding:6px!important;}
body.${P}-evt:has(#content > #court) #pityTrack{margin:4px auto 8px!important;}
body.${P}-evt:has(#content > #court) .hub small{padding-top:4px!important;}
body.${P}-evt:has(#content > #court) .prize{min-height:0!important;padding:5px 2px!important;gap:3px!important;align-content:start!important;}
body.${P}-evt:has(#content > #court) .prize .icon{width:34px!important;height:34px!important;}
body.${P}-evt:has(#content > #court) .prize b{font-size:10px!important;line-height:1.2!important;overflow-wrap:anywhere;}
body.${P}-evt:has(#content > #court) .prize small{font-size:8px!important;padding:0!important;}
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
body.${P}-evt:has(#content > #court) :is(#covenant,#winter-store) small{font-size:11px!important;margin:1px 0 0!important;}
body.${P}-evt:has(#content > #court) :is(#pass-back,#pass-forward){min-height:36px;padding:4px 14px!important;}
body.${P}-evt:has(#content > #court) .pass-row > span{margin-top:4px!important;font-size:11px!important;}
body.${P}-evt:has(#content > #court) .pass-row button{padding:3px 2px!important;gap:2px!important;}
body.${P}-evt:has(#content > #court) .pass-row .icon{width:26px!important;height:26px!important;}
body.${P}-evt:has(#content > #court) .pass-offers{gap:6px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article{grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto!important;align-items:center;gap:0 10px!important;padding:6px 10px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > h3{grid-column:1;grid-row:1;margin:0!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > div{grid-column:1/-1;grid-row:2;display:flex;flex-wrap:wrap;gap:2px 12px;}
body.${P}-evt:has(#content > #court) .pass-offers article span{margin:2px 0!important;font-size:12px!important;gap:5px!important;}
body.${P}-evt:has(#content > #court) .pass-offers .icon{width:26px!important;height:26px!important;}
body.${P}-evt:has(#content > #court) .pass-offers article > small{grid-column:2;grid-row:1;}
body.${P}-evt:has(#content > #court) .pass-offers article > button{grid-column:1/-1;grid-row:3;margin:3px 0 0!important;padding:6px!important;min-height:34px;font-size:12px!important;}
/* Daily login, standings, trophies. */
body.${P}-evt:has(#content > #court) #days{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) #days button{min-height:0!important;padding:5px 2px!important;gap:2px!important;font-size:10px!important;line-height:1.2;align-content:start;}
body.${P}-evt:has(#content > #court) #days span{font-size:12px!important;}
body.${P}-evt:has(#content > #court) #days .icon{width:34px!important;height:34px!important;}
body.${P}-evt:has(#content > #court) .standing{padding:4px 0!important;font-size:12px!important;}
body.${P}-evt:has(#content > #court) .guild-medal{width:24px!important;height:24px!important;}
body.${P}-evt:has(#content > #court) .reward-boards{margin-top:8px!important;gap:4px!important;}
body.${P}-evt:has(#content > #court) .ec-ranking-board{padding:0!important;margin:0!important;}
body.${P}-evt:has(#content > #court) .ranking-prizes summary{padding:8px 0!important;font-size:15px!important;}
body.${P}-evt:has(#content > #court) .winter-podium img{width:56px!important;margin-bottom:2px!important;}
/* Its popups (rules, stages, rewards, carousel prizes). The game sets position:relative on every dialog, which undoes the
   browser's fixed placement: the popup sat at the top of the page while you were further down (0.4.24). */
body.${P}-evt dialog#popup:has(> #subject):modal{position:fixed!important;inset:0!important;margin:auto!important;}
body.${P}-evt dialog#popup:has(> #subject){padding:14px!important;}
body.${P}-evt dialog#popup:has(> #subject):has(.results){width:min(94vw,440px)!important;max-width:none!important;}
body.${P}-evt dialog#popup:has(> #subject) > .over{display:block;margin-right:44px;}
body.${P}-evt dialog#popup:has(> #subject) .results{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;margin:0 0 8px!important;}
body.${P}-evt dialog#popup:has(> #subject) .results:has(> :nth-child(2)){grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-evt dialog#popup:has(> #subject) .results > div{display:grid!important;grid-template-columns:auto minmax(0,1fr);justify-items:start!important;align-items:center;gap:0 8px!important;
  padding:5px 8px!important;text-align:left!important;font-size:12px!important;line-height:1.25;}
body.${P}-evt dialog#popup:has(> #subject) .results .icon{width:32px!important;height:32px!important;}
body.${P}-evt dialog#popup:has(> #subject) > h2{font-size:19px!important;margin:2px 36px 6px 0!important;}
body.${P}-evt dialog#popup:has(> #subject) h3{font-size:15px!important;margin:8px 0 2px!important;}
body.${P}-evt dialog#popup:has(> #subject) p{font-size:13px!important;line-height:1.45!important;margin:2px 0 6px!important;}

/* ---------- Auto Farm, wave page at LV 400+ (0.4.6) ---------- */
/* Folded: only the game's own header line (title, state badge) plus our progress text; tap it to open. The game's
   Hide button (its own cookie fold, which still leaves six progress bars) is hidden while folded. */
${B} #autoFarmPanel.${P}-af{gap:8px!important;}
${B} #autoFarmPanel.${P}-af > .${P}-af-head{flex-wrap:nowrap!important;gap:8px!important;cursor:pointer;min-height:32px;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;}
${B} #autoFarmPanel.${P}-af > .${P}-af-head > div:first-child{flex:none;white-space:nowrap;}
${B} #autoFarmPanel.${P}-af > .${P}-af-head > div:last-child{flex:none;flex-wrap:nowrap!important;gap:6px!important;}
${B} #autoFarmPanel.${P}-af > .${P}-af-head::after{content:"\\25BE\\FE0E";flex:none;font-size:13px;opacity:.7;}
${B} #autoFarmPanel.${P}-af:not(.${P}-af-open) > .${P}-af-head::after{content:"\\25B8\\FE0E";}
.${P}-af-sum{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right;
  font:600 12px/1.2 system-ui,-apple-system,sans-serif;color:#cdd1ea;font-variant-numeric:tabular-nums;}
${B} #autoFarmPanel.${P}-af:not(.${P}-af-open) > :not(.${P}-af-head){display:none!important;}
${B} #autoFarmPanel.${P}-af:not(.${P}-af-open) #afToggleBtn{display:none!important;}
${B} #autoFarmPanel.${P}-af.${P}-af-open .${P}-af-sum{display:none;}
/* Open: progress bars two per row, settings two per row, inputs 16px (no iOS zoom). */
${B} #autoFarmPanel.${P}-af .af-mini-bars{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px!important;}
${B} #autoFarmPanel.${P}-af .af-mini-item{min-width:0!important;padding:6px 8px!important;}
${B} #autoFarmPanel.${P}-af .af-mini-top{margin-bottom:4px!important;font-size:11px!important;gap:4px!important;}
${B} #autoFarmPanel.${P}-af .af-mini-top > span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
${B} #autoFarmPanel.${P}-af .af-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important;}
${B} #autoFarmPanel.${P}-af .af-field{min-width:0!important;}
${B} #autoFarmPanel.${P}-af .af-field input:not([type=range]),${B} #autoFarmPanel.${P}-af .af-field select,
${B} #autoFarmPanel.${P}-af .af-group-input{font-size:16px!important;min-width:0;box-sizing:border-box;}
${B} #autoFarmPanel.${P}-af .af-actions .btn{min-height:40px;}

/* ---------- HP / Mana card, wave page (0.4.7) ---------- */
/* The game's .player-resources (two 18px bars, label / bar / numbers stacked at <=700px) as one line: two halves,
   each "label numbers" over a 7px bar, like #vmi-vitals on the battle page. The game's own nodes and fill colours. */
${B} .player-resources{display:flex!important;gap:12px!important;margin:6px 0 10px!important;padding:8px 10px!important;
  border-radius:10px!important;box-shadow:none!important;max-width:none!important;}
${B} .player-resources > .res-row{flex:1 1 0!important;min-width:0!important;margin:0!important;display:grid!important;
  grid-template-columns:auto minmax(0,1fr);grid-template-areas:"label meta" "bar bar";column-gap:6px!important;row-gap:4px!important;
  align-items:baseline!important;}
${B} .player-resources .res-label{grid-area:label;flex:none!important;gap:4px!important;font:600 12px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif!important;
  letter-spacing:0!important;}
${B} .player-resources .res-meta{grid-area:meta;flex:none!important;text-align:left!important;min-width:0;overflow:hidden;text-overflow:ellipsis;
  font:600 12px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif!important;font-variant-numeric:tabular-nums;}
${B} .player-resources .res-bar{grid-area:bar;height:7px!important;border-radius:4px!important;border:0!important;box-shadow:none!important;
  background:rgba(255,255,255,.12)!important;}
${B} .player-resources .res-fill{border-radius:4px!important;box-shadow:none!important;}

/* ---------- chat (0.4.0, every page) ---------- */
/* The game's chat panel has no backdrop: a tap outside it did nothing. This transparent-dim layer sits just
   under the chat (z 10050) while it is open; a tap on it closes the chat, like the drawers' backdrops. */
#${P}-chat-shield{position:fixed;inset:0;z-index:10049;background:rgba(0,0,0,.35);touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;}
#${P}-chat-shield[hidden]{display:none!important;}

/* ---------- battle bottom bar (0.4.0) ---------- */
body.${P}-dk{padding-bottom:calc(var(--${P}-sheet-h,0px) + var(--${P}-float-h,0px) + 14px)!important;}
body.${P}-dk #nav_fab,body.${P}-dk #openQuickSetDrawerBtn,body.${P}-dk #openBattleDrawerBtn,body.${P}-dk #gcw_toggle{display:none!important;}
body.${P}-dk #gcw_container{bottom:calc(var(--${P}-sheet-h,0px) + 8px)!important;}
#${P}-dock{position:fixed;left:0;right:0;bottom:0;z-index:9990;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;
  padding:6px 8px max(6px,env(safe-area-inset-bottom));background:#0d0f15;
  border-top:1px solid rgba(255,255,255,.16);border-radius:14px 14px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.55);
  color:#e6e9ff;font:13px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-text-size-adjust:100%;
  touch-action:manipulation;}
#${P}-dock *{box-sizing:border-box;}
#${P}-dock [hidden]{display:none!important;}
#${P}-dock .${P}-head{min-height:40px;gap:6px;}
/* 0.4.16 (user request): the title is centered in the bar. Three columns: ☰ / ↩ on the left, the title, ▴ / ⋯ on the
   right. Each side column is at least as wide as its buttons and otherwise both share the rest equally, so the title sits
   in the middle of the bar whenever it fits (a long one is still cut with …). */
#${P}-dock .${P}-head{display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);}
.${P}-hside{display:flex;align-items:center;gap:6px;min-width:0;}
.${P}-hside.${P}-hright{justify-content:flex-end;}
#${P}-dock .${P}-title{align-items:center;text-align:center;}
#${P}-dock .${P}-title > *{max-width:100%;}
#${P}-dock .${P}-hbtn{height:40px;}
#${P}-dock .${P}-pop{padding:0;}
#${P}-dock .${P}-title{cursor:default;}
#${P}-dock.${P}-has-nav .${P}-title{cursor:pointer;}
.${P}-sub.${P}-err{color:#ffad9e;opacity:1;}
.${P}-dslot:empty{display:none;}
/* The Wave Navigator, moved into the bar: no floating panel, no drag header (its taps can't land under the top
   bar any more), no footer; its status line is shown in the bar's head instead. !important beats the inline
   left/top/transform a saved drag position writes. CSS only from here: the Navigator rebuilds its cards after
   every hit, so nothing inside it is marked or moved. */
#${P}-dock #vwn02-root.${P}-docked{position:static!important;left:auto!important;right:auto!important;top:auto!important;
  bottom:auto!important;transform:none!important;width:auto!important;max-width:none!important;z-index:auto!important;
  margin:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;
  overflow:visible!important;color:#e9f0e4;}
#${P}-dock #vwn02-root.${P}-docked .vwn-head,#${P}-dock #vwn02-root.${P}-docked .vwn-info,
#${P}-dock #vwn02-root.${P}-docked .vwn-foot{display:none!important;}
#${P}-dock #vwn02-root.${P}-docked .vwn-content{display:block!important;padding:0!important;}
#${P}-dock #vwn02-root.${P}-docked button.vwn-card:disabled{opacity:.45!important;}
/* Collapsed: one strip, previous | next. Each half is the Navigator's own card button (≥48px tall). */
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-hand{display:grid!important;grid-template-columns:1fr 1fr!important;
  gap:6px!important;min-height:48px;align-items:stretch!important;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-hand:empty::before{content:"Loading encounters…";grid-column:1/-1;
  align-self:center;text-align:center;font-size:12px;opacity:.7;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card:not([data-offset="-1"]):not([data-offset="1"]),
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-tip{display:none!important;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card{display:grid!important;
  grid-template-columns:20px minmax(0,1fr) auto;grid-template-areas:"pos name name" "pos state timer";align-items:center;
  column-gap:6px;row-gap:1px;min-height:48px;padding:4px 8px!important;text-align:left!important;opacity:1;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card[data-offset="1"]{grid-template-columns:minmax(0,1fr) auto 20px;
  grid-template-areas:"name name pos" "state timer pos";}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card > :not(.vwn-position):not(.vwn-name):not(.vwn-state):not(.vwn-timer){display:none!important;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-position{grid-area:pos;margin:0!important;font-size:0!important;
  line-height:1;text-align:center;color:#f1c46b;}
/* 0.4.1: iOS drew ◀ ▶ as blue emoji boxes, the same look as the back button. \FE0E forces the plain glyph, which
   can be coloured: gold with a glow, plus a gold edge on the arrow's side of each half. */
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card[data-offset="-1"] .vwn-position::before{content:"\\25C0\\FE0E";}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card[data-offset="1"] .vwn-position::before{content:"\\25B6\\FE0E";}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-position::before{font-size:20px;line-height:1;color:#ffd36b;
  font-family:system-ui,-apple-system,'Segoe UI',sans-serif;
  text-shadow:0 0 4px rgba(255,214,107,.95),0 0 10px rgba(255,180,60,.75),0 0 18px rgba(255,160,40,.45);}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card[data-offset="-1"]{border-left:3px solid #f1c46b!important;
  box-shadow:inset 8px 0 12px -8px rgba(255,190,70,.55)!important;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card[data-offset="1"]{border-right:3px solid #f1c46b!important;
  box-shadow:inset -8px 0 12px -8px rgba(255,190,70,.55)!important;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card:disabled .vwn-position::before{text-shadow:none;color:#9a8a5c;}
/* 0.4.1: the back button is a text chip ("↩ Event", "↩ Wave", "↩ Dungeon"), so it can't be read as "previous". */
#${P}-dock .${P}-hbtn.${P}-backchip{min-width:0;padding:0 10px;border-radius:20px;font-size:13px;font-weight:600;
  white-space:nowrap;color:#cfd4ff;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-name{grid-area:name;min-height:0!important;margin:0!important;
  font-size:13px!important;line-height:17px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-state{grid-area:state;min-height:0!important;margin:0!important;
  font-size:0!important;line-height:15px;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-state.is-damaged::before{content:"✓";font-size:13px;font-weight:800;color:#7fe3a1;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-timer{grid-area:timer;justify-self:end;margin:0!important;
  font-size:11px!important;line-height:15px;white-space:nowrap;}
/* Expanded: the Navigator's own 3-card hand, scrolling inside the bar if it gets tall (loot grid open). */
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-content{max-height:min(55vh,440px);max-height:min(55dvh,440px);
  overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-hand{grid-template-columns:1fr 1.28fr 1fr!important;gap:6px!important;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-card[data-offset="-2"],
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-card[data-offset="2"]{display:none!important;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-art{height:54px!important;}

/* ---------- battle page (0.3.1) ---------- */
${T} .battle-grid,${T} .right-col{gap:10px!important;}
${T} .battle-card{padding:12px!important;gap:10px!important;}
${T} .battle-actions-card{padding:10px!important;gap:8px!important;}
${T} .battle-actions-body{gap:8px!important;}
${T} .fx-inline > span{display:none!important;}
${T} .fx-inline .btn{margin:0!important;}
${T} .${P}-atk,#${P}-vitals,${T} .${P}-fold-box,${T} #monsterImage{touch-action:manipulation;}
/* Basic attacks: one row, short name over the stamina cost. The game's text stays in the DOM
   (font-size:0); the labels are data attributes read by ::before / ::after. */
${T} .${P}-atk{display:grid!important;grid-template-columns:repeat(var(--${P}-atk-n,5),minmax(0,1fr))!important;
  gap:5px!important;align-items:stretch!important;}
${T} .${P}-atk > .${P}-atk-btn{box-sizing:border-box!important;margin:0!important;width:auto!important;
  min-width:0!important;max-width:none!important;flex:none!important;min-height:46px!important;height:auto!important;
  padding:4px 2px!important;font-size:0!important;line-height:1.15!important;display:flex!important;
  flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;
  white-space:nowrap!important;overflow:hidden!important;}
${T} .${P}-atk-btn::before{content:attr(data-vmi-name);font-size:var(--${P}-atk-fs,11px);font-weight:600;max-width:100%;
  overflow:hidden;text-overflow:ellipsis;}
${T} .${P}-atk-btn::after{content:attr(data-vmi-cost);font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;}
/* While the game locks the buttons (1 s), its spinner (also ::after) replaces the cost. */
${T} .${P}-atk-btn.is-loading::after{content:''!important;font-size:0!important;}
/* Class skills (ID > 0): 0.4.14: one compact chip each, right under the attack buttons ("[icon] Judgment Seal · 30 MP"),
   still the game's own button (CSS only). The "Class Skills" / "Active Skills" headings are hidden; several skills sit in
   one swipeable row. Was a ~120px block of heading + 88px tile. */
${T} div:not([class]):has(+ .class-skill-bar),${T} .class-skill-bar > div:not([class]){display:none!important;}
${T} .class-skill-bar{flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;margin-top:0!important;
  scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;}
${T} .class-skill-bar::-webkit-scrollbar{display:none;}
${T} .class-skill-bar .skill-slot{flex:0 0 auto!important;width:auto!important;max-width:100%;margin:0!important;
  display:inline-flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;
  min-height:40px;padding:4px 12px 4px 6px!important;border-radius:999px!important;box-shadow:none!important;white-space:nowrap!important;}
${T} .class-skill-bar .skill-icon-wrap{order:-1;flex:none;width:28px!important;height:28px!important;margin:0!important;}
${T} .class-skill-bar .skill-icon-wrap img{width:100%!important;height:100%!important;}
${T} .class-skill-bar .skill-name{margin:0!important;font-size:13px!important;font-weight:700;line-height:1.2!important;white-space:nowrap!important;}
${T} .class-skill-bar .skill-cost{margin:0!important;font-size:12px!important;line-height:1.2!important;opacity:.85;white-space:nowrap!important;}
${T} .class-skill-bar .skill-cost::before{content:"· ";}
/* Dead monster, loot unclaimed: the game's Claim Loot button, moved under the Action card. */
${T} #loot-button.${P}-lootbtn{display:block;width:100%!important;min-height:46px;margin:0!important;font-size:15px!important;}
/* HP / MP strip under the attack buttons, with the game's heal buttons moved into it.
   Class names are shared with the wave page (Handoff 2): keep them stable. */
#${P}-vitals{box-sizing:border-box;margin:0;display:flex;flex-direction:column;gap:5px;
  color:#e6e9ff;font:600 12px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif;}
#${P}-vitals [hidden]{display:none!important;}
.${P}-vrow{display:flex;gap:10px;}
.${P}-v{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:3px;}
.${P}-v > span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}
.${P}-v > i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;}
.${P}-v > i > b{display:block;height:100%;width:0;border-radius:4px;background:#3fbf6a;transition:width .25s;}
.${P}-hp.${P}-low > i > b{background:#e0533d;}
.${P}-hp.${P}-low > span,.${P}-hp.${P}-dead > span{color:#ff9a8a;}
.${P}-mp > i > b{background:#4a63e8;}
.${P}-vnote{font-size:11px;font-weight:500;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;}
.${P}-vstats{display:flex;gap:10px;}
.${P}-vstats > span{min-width:0;overflow:hidden;text-overflow:ellipsis;}
.${P}-vnote .${P}-warn,.${P}-vnote.${P}-warn{color:#ffd27a;opacity:1;}
.${P}-vnote.${P}-danger{color:#ff9a8a;opacity:1;font-weight:700;white-space:normal;}
.${P}-heal{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0!important;}
#${P}-vitals .${P}-heal .inline-chips{margin:0!important;gap:6px!important;align-items:center;}
#${P}-vitals .${P}-heal button{margin:0!important;min-height:36px;}
/* Smaller monster art: a 120px banner instead of a ~370px square. Tap it for the full picture. */
${T} #monsterImage.${P}-mimg{height:120px!important;max-height:none!important;object-fit:cover!important;
  object-position:center 30%!important;padding:0!important;margin:2px auto!important;}
${T} #monsterImage.${P}-mimg.${P}-mimg-full{height:auto!important;object-fit:contain!important;}
/* Folded sections: the card itself is clipped to its heading line, so the game can rewrite the card's
   content (leaderboard and log after every hit) without undoing the fold. The summary on the right is a
   CSS variable on the card, which also survives those rewrites. */
${T} .${P}-fold-box{position:relative!important;cursor:pointer;-webkit-tap-highlight-color:transparent;}
${T} .${P}-fold-box:not(.${P}-unfold){max-height:40px!important;overflow:hidden!important;box-sizing:border-box!important;
  padding-top:10px!important;padding-bottom:10px!important;}
/* flex:none: the leaderboard card is a flex column, and with overflow:hidden its heading would shrink to 0. */
${T} .${P}-fold-box:not(.${P}-unfold) > strong:first-child{display:block;flex:none!important;font-size:14px;line-height:20px;
  min-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:48%;}
${T} .${P}-fold-box::after{content:var(--${P}-sum,"") "  ▸";position:absolute;top:10px;right:12px;display:block;
  max-width:58%;height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;
  font:600 12px/20px system-ui,-apple-system,'Segoe UI',sans-serif;color:#cfd4ff;font-variant-numeric:tabular-nums;}
${T} .${P}-fold-box.${P}-unfold::after{content:"▾";}
${T} .loot-card .loot-desc{display:none!important;}
/* 0.4.31: Possible Loot as short rows: 40px picture, name, "Drop" and "DMG req" on one line. The rarity is the section title. */
${T} .loot-grid{margin-top:4px!important;}
${T} .loot-grid .tier-head{margin:8px 0 4px!important;font-size:13px!important;}
${T} .loot-grid .loot-row{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:5px!important;}
${T} .loot-grid .loot-card{width:auto!important;box-sizing:border-box;align-items:center;gap:9px!important;padding:5px 7px!important;border-radius:9px!important;box-shadow:none!important;}
${T} .loot-grid .loot-img-wrap{flex:0 0 40px!important;width:40px!important;height:40px!important;border-radius:7px!important;}
${T} .loot-grid .loot-name{font-size:13px!important;line-height:1.25!important;margin:0!important;}
${T} .loot-grid .loot-stats{margin-top:2px!important;gap:4px 10px!important;}
${T} .loot-grid .loot-stats .chip{padding:0!important;border:0!important;background:none!important;font-size:11.5px!important;line-height:1.3!important;}
${T} .loot-grid .loot-row .tierchip{display:none!important;}
${T} .loot-grid .lock-badge{font-size:0!important;bottom:1px!important;right:1px!important;padding:1px 2px!important;border-radius:5px!important;background:rgba(0,0,0,.72)!important;}
${T} .loot-grid .lock-badge::after{content:"🔒";font-size:10px;line-height:1.2;}
${T} .player-card.${P}-gone{display:none!important;}
/* Monster header (0.3.5): name left, race chip right (where the page-load HP text was; the red bar below
   has the live HP). Highlighted: quests ask for races (Goblins, Orcs, Lizardmen…). */
${T} .${P}-gone{display:none!important;}
${T} .card-headline.${P}-mhead{align-items:center!important;flex-wrap:nowrap!important;gap:8px!important;}
${T} .${P}-mhead > .card-title{flex:1 1 auto!important;min-width:0!important;}
${T} .${P}-mhead > .monster-race-line.${P}-race{flex:0 0 auto!important;display:block!important;margin:0!important;padding:0!important;
  width:auto!important;text-align:right!important;}
${T} .${P}-race .monster-race-tag{display:inline-flex!important;align-items:center!important;gap:5px!important;margin:0!important;
  padding:4px 10px!important;border-radius:999px!important;font-size:14px!important;font-weight:800!important;line-height:1.2!important;
  white-space:nowrap!important;border:1px solid rgba(255,214,110,.85)!important;
  box-shadow:0 0 10px rgba(255,214,110,.45),inset 0 0 8px rgba(255,214,110,.12)!important;}
${T} .${P}-race .monster-race-caption{font-size:10px!important;font-weight:600!important;opacity:.75;letter-spacing:.08em;}

/* ---------- guild and guild dungeon pages (0.4.10) ---------- */
/* Shared: the HP bar and the heal / revive box under the page header, tighter. */
body.${P}-gd .playerhp{margin:4px 0!important;gap:8px!important;}
body.${P}-gd .playerhp .bar{height:8px!important;}
body.${P}-gd .healbox{margin:4px 0 8px!important;padding:6px 8px!important;gap:8px!important;flex-wrap:wrap;}
body.${P}-gd .healbox .btn{min-height:36px;padding:6px 12px!important;}
body.${P}-gd .wrap{padding:10px!important;}
body.${P}-gd .wrap > .row .btn,body.${P}-gd .wrap > .btn{padding:6px 12px!important;font-size:14px!important;}
body.${P}-gd .panel{padding:10px!important;margin:8px 0!important;}
body.${P}-gd .panel > .h,body.${P}-gd .wrap > .row .h{font-size:16px!important;margin:0 0 6px!important;}
/* Leaderboards: top 3 and your own row; the rest behind "Show all". */
body.${P}-gd .lb-row{padding:5px 8px!important;margin:4px 0!important;font-size:13px;}
body.${P}-gd .lb-row .avatar{width:22px!important;height:22px!important;}
body.${P}-gd .${P}-gd-lb:not(.${P}-gd-lb-all) .${P}-gd-more{display:none!important;}
button.${P}-gd-lbbtn{display:block;width:100%;min-height:36px;margin:4px 0 0;border-radius:10px;border:1px solid rgba(255,255,255,.18);
  background:rgba(255,255,255,.06);color:#cfd4ff;font:600 12px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;
  touch-action:manipulation;}

/* Dungeon hall (guild_dungeon.php): every template and previous instance is one row (64px picture, name, tags,
   buttons) instead of a 300px square picture each. The long description is hidden (Info has it). */
body.${P}-gd-hall .wrap > .row:first-child{gap:4px 6px!important;}
body.${P}-gd-hall .wrap > .row:first-child h2{font-size:18px!important;margin:0!important;flex:1 1 100%;}
body.${P}-gd-hall .wrap > .row .tag{font-size:11px!important;padding:1px 6px!important;margin:0!important;}
body.${P}-gd-hall .rules-callout{padding:8px 10px!important;gap:8px!important;}
body.${P}-gd-hall .rules-icon{font-size:18px!important;}
body.${P}-gd-hall .rules-title{font-size:13px!important;margin:0 0 2px!important;}
body.${P}-gd-hall .rules-text{font-size:12px!important;line-height:1.4!important;}
body.${P}-gd-hall .section-title{margin:12px 0 6px!important;font-size:14px;}
body.${P}-gd-hall .grid{display:flex!important;flex-direction:column!important;gap:6px!important;}
body.${P}-gd-hall .grid > .card{display:grid!important;grid-template-columns:64px minmax(0,1fr);align-items:center;column-gap:10px;
  max-width:none!important;width:100%!important;padding:6px!important;border-radius:12px!important;}
body.${P}-gd-hall .grid > .card > .banner{width:64px!important;height:64px!important;aspect-ratio:auto!important;border-radius:8px;align-self:start;}
body.${P}-gd-hall .grid > .card > .body{padding:0!important;min-width:0;}
body.${P}-gd-hall .card .h{font-size:15px!important;margin:0 0 3px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
body.${P}-gd-hall .card .${P}-gd-desc{display:none!important;}
body.${P}-gd-hall .card .body > .meta{margin:0 0 2px!important;font-size:12px!important;}
body.${P}-gd-hall .card .tag{font-size:11px!important;padding:1px 6px!important;margin:0 4px 3px 0!important;}
body.${P}-gd-hall .card .body > .row{margin-top:2px!important;gap:6px!important;}
body.${P}-gd-hall .card .btn{display:inline-flex;align-items:center;min-height:34px;padding:5px 12px!important;font-size:13px;}
body.${P}-gd-hall .card .sel{min-height:34px;font-size:16px;max-width:100%;}

/* Instance map (guild_dungeon_instance.php): the locations as tappable rows above the map (the game's own links),
   the map itself with small pins and no labels, top 3 on the damage leaderboard. */
#${P}-gd-locs{display:flex;flex-direction:column;gap:6px;margin:0 0 8px;}
#${P}-gd-locs > b{font-size:14px;margin:0 0 2px;}
a.${P}-gd-loc{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:10px;padding:5px 10px 5px 5px;
  border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:inherit;text-decoration:none;
  min-height:54px;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
a.${P}-gd-loc > img{width:44px;height:44px;border-radius:50%;object-fit:cover;}
a.${P}-gd-loc > span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;font-size:14px;}
a.${P}-gd-loc > em{font-style:normal;font-size:12px;font-variant-numeric:tabular-nums;opacity:.85;white-space:nowrap;}
a.${P}-gd-loc.${P}-gd-boss > span::after{content:" · Boss";color:#ffd369;font-weight:700;}
a.${P}-gd-loc.${P}-gd-done{opacity:.6;}
a.${P}-gd-loc.${P}-gd-done > em::after{content:" ✓";color:#7fe3a1;font-weight:800;}
a.${P}-gd-loc.${P}-gd-lock{opacity:.45;pointer-events:none;filter:grayscale(1);}
/* 0.4.14: the lock goes after the name ("Boss Room · Boss 🔒"); the count stays on the right. */
a.${P}-gd-loc.${P}-gd-lock > span::after{content:" 🔒";}
a.${P}-gd-loc.${P}-gd-boss.${P}-gd-lock > span::after{content:" · Boss 🔒";}
body.${P}-gd-inst .pin{width:34px!important;height:34px!important;}
body.${P}-gd-inst .pin .label,body.${P}-gd-inst .legend{display:none!important;}
body.${P}-gd-inst .stats .tag{font-size:11px!important;}

/* Dungeon floor (guild_dungeon_location.php): banner as a 96px strip (tap for the whole picture); monster rows
   tighter (44px portrait, stat pills on one line, the Fight / View button 36px right under them). Rows enhanced by
   the Guild Dungeon Suite keep its own grid and 36px portrait. */
body.${P}-gd-floor img.loc-banner{height:96px!important;aspect-ratio:auto!important;object-position:center 40%;cursor:pointer;}
body.${P}-gd-floor img.loc-banner.${P}-gd-full{height:auto!important;aspect-ratio:16/9!important;}
body.${P}-gd-floor .mon{padding:6px 8px!important;gap:8px!important;margin-bottom:6px!important;}
body.${P}-gd-floor .mon > img{width:44px!important;height:44px!important;align-self:flex-start;}
body.${P}-gd-floor .mon.v-gddlt-enhanced > img{width:36px!important;height:36px!important;}
body.${P}-gd-floor .mon .pill{font-size:11px!important;padding:1px 6px!important;}
/* Status pills (joined / not looted) on the name's line instead of a line of their own. */
body.${P}-gd-floor .mon div[style*="font-weight:700"] > .row{display:inline-flex!important;margin:0 6px 0 0!important;vertical-align:1px;}
body.${P}-gd-floor .mon .statrow{gap:4px!important;margin-top:4px!important;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;}
body.${P}-gd-floor .mon .statrow::-webkit-scrollbar{display:none;}
body.${P}-gd-floor .mon .statpill{flex:none;padding:3px 7px!important;gap:4px!important;font-size:11px!important;}
body.${P}-gd-floor .mon .${P}-gd-act{margin:6px 0 0!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:6px;}
body.${P}-gd-floor .mon .${P}-gd-act > a.btn,body.${P}-gd-floor .mon .${P}-gd-act > button{display:inline-flex;align-items:center;
  min-height:36px;margin:0!important;padding:6px 14px!important;}
body.${P}-gd-floor #lootAllModal .lootall-box{width:100%!important;max-height:86vh!important;max-height:86dvh!important;padding:14px!important;}

/* Guild page (guild_dash.php): Open Dungeons as rows (56px picture, name, instance, Enter / Info), plus a link to the
   dungeon hall with the previous instances (the game's guild page has none); smaller emblem and banner. */
body.${P}-gd-guild img[alt="Guild Emblem"]{width:64px!important;height:64px!important;}
body.${P}-gd-guild img[alt="Guild Banner"]{max-height:110px!important;}
/* 0.4.14: ~64px rows: picture, name over "Instance # · Opened …", Enter / Info at the right of the name (were on a line of
   their own, ~112px rows). */
body.${P}-gd-guild .${P}-gd-od{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto;grid-auto-rows:auto;
  column-gap:10px;row-gap:2px;align-items:center;min-width:0!important;max-width:none!important;flex:1 1 100%!important;padding:6px 8px 6px 6px!important;}
body.${P}-gd-guild .${P}-gd-od > img{grid-column:1;grid-row:1/span 2;width:48px!important;height:48px!important;aspect-ratio:auto!important;
  align-self:center;}
body.${P}-gd-guild .${P}-gd-od > div{grid-column:2;margin:0!important;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;}
body.${P}-gd-guild .${P}-gd-od > div:not(.muted):not(:last-child){font-size:14px;}
body.${P}-gd-guild .${P}-gd-od > div.muted{font-size:11px!important;}
body.${P}-gd-guild .${P}-gd-od > div:last-child{grid-column:3;grid-row:1/span 2;display:flex!important;flex-wrap:nowrap!important;gap:6px!important;
  overflow:visible;}
body.${P}-gd-guild .${P}-gd-od .btn{display:inline-flex;align-items:center;min-height:34px;padding:5px 12px!important;font-size:13px;line-height:1.2;
  margin:0!important;}
/* The game's two-up rows (Treasury + Buildings, Open Dungeons + Trophies, Chat + Territories) squeezed a narrow box beside
   each panel on phones: one panel per line. */
body.${P}-gd-guild .wrap > .row{flex-direction:column!important;align-items:stretch!important;gap:0!important;}
body.${P}-gd-guild .wrap > .row > *{flex:1 1 auto!important;min-width:0!important;max-width:none!important;width:auto!important;}
body.${P}-gd-guild .${P}-gd-open > .row{gap:6px!important;}
a.${P}-gd-hall{display:flex;align-items:center;justify-content:center;min-height:40px;margin-top:8px;}

/* ---------- landscape phones (0.4.8) ---------- */
/* Same layout as portrait, made shorter: the screen is ~950 x 350-440px. */
@media (orientation:landscape){
html.${P}-phone .gtb-inner{flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;}
html.${P}-phone .gtb-left{flex:1 1 auto!important;min-width:0!important;}
html.${P}-phone .gtb-right{flex:0 1 46%!important;width:auto!important;}
html.${P}-phone .gtb-exp{min-width:0!important;}
${B} .monster-container{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
#${P}-sheet,#${P}-dock{padding-left:max(10px,env(safe-area-inset-left));padding-right:max(10px,env(safe-area-inset-right));}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .wrap{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr)!important;grid-template-areas:"ally control enemy" "logs logs logs"!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .wrap{--room:calc(74px + var(--${P}-sheet-h,0px) + 14px);}
@supports (height:100svh){body.${P}-pvpb:is(.solo-duel-test,.party-battle){--s:clamp(0px,calc((100svh - 330px) * .1),8px);}}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .logBox{min-height:90px!important;}
body.${P}-pvpb:is(.solo-duel-test,.party-battle) .ctrlRow > button{font-size:clamp(9px,1.35vw,10.5px)!important;letter-spacing:0!important;}
body.${P}-pvpb.party-battle .wrap{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1.25fr)!important;grid-template-areas:"ally control enemy" "ally logs enemy"!important;grid-template-rows:auto minmax(0,1fr)!important;}
body.${P}-pvpb.party-battle.${P}-ended .wrap{grid-template-areas:"ally control enemy" "logs logs logs"!important;}
body.${P}-pvpb.party-battle #attackBtn{flex-basis:100%!important;}
body.${P}-pvpb.party-battle .ctrlRow > button{min-height:32px!important;}
body.${P}-pvpb.party-battle .turnBox #turnMeta{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
/* Cards about 100px wide: the HP bar stands for the percentage, the class name is under ⓘ; the corner title without its "TURN". */
body.${P}-pvpb.party-battle .formation :is(.hpText,.advChip){display:none!important;}
body.${P}-pvpb.party-battle .card.teamTurnActive .card-title::after{display:none!important;}
body.${P}-pvpb.party-battle:not(.${P}-ended) #battleLogCard > .card-h{display:none!important;}
#${P}-sheet .${P}-grab{height:10px;}
#${P}-sheet .${P}-grab::before{margin:3px auto;}
#${P}-sheet .${P}-head{min-height:36px;}
#${P}-sheet .${P}-hbtn,#${P}-dock .${P}-hbtn{height:34px;}
#${P}-sheet .btnQuickJoinAttack{min-height:38px!important;}
/* Collapsed: Select visible / Clear on the left, the attack buttons on the right, the timing bar under them. */
#${P}-sheet:not([data-open="1"]) .qol-top{display:grid!important;grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:center;
  column-gap:8px!important;row-gap:4px!important;}
#${P}-sheet:not([data-open="1"]) .qol-top > .qol-filters{grid-column:1;grid-row:1;}
#${P}-sheet:not([data-open="1"]) .qol-top > .qol-attacks{grid-column:2;grid-row:1;}
#${P}-sheet:not([data-open="1"]) .qol-top > :not(.qol-filters):not(.qol-attacks){grid-column:1/-1;grid-row:2;}
#${P}-sheet:not([data-open="1"]) #vws-warning .vws-w-detail{display:none!important;}
#${P}-sheet .qol-select-actions .btn{min-height:38px!important;height:38px;}
/* Battle bar: the ◀ ▶ strip and the bar's buttons side by side (the open Navigator takes the whole width). */
#${P}-dock{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;row-gap:6px;padding-top:5px;}
#${P}-dock > .${P}-dslot{grid-column:1;grid-row:1;}
#${P}-dock > .${P}-head{grid-column:2;grid-row:1;min-height:34px;}
#${P}-dock:not(.${P}-has-nav) > .${P}-head,#${P}-dock > .${P}-pop{grid-column:1/-1;grid-row:auto;}
#${P}-dock:has(.${P}-dock-open) > .${P}-dslot{grid-column:1/-1;}
#${P}-dock:has(.${P}-dock-open) > .${P}-head{grid-column:1/-1;grid-row:2;}
#${P}-dock.${P}-has-nav > .${P}-head .${P}-title{max-width:200px;}
/* 0.4.16: beside the ◀ ▶ strip the buttons stay packed and the title left-aligned (centering would pad the button area and
   squeeze the strip); the title is centered again when the open Navigator puts the buttons on a row of their own. */
#${P}-dock.${P}-has-nav:not(:has(.${P}-dock-open)) > .${P}-head{display:flex;}
#${P}-dock.${P}-has-nav:not(:has(.${P}-dock-open)) > .${P}-head .${P}-title{align-items:flex-start;text-align:left;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-hand{min-height:44px;}
#${P}-dock #vwn02-root.${P}-docked:not(.${P}-dock-open) .vwn-card{min-height:44px;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-hand{grid-template-columns:1fr 1fr 1.3fr 1fr 1fr!important;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-card[data-offset="-2"],
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-card[data-offset="2"]{display:block!important;}
#${P}-dock #vwn02-root.${P}-docked.${P}-dock-open .vwn-content{max-height:60vh;max-height:60dvh;}
/* Pages with tiles and rows: more per row. */
body.${P}-dash .hero-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));}
body.${P}-dash .gates-flex{grid-template-columns:repeat(8,minmax(0,1fr));}
body.${P}-gates .grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));}
/* 0.4.9: two wave rows side by side are ~400px wide each, and the dead card's "⏳ Auto-loot in 6h 54m 12s" widened the
   right column so much that MY DMG and EXP were cut ("MY DMG 3,04…", "EXP ~21…"). The label goes (⏳ and the time
   stay; it's the game's own node, only hidden), and the metric chips wrap to a second line instead of being cut. */
${C} > .${P}-dt .timer-label{display:none!important;}
${C} > .vws-slot.vws-slot-metrics,${C} > .vws-slot.vws-slot-metrics.is-dead{flex-wrap:wrap!important;row-gap:3px!important;}
${C} > .vws-slot.vws-slot-metrics > span{flex:0 0 auto!important;max-width:100%!important;}
/* 0.4.10: guild dungeon pages in landscape: two rows side by side; the map no wider than half the screen. */
body.${P}-gd-hall .grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));}
#${P}-gd-locs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}
#${P}-gd-locs > b{grid-column:1/-1;}
body.${P}-gd-inst .mapframe{max-width:520px;margin:0 auto;}
body.${P}-gd-guild .${P}-gd-open > .row{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));}
/* 0.4.21: the other pages in landscape. */
body.${P}-cards .grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-stats :is(.growth-grid,.breakdown-grid,.loadout-grid){grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start;}
body.${P}-stats .pool-card{justify-content:flex-start!important;}
body.${P}-contest .tiles{grid-template-columns:repeat(4,minmax(0,1fr))!important;}
body.${P}-oly .damon-shop-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
/* 0.4.22: item, shop and list pages in landscape: two per row. */
body.${P}-items .slot-box{width:calc(50% - 3px)!important;}
/* 0.5.1: Inventory: gear and cards side by side on every phone (the game stacks them below 900px). */
body.${P}-inv .armory-layout{display:grid!important;grid-template-columns:clamp(230px,31%,290px) minmax(0,1fr)!important;gap:12px!important;}
body.${P}-inv .rack-slots{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;}
body.${P}-inv .rack-slot{aspect-ratio:auto!important;height:78px!important;}
body.${P}-inv :is(.rack-note,.gear-totals > span){display:none!important;}
body.${P}-inv .bag-nav{display:flex!important;}
body.${P}-inv .bag-nav button{flex-direction:row!important;min-width:max-content!important;gap:4px!important;padding:8px 4px!important;font-size:13px!important;}
body.${P}-inv .bag-nav svg{width:15px!important;}
@media (min-width:900px){
body.${P}-inv .tools{grid-template-columns:minmax(0,1.5fr) repeat(2,minmax(0,1fr)) minmax(0,1.2fr) 40px!important;}
body.${P}-inv .tools.other{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.2fr) 40px!important;}
body.${P}-inv .tools .find{grid-column:auto!important;}
}
body.${P}-smith .recipe-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-shop .panel > .grid,body.${P}-shop .packs-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-crys .equipment-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-crys :is(.crystal-grid,.inactive-grid){grid-template-columns:repeat(6,minmax(0,1fr))!important;}
body.${P}-pvp :is(.shop-list,.ram-grid,.pattern-grid,.leaderboard-list,.member-list,.achievement-grid){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-pvp .rewardGrid{grid-template-columns:repeat(4,minmax(0,1fr))!important;}
body.${P}-prof .panel.section > .grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-gdir .gd-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}
/* 0.4.23 in landscape. */
body:is(.${P}-bmer,.${P}-forge,.${P}-decr) .grid,body.${P}-relic .relic-row,body.${P}-deal .deal-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start!important;}
body.${P}-deal .deal-card.is-choice{grid-column:1/-1;}
body.${P}-deal .options{grid-template-columns:repeat(4,minmax(0,1fr))!important;}
body.${P}-gmem tbody{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;}
body.${P}-evt:has(#content > #court) #court{grid-template-columns:40% 60%!important;}
body.${P}-evt:has(#content > #court) #court .scene{align-self:start!important;}
body.${P}-evt:has(#content > #court) #guardian{height:230px!important;}
body.${P}-evt:has(#content > #court) :is(#foes,.pass-offers){grid-template-columns:repeat(2,minmax(0,1fr))!important;}
body.${P}-evt:has(#content > #court) #days{grid-template-columns:repeat(7,minmax(0,1fr))!important;}
body.${P}-evt:has(#content > #court) .twins{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 12px!important;}
/* 0.4.31: wave monsters as small cards, like the Guild Dungeon Suite's; one fits between the top bar and the sheet. The
   picture is the select box (the game's own label laid over it); since 0.5.0 the rest of the card selects too. */
${B} .monster-container{grid-template-columns:repeat(auto-fill,minmax(max(130px,18%),1fr))!important;gap:6px!important;align-items:stretch!important;}
${C},${C}.${P}-sel{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto auto 1fr auto;
  grid-template-areas:"thumb" "name" "hp" "hpt" "met" "loot" "act";padding:6px!important;}
${C} > img.monster-img{width:100%!important;height:60px!important;object-position:50% 25%;}
${C} > h3{font-size:12.5px!important;margin:3px 0 0!important;display:block;white-space:nowrap;text-overflow:ellipsis;}
/* Pinned chips slim enough that a whole card still fits between them and the sheet. */
#${P}-chips{padding:1px 6px!important;}
#${P}-chips button{min-height:28px;padding:0 10px;font-size:12px;}
/* Race in the picture's top right corner (checkbox top left, timer bottom right). */
${C} > .monster-race-line{align-self:start;justify-self:end;margin:3px 3px 0 0!important;z-index:4;max-width:calc(100% - 34px)!important;}
${C} > .monster-race-line .monster-race-tag{max-width:100%;background:rgba(0,0,0,.78)!important;}
${C}:has(> .stack-badge) > .monster-race-line{margin-top:20px!important;}
${C} .pickWrap{grid-area:thumb;z-index:3;min-height:0;align-items:flex-start;justify-content:flex-start;padding:4px!important;
  background:none!important;border:2px solid transparent!important;border-radius:8px!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}
${C} .pickWrap:has(input:checked){border-color:#4be08a!important;background:rgba(0,255,140,.12)!important;}
${C} > .hp-bar{height:6px!important;margin:3px 0 0!important;}
${C} > .${P}-hp{justify-self:start;margin-top:2px!important;}
${C} > .${P}-dt,${C} > .vws-slot.vws-slot-timer{grid-area:thumb;align-self:end;justify-self:end;z-index:4!important;margin:0 3px 3px 0!important;pointer-events:none;}
${C} > .vws-slot.vws-slot-timer,${C} > .${P}-dt .death-timer,${C} > .death-timer.${P}-dt{padding:1px 5px!important;font-size:10px!important;background:rgba(0,0,0,.78)!important;}
${C} > .vws-slot.vws-slot-metrics,${C} > .vws-slot.vws-slot-metrics.is-dead,${C} > .monster-select-row > .party-chip{margin:3px 0 0!important;}
${C} > .vws-slot.vws-slot-loot{align-self:start;margin:3px 0 0!important;padding:0!important;border:0!important;background:none!important;}
${C} > .vws-slot-loot .vws-loot-head{display:none!important;}
${C} > .vws-slot-loot .vws-item{width:22px!important;height:22px!important;}
${C} > .${P}-act{justify-self:stretch;margin:5px 0 0!important;}
${C} > .${P}-act > *,${C} > .${P}-act a > button{flex:1 1 0;width:100%;min-width:0;}
${C} > .${P}-act .join-btn,${C} > .${P}-act .continue-btn,${C} > .${P}-act button,${C} > .${P}-act.join-btn,${C} > .${P}-act.continue-btn{
  padding:6px 4px!important;font-size:12px!important;text-align:center;overflow:hidden;text-overflow:ellipsis;}
${C} > .${P}-act .continue-btn,${C} > .${P}-act-join > button.join-btn{font-size:0!important;}
${C} > .${P}-act > a.join-btn{display:flex!important;align-items:center;justify-content:center;}
${C} > .vws-slot-claim{margin:4px 0 0!important;}
${C} > .vws-slot-claim .vws-claim-btn{flex:1 1 100%;padding-left:4px!important;padding-right:4px!important;}
/* Claim beside View. Once the slot has a message (result, error) it takes the whole width again. */
${C}:has(> .vws-slot-claim > .vws-claim-btn):not(:has(> .vws-slot-claim > .vws-claim-msg)){grid-template-columns:repeat(2,minmax(0,1fr));column-gap:5px;
  grid-template-areas:"thumb thumb" "name name" "hp hp" "hpt hpt" "met met" "loot loot" "claim act";}
${C}:not(:has(> .vws-slot-claim > .vws-claim-msg)) > .vws-slot-claim:has(> .vws-claim-btn){align-self:stretch;margin:5px 0 0!important;}
${C}:has(> .vws-slot-claim) > .${P}-act button,${C} > .vws-slot-claim .vws-claim-btn{min-height:36px!important;padding:6px 4px!important;font-size:12px!important;}
${T} .loot-grid .loot-stats{gap:0 6px!important;}
${T} .loot-grid .loot-stats .chip{font-size:11px!important;}
}
`;
        (document.head || document.documentElement).appendChild(style);
    }

    // ------------------------------------------------------------ card rows

    const ACTION = '.join-btn, .continue-btn';
    const SKIP = `img, h3, .monster-race-line, .monster-select-row, .hp-bar, .monster-stats, .vws-slot,
        .stack-badge, .${P}-hp, .${P}-lx, .${P}-actbox`;

    function isAction(child) {
        if (child.matches(SKIP)) return false;
        if (child.matches(ACTION) || child.querySelector(ACTION)) return true;
        return child.tagName === 'A' && /battle\.php/i.test(child.getAttribute('href') || '');
    }

    function hpText(card) {
        for (const row of card.querySelectorAll('.monster-stats .stat-row')) {
            if (!/^HP$/i.test(clean(row.querySelector('.stat-label')?.textContent))) continue;
            const m = clean(row.querySelector('.stat-value')?.textContent).match(/^([\d,]+)\s*\/\s*([\d,]+)$/);
            if (m) return { cur: num(m[1]), max: num(m[2]) };
        }
        return null;
    }

    function prepCard(card) {
        card.classList.toggle(`${P}-sel`, !!card.querySelector('.pickMonster'));

        // Shortened HP text next to the bar (the full numbers are behind View).
        const hp = hpText(card);
        let hpNode = card.querySelector(`:scope > .${P}-hp`);
        if (hp) {
            if (!hpNode) {
                hpNode = make('span', `${P}-hp`);
                const bar = card.querySelector(':scope > .hp-bar');
                if (bar) bar.insertAdjacentElement('afterend', hpNode); else card.append(hpNode);
            }
            setText(hpNode, `${short(hp.cur)} / ${short(hp.max)}`);
        } else if (hpNode) {
            hpNode.remove();
            created.delete(hpNode);
        }

        // The game's buttons go to the "act" cell. One wrapper per card if there is more than one.
        const actions = [...card.children].filter(isAction);
        let box = card.querySelector(`:scope > .${P}-actbox`);
        if (actions.length > 1 || (box && actions.length)) {
            if (!box) {
                box = make('div', `${P}-actbox ${P}-act`);
                card.insertBefore(box, actions[0]);
            }
            for (const a of actions) move(a, box);
        } else if (actions.length === 1) {
            actions[0].classList.add(`${P}-act`);
        }
        // Unjoined wrapper built by the game: "Join Battle" + "View" → shown as "Join" + "View".
        for (const a of card.querySelectorAll(`:scope > .${P}-act`)) {
            const join = a.querySelector(':scope > button.join-btn');
            a.classList.toggle(`${P}-act-join`, !!join && /^join battle$/i.test(clean(join.textContent)) &&
                !!a.querySelector(':scope > a.join-btn'));
        }

        // Dead-card loot-window countdown goes to the timer cell.
        const dt = card.querySelector('.death-timer');
        if (dt) {
            let holder = dt;
            while (holder.parentElement && holder.parentElement !== card) holder = holder.parentElement;
            if (holder.parentElement === card) holder.classList.add(`${P}-dt`);
        }
    }

    // A tap on a living monster's row presses the game's own checkbox, so its limit of 10 and its messages stay the game's.
    // Buttons, links and the loot strip keep their own taps; dead monsters and accounts below LV 200 have no checkbox.
    function tapSelect(event) {
        if (!on) return;
        const target = event.target instanceof Element ? event.target : null;
        const card = target?.closest('.monster-card');
        if (!card || target.closest('a, button, label, input, select, .pickWrap, .vws-slot-loot, .vws-slot-claim')) return;
        const box = card.querySelector('.pickMonster');
        if (box && !box.disabled) box.click();
    }

    // ------------------------------------------------------------ preamble

    function foldPreamble() {
        const targets = [
            ...$$('.gate-info'),
            ...$$('.batch-loot-card').filter(c => c.id !== 'waveQolPanel' && !c.querySelector('#toggleDeadBtn') &&
                /unlocks at/i.test(c.textContent || '')),
            // "Loot X monsters is disabled while dead monsters are hidden." (alive view only)
            ...$$('.bl-row-bottom').filter(r => !r.querySelector('#btnLootX'))
        ];
        targets.forEach(t => t.classList.add(`${P}-fold`));
        if (!targets.length) return;
        const title = $('.wave-title');
        const btn = make('button', '', 'ℹ️ Wave info ▾');
        btn.id = `${P}-info`;
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        btn.addEventListener('click', () => {
            const open = document.body.classList.toggle(`${P}-info-open`);
            btn.textContent = open ? 'ℹ️ Wave info ▴' : 'ℹ️ Wave info ▾';
            btn.setAttribute('aria-expanded', String(open));
        });
        if (title) title.insertAdjacentElement('afterend', btn);
        else $('.monster-container').insertAdjacentElement('beforebegin', btn);
    }

    // ----------------------------------------------------------- type chips

    function typeList() {
        const types = new Map();
        for (const card of $$('.monster-card')) {
            if (!isAlive(card)) continue;
            const key = clean(card.dataset.name || card.querySelector('h3')?.textContent).toLowerCase();
            if (!key) continue;
            if (!types.has(key)) types.set(key, { label: clean(card.querySelector('h3')?.textContent) || key, count: 0 });
            types.get(key).count++;
        }
        return [...types.entries()].sort((a, b) => a[1].label.localeCompare(b[1].label));
    }

    const activeType = () => { const sel = $('#fNameSel'); return sel ? sel.value || '' : own.name; };

    function renderChips() {
        if (!ui.chips) return;
        const types = typeList();
        const total = types.reduce((s, [, t]) => s + t.count, 0);
        const active = activeType();
        const sig = JSON.stringify([types, active]);
        if (sig === chipSig) return;
        chipSig = sig;
        ui.chips.hidden = types.length === 0;
        ui.chips.replaceChildren();
        const chip = (key, label, count) => {
            const b = el('button');
            b.type = 'button';
            b.dataset.key = key;
            b.setAttribute('aria-pressed', String(key === active));
            b.append(document.createTextNode(label), el('span', '', String(count)));
            ui.chips.append(b);
        };
        chip('', 'All', total);
        for (const [key, t] of types) chip(key, t.label, t.count);
    }

    function setType(key) {
        const sel = $('#fNameSel');
        if (key && key === activeType()) key = '';     // tapping the active chip resets to All
        if (sel) {
            if (sel.value !== key) {
                sel.value = key;
                if (sel.value !== key) sel.value = '';
                fire(sel, 'change');                     // the game's applyFilters + cookie
            }
        } else {
            own.name = key;
            saveOwn();
            applyOwnFilter();
        }
        renderChips();
        updateSub();
    }

    // Below LV 200 only (no #fNameSel): inline display:none on living cards, tracked and undone.
    function applyOwnFilter() {
        if ($('#fNameSel')) return;
        for (const card of $$('.monster-card')) {
            if (!isAlive(card)) continue;
            const key = clean(card.dataset.name || card.querySelector('h3')?.textContent).toLowerCase();
            const joined = card.dataset.joined === '1';
            const show = (!own.name || key === own.name) && (joined ? own.joined : own.unjoined);
            if (!show && !hiddenByUs.has(card) && card.style.display !== 'none') {
                card.style.display = 'none';
                hiddenByUs.add(card);
            } else if (show && hiddenByUs.has(card)) {
                card.style.display = '';
                hiddenByUs.delete(card);
            }
        }
    }

    function clearOwnFilter() {
        for (const card of hiddenByUs) if (card.style.display === 'none') card.style.display = '';
        hiddenByUs.clear();
    }

    function saveOwn() { store.set('sessionStorage', FILTER_KEY, own); }

    // ------------------------------------------------------------ Loot X

    function lootCount() {
        const input = $('#lootCount');
        if (!input) return 0;
        const n = parseInt(input.value || '1', 10);
        return Number.isFinite(n) ? Math.max(1, n) : 1;
    }

    // Mirrors native Loot X: the first N .monster-card[data-eligible="1"] in DOM order.
    function renderLootBadges() {
        const want = new Map();
        if (mode === 'loot') {
            $$('.monster-card[data-eligible="1"]').slice(0, lootCount()).forEach((c, i) => want.set(c, i + 1));
        }
        for (const b of $$(`.${P}-lx`)) {
            if (!want.has(b.parentElement)) { b.remove(); created.delete(b); }
        }
        for (const [card, i] of want) {
            let b = card.querySelector(`:scope > .${P}-lx`);
            if (!b) { b = make('span', `${P}-lx`); card.append(b); }
            setText(b, `#${i}`);
            const title = `Next Loot X takes this card (${i} of ${want.size})`;
            if (b.title !== title) b.title = title;
        }
    }

    function stepLoot(delta) {
        const input = $('#lootCount');
        if (!input) return;
        const min = parseInt(input.min, 10);
        const max = parseInt(input.max, 10);
        let v = (parseInt(input.value || '1', 10) || 1) + delta;
        v = Math.max(Number.isFinite(min) ? min : 1, v);
        if (Number.isFinite(max) && max > 0) v = Math.min(max, v);
        input.value = String(v);
        fire(input, 'input');
        fire(input, 'change');
    }

    // ---------------------------------------- 1000-stamina attack (0.4.27)
    //
    // World Breaker Slash (skill -5, 1000 stamina) is in the game's own attack code, but most pages show no button
    // for it. Our chip never builds a request: on a tap it gives the game's 200-stamina button the 1000 values,
    // presses it, and puts its values back in the same task (the game reads them at the start of its click handler).
    // The game then joins, attacks, locks its buttons and shows the result as usual; its server has the final say.
    // Nothing is added when the page (or the Active Wave Suite) already has a 1000 button.

    function pressAs(lender, values) {
        const old = Object.keys(values).map(k => [k, lender.getAttribute(k)]);
        try {
            for (const k of Object.keys(values)) lender.setAttribute(k, values[k]);
            lender.click();
        } finally {
            for (const [k, v] of old) { if (v === null) lender.removeAttribute(k); else lender.setAttribute(k, v); }
        }
    }

    let quickLock = null;
    function addQuick1000(panel) {
        const host = $('.qol-attacks', panel);
        const lender = host && $('.btnQuickJoinAttack[data-skill-id="-4"]', host);
        if (!lender) return;
        if (!$('.btnQuickJoinAttack[data-skill-id="-5"]', host)) {
            const b = make('button', 'btn btnQuickJoinAttack', '⚡ Quick Join & Attack (1000)');
            b.type = 'button';
            b.dataset.skillId = '-5';
            b.dataset.stam = '1000';
            b.style.cssText = lender.style.cssText;
            b.addEventListener('click', event => {
                event.stopImmediatePropagation();
                if (lender.disabled) return;
                // Up to 10 targets at 1000 each: ask first when the shown stamina can't cover them all.
                const n = Math.min($$('.pickMonster:checked').length, MAX_SELECTED);
                const have = num($('#stamina_span')?.textContent);
                if (n && have != null && have < n * 1000 &&
                    !window.confirm(`${n} × 1,000 stamina = ${(n * 1000).toLocaleString('en-US')}, but you have ${have.toLocaleString('en-US')}. Attack anyway?`)) return;
                pressAs(lender, { 'data-skill-id': '-5', 'data-stam': '1000' });
            });
            lender.insertAdjacentElement('afterend', b);
            // The game disables only its own buttons while it works through the targets; follow them.
            const sync = () => { b.disabled = lender.disabled; b.style.opacity = lender.style.opacity; };
            quickLock?.disconnect();
            quickLock = new MutationObserver(sync);
            quickLock.observe(lender, { attributes: true, attributeFilter: ['disabled', 'style'] });
            sync();
        }
        host.style.setProperty(`--${P}-qn`, String($$('.btnQuickJoinAttack', host).length));
    }

    function addBattle1000(host) {
        const lender = $(':scope > .attack-btn[data-skill-id="-4"]', host);
        if (!lender || $('.attack-btn[data-skill-id="-5"]', host)) return;
        const b = btMake('button', 'attack-btn', 'World Breaker Slash (1000 STAMINA)');
        b.type = 'button';
        b.dataset.skillId = '-5';
        b.dataset.skillName = 'World Breaker Slash (1000 STAMINA)';
        b.dataset.stamCost = '1';
        b.disabled = lender.disabled;
        b.addEventListener('click', event => {
            event.stopImmediatePropagation();
            if (!lender.isConnected || lender.disabled) return;
            pressAs(lender, { 'data-skill-id': '-5', 'data-skill-name': b.dataset.skillName });
        });
        lender.insertAdjacentElement('afterend', b);
    }

    // --------------------------------------------------------- bottom sheet

    function proxy(id) { const b = document.getElementById(id); if (b) b.click(); }

    function toggleMenu() {
        const drawer = $('#sideDrawer');
        if (drawer && drawer.getAttribute('data-open') === 'true') {
            ($('#sideOverlay') || $('#sideCloseBtn'))?.click();
        } else {
            proxy('nav_fab');
        }
    }

    function setOpen(open) {
        if (!ui.sheet) return;
        ui.sheet.dataset.open = open ? '1' : '0';
        if (ui.filters) {
            ui.filters.textContent = open ? 'Filters ▾' : 'Filters ▴';
            ui.filters.setAttribute('aria-expanded', String(open));
        }
        store.set('sessionStorage', SHEET_KEY, !!open);
    }

    function buildSheet() {
        const panel = $('#waveQolPanel');
        const lootBtn = $('#btnLootX');
        mode = lootBtn ? 'loot' : panel ? 'attack' : 'filter';

        const sheet = make('div');
        sheet.id = `${P}-sheet`;
        sheet.className = `${P}-mode-${mode}`;
        sheet.setAttribute('role', 'region');
        sheet.setAttribute('aria-label', 'Wave controls');

        const grab = el('button', `${P}-grab`);
        grab.type = 'button';
        grab.setAttribute('aria-label', 'Expand or collapse');

        const head = el('div', `${P}-head`);
        const menu = el('button', `${P}-hbtn ${P}-icon`, '☰');
        menu.type = 'button';
        menu.setAttribute('aria-label', 'Menu');
        const title = el('div', `${P}-title`);
        const titleText = el('b', '', mode === 'attack' ? 'Wave Multi Targets' : mode === 'loot' ? 'Loot X' : 'Wave filters');
        const sub = el('span', `${P}-sub`);
        title.append(titleText, sub);
        const filters = el('button', `${P}-hbtn`, 'Filters ▴');
        filters.type = 'button';
        filters.hidden = mode === 'loot';
        const more = el('button', `${P}-hbtn ${P}-icon`, '⋯');
        more.type = 'button';
        more.setAttribute('aria-label', 'Quick sets, potions and chat');
        more.setAttribute('aria-expanded', 'false');
        head.append(menu, title, filters, more);

        const pop = el('div', `${P}-pop`);
        pop.hidden = true;
        const popItems = [
            ['openQuickSetDrawerBtn', '⚔️ Quick Sets'],
            ['openBattleDrawerBtn', '🧪 Potions'],
            ['gcw_toggle', '💬 Chat']
        ].filter(([id]) => document.getElementById(id));
        for (const [id, label] of popItems) {
            const b = el('button', '', label);
            b.type = 'button';
            b.dataset.proxy = id;
            pop.append(b);
        }
        if (!popItems.length) more.hidden = true;

        const body = el('div', `${P}-body`);
        sheet.append(grab, head, pop, body);
        document.body.append(sheet);
        ui = Object.assign(ui, { sheet, sub, filters, more, pop, body, chatItem: pop.querySelector('[data-proxy="gcw_toggle"]') });

        if (panel) addQuick1000(panel);
        if (mode === 'attack') {
            move(panel, body);
        } else if (mode === 'loot') {
            if (panel && !$$('.monster-card').some(isAlive)) panel.classList.add(`${P}-fold`);
            const row = lootBtn.closest('.bl-row-bottom') || lootBtn.parentElement;
            move(row, body);
            const input = $('#lootCount');
            if (input) {
                const minus = make('button', `${P}-step`, '−');
                const plus = make('button', `${P}-step`, '+');
                minus.type = plus.type = 'button';
                minus.setAttribute('aria-label', 'Loot one fewer');
                plus.setAttribute('aria-label', 'Loot one more');
                minus.addEventListener('click', () => stepLoot(-1));
                plus.addEventListener('click', () => stepLoot(1));
                input.insertAdjacentElement('beforebegin', minus);
                input.insertAdjacentElement('afterend', plus);
            }
        } else {
            const box = el('div', `${P}-own`);
            for (const [key, label] of [['joined', 'Joined'], ['unjoined', 'Unjoined']]) {
                const wrap = el('label');
                const cb = el('input');
                cb.type = 'checkbox';
                cb.checked = !!own[key];
                cb.addEventListener('change', () => { own[key] = cb.checked; saveOwn(); applyOwnFilter(); updateSub(); });
                wrap.append(cb, document.createTextNode(label));
                box.append(wrap);
            }
            box.append(el('p', '', 'Filters only change what this phone shows. Multi-target attacks unlock at LV 200.'));
            body.append(box);
        }

        grab.addEventListener('click', () => setOpen(sheet.dataset.open !== '1'));
        filters.addEventListener('click', () => setOpen(sheet.dataset.open !== '1'));
        menu.addEventListener('click', toggleMenu);
        more.addEventListener('click', () => {
            pop.hidden = !pop.hidden;
            more.setAttribute('aria-expanded', String(!pop.hidden));
        });
        pop.addEventListener('click', e => {
            const b = e.target instanceof Element ? e.target.closest('button[data-proxy]') : null;
            if (!b) return;
            pop.hidden = true;
            more.setAttribute('aria-expanded', 'false');
            proxy(b.dataset.proxy);
        });
        setOpen(mode !== 'loot' && store.get('sessionStorage', SHEET_KEY, false));

        if (typeof ResizeObserver === 'function') {
            sizeObserver = new ResizeObserver(() => setSheetHeight());
            sizeObserver.observe(sheet);
        }
        setSheetHeight();
    }

    function setSheetHeight() {
        if (!ui.sheet?.isConnected) return;
        document.documentElement.style.setProperty(`--${P}-sheet-h`, `${Math.ceil(ui.sheet.getBoundingClientRect().height)}px`);
    }

    // The game's #batchAttackStatus, shortened for the head line ('' when it only repeats "Selected: n/10").
    function statusText() {
        const raw = clean($('#batchAttackStatus')?.textContent);
        if (!raw || /^Selected:\s*\d+\s*\/\s*\d+$/.test(raw)) return '';
        let m = raw.match(/^\((\d+)\/(\d+)\).*?\((\d+)\s*stamina\)/i);
        if (m) return `⚔️ Attacking ${m[1]}/${m[2]} · ${m[3]} stamina each`;
        m = raw.match(/^Processing\s+(\d+)\s+monsters?\s+with\s+(\d+)\s+stamina/i);
        if (m) return `⚔️ Starting ${m[1]} × ${m[2]} stamina`;
        if (/^Done\.?$/i.test(raw)) return '✅ Done';
        return raw;
    }

    function updateSub() {
        if (!ui.sub) return;
        const stamina = clean($('#stamina_span')?.textContent);
        const stam = stamina ? ` · 💪 ${stamina}` : '';
        let text;
        let busy = false;
        if (mode === 'attack') {
            const selected = `Selected ${$$('.pickMonster:checked').length}/${MAX_SELECTED}`;
            const status = statusText();
            busy = /^⚔️/.test(status);
            text = busy ? `${status}${stam}` : `${status ? `${status} · ` : ''}${selected}${stam}`;
        } else if (mode === 'loot') {
            const unclaimed = clean($('.unclaimed-pill .count')?.textContent);
            const eligible = $$('.monster-card[data-eligible="1"]').length;
            text = `${unclaimed ? `Unclaimed ${unclaimed} · ` : ''}Eligible ${eligible} · Next ${Math.min(lootCount(), eligible)}`;
        } else {
            const alive = $$('.monster-card').filter(isAlive);
            const shown = alive.filter(c => c.style.display !== 'none').length;
            text = `${shown} of ${alive.length} shown${stam}`;
        }
        setText(ui.sub, text);
        ui.sub.classList.toggle(`${P}-busy`, busy);

        // Chat unread badge lives on the hidden 💬 button: mirror it as a dot on ⋯.
        const badge = $('#gcw_badge');
        const unread = badge && getComputedStyle(badge).display !== 'none' ? clean(badge.textContent) : '';
        const hasUnread = !!unread && unread !== '0';
        ui.more?.classList.toggle(`${P}-dot`, hasUnread);
        if (ui.chatItem) setText(ui.chatItem, hasUnread ? `💬 Chat (${unread})` : '💬 Chat');
    }

    // -------------------------------------------------------- results popups

    const TAGS = /<\/?(?:strong|b|em|i|u|span)\s*>|<br\s*\/?>/gi;

    function cleanResults() {
        for (const root of [$('#bamList'), $('#bamSummary'), $('#blmNote'), $('#blmSummary')]) {
            if (!root) continue;
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            for (const t of nodes) {
                if (TAGS.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(TAGS, m => /^<br/i.test(m) ? ' ' : '');
                TAGS.lastIndex = 0;
            }
        }
        // "#12345" → "#12345 · Fernfang Goblin" (from the card on this page).
        for (const div of $$('#bamList div')) {
            if (div.children.length) continue;
            const m = clean(div.textContent).match(/^#(\d+)$/);
            if (!m) continue;
            const name = clean($(`.monster-card[data-monster-id="${m[1]}"] h3`)?.textContent);
            if (name) div.append(make('span', `${P}-rname`, ` · ${name}`));
        }
    }

    function prepModals() {
        for (const id of ['batchAttackModal', 'batchLootModal']) {
            const actions = document.getElementById(id)?.querySelector('.blm-actions');
            if (!actions || actions.querySelector(`.${P}-reload`)) continue;
            const b = make('button', `btn-ghost ${P}-reload`, 'Close & refresh');
            b.type = 'button';
            b.addEventListener('click', () => location.reload());
            actions.append(b);
        }
        const roots = ['bamList', 'blmNote', 'blmSummary'].map(id => document.getElementById(id)).filter(Boolean);
        if (roots.length) {
            modalObserver = new MutationObserver(() => cleanResults());
            for (const r of roots) modalObserver.observe(r, { childList: true, subtree: true, characterData: true });
            cleanResults();
        }
    }

    // ----------------------------------------------------------------- scan

    function scan() {
        scanTimer = null;
        if (!on) return;
        $$('.monster-card').forEach(prepCard);
        if (own.name && !$('#fNameSel') && !typeList().some(([k]) => k === own.name)) {
            own.name = '';      // that type is gone (all dead): back to All
            saveOwn();
        }
        applyOwnFilter();
        renderChips();
        renderLootBadges();
        updateSub();
    }

    function scheduleScan() {
        if (scanTimer !== null) return;
        scanTimer = setTimeout(scan, 150);
    }

    const OURS = `.${P}-hp, .${P}-lx, .vws-slot`;

    function relevant(r) {
        const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!t || t.closest(`.death-timer, .vws-slot, .${P}-hp, .${P}-lx`)) return false;
        if (r.type === 'attributes') return true;
        return [...r.addedNodes, ...r.removedNodes].some(n => n.nodeType === 1 && !n.matches(OURS));
    }

    // ------------------------------------------------------------ Auto Farm (0.4.6)
    // LV 400+: the game's #autoFarmPanel folds to its own header line. Our summary text mirrors the game's
    // "Monsters n / N" bar (#afMiniKillsText, which the game refreshes from auto_farm_status.php); the state
    // badge is the game's own. A tap on the header line opens or folds it (remembered). Nothing is clicked or sent.
    const AF_KEY = `${P}-af-open`;

    function syncAutoFarm() {
        if (!ui.afSum) return;
        const kills = clean($('#afMiniKillsText')?.textContent);
        setText(ui.afSum, kills ? `Monsters ${kills}` : '');
    }

    function setupAutoFarm() {
        const panel = $('#autoFarmPanel');
        const head = panel?.firstElementChild;
        if (!panel || !head || !$('#afStateBadge', panel)) return;
        panel.classList.add(`${P}-af`);
        head.classList.add(`${P}-af-head`);
        panel.classList.toggle(`${P}-af-open`, store.get('localStorage', AF_KEY, false) === true);
        ui.afSum = make('span', `${P}-af-sum`);
        head.firstElementChild?.insertAdjacentElement('afterend', ui.afSum);
        head.setAttribute('role', 'button');
        head.setAttribute('aria-expanded', String(panel.classList.contains(`${P}-af-open`)));
        syncAutoFarm();
    }

    document.addEventListener('click', e => {
        if (!on || !(e.target instanceof Element)) return;
        const head = e.target.closest(`#autoFarmPanel > .${P}-af-head`);
        if (!head || e.target.closest('button, a, input, select, label')) return;
        const panel = head.parentElement;
        const open = panel.classList.toggle(`${P}-af-open`);
        head.setAttribute('aria-expanded', String(open));
        store.set('localStorage', AF_KEY, open);
    });

    // ---------------------------------------------------- Auto Summon Timers (0.5.0)
    // The game's timer box folds to its title line: bosses alive now and the next spawn, read from the game's own countdowns.
    const AS_KEY = `${P}-as-open`;

    function syncSummons() {
        if (!ui.asSum) return;
        const cards = $$('.auto-summon-card', ui.asSum.closest(`.${P}-as`));
        const alive = cards.filter(c => c.dataset.alive === '1').length;
        const next = cards.filter(c => c.dataset.alive !== '1').sort((a, b) => (a.dataset.nextTs || 0) - (b.dataset.nextTs || 0))[0];
        const time = clean(next?.querySelector('.auto-summon-timer')?.textContent);
        setText(ui.asSum, [alive ? `${alive} alive` : '', time ? `next ${time}` : ''].filter(Boolean).join(' · '));
    }

    function setupSummons() {
        const box = $('.auto-summon-card')?.closest('.batch-loot-card');
        const head = box?.firstElementChild;
        if (!head || head.querySelector('.auto-summon-card')) return;
        box.classList.add(`${P}-as`);
        head.classList.add(`${P}-as-head`);
        box.classList.toggle(`${P}-as-open`, store.get('localStorage', AS_KEY, false) === true);
        ui.asSum = make('span', `${P}-as-sum`);
        head.append(ui.asSum);
        head.setAttribute('role', 'button');
        head.setAttribute('aria-expanded', String(box.classList.contains(`${P}-as-open`)));
        syncSummons();
    }

    document.addEventListener('click', e => {
        const head = on && e.target instanceof Element ? e.target.closest(`.${P}-as-head`) : null;
        if (!head) return;
        const open = head.parentElement.classList.toggle(`${P}-as-open`);
        head.setAttribute('aria-expanded', String(open));
        store.set('localStorage', AS_KEY, open);
    });

    // Height of the game's fixed top bar, for the pinned chips.
    function setTopHeight() {
        const bar = $('.game-topbar');
        const h = bar && getComputedStyle(bar).position === 'fixed' ? Math.max(0, Math.floor(bar.getBoundingClientRect().bottom)) : 0;
        document.documentElement.style.setProperty(`--${P}-top-h`, `${h}px`);
    }

    // ------------------------------------------------------- enable/disable

    function enable() {
        if (on) return;
        on = true;
        document.body.classList.add(`${P}-on`);

        const container = $('.monster-container');
        ui.chips = make('nav');
        ui.chips.id = `${P}-chips`;
        ui.chips.setAttribute('aria-label', 'Monster types');
        container.insertAdjacentElement('beforebegin', ui.chips);
        ui.chips.addEventListener('click', e => {
            const b = e.target instanceof Element ? e.target.closest('button[data-key]') : null;
            if (!b) return;
            const top = container.getBoundingClientRect().top;
            const chips = ui.chips.getBoundingClientRect();
            setType(b.dataset.key);
            // Tapped while pinned, somewhere down the list: the filtered list starts right under the chips.
            if (top < chips.bottom - 1) window.scrollBy(0, container.getBoundingClientRect().top - chips.bottom - 6);
        });
        chipSig = '';

        foldPreamble();
        setupAutoFarm();
        setupSummons();
        buildSheet();
        setTopHeight();
        const bar = $('.game-topbar');
        if (bar && typeof ResizeObserver === 'function') {
            barObserver = new ResizeObserver(setTopHeight);
            barObserver.observe(bar);
        }
        prepModals();
        scan();

        observer = new MutationObserver(records => { if (records.some(relevant)) scheduleScan(); });
        observer.observe(container, {
            childList: true, subtree: true, attributes: true,
            attributeFilter: ['data-eligible', 'data-dead', 'data-joined', 'data-name']
        });
        const status = $('#batchAttackStatus');
        if (status && mode === 'attack') {
            statusObserver = new MutationObserver(() => updateSub());
            statusObserver.observe(status, { childList: true, subtree: true, characterData: true });
        }
        tickTimer = setInterval(() => { updateSub(); syncAutoFarm(); syncSummons(); }, 1000);
    }

    function disable() {
        if (!on) return;
        on = false;
        observer?.disconnect();
        modalObserver?.disconnect();
        sizeObserver?.disconnect();
        statusObserver?.disconnect();
        barObserver?.disconnect();
        observer = modalObserver = sizeObserver = statusObserver = barObserver = null;
        clearInterval(tickTimer);
        clearTimeout(scanTimer);
        tickTimer = scanTimer = null;

        clearOwnFilter();
        restoreMoved();
        for (const node of created) node.remove();
        created.clear();
        $('#autoFarmPanel > [role="button"]')?.removeAttribute('role');
        $('#autoFarmPanel > [aria-expanded]')?.removeAttribute('aria-expanded');
        $$(`.${P}-as-head`).forEach(n => { n.removeAttribute('role'); n.removeAttribute('aria-expanded'); });
        for (const cls of ['act', 'act-join', 'dt', 'fold', 'sel', 'af', 'af-head', 'af-open', 'as', 'as-head', 'as-open']) {
            $$(`.${P}-${cls}`).forEach(n => n.classList.remove(`${P}-${cls}`));
        }
        document.body.classList.remove(`${P}-on`, `${P}-info-open`);
        document.documentElement.style.removeProperty(`--${P}-sheet-h`);
        document.documentElement.style.removeProperty(`--${P}-top-h`);
        ui = {};
        mode = null;
    }

    // ---------------------------------------------------------------- wiring

    document.addEventListener('click', tapSelect);
    document.addEventListener('change', e => {
        if (!on || !(e.target instanceof Element)) return;
        if (e.target.id === 'fNameSel') { renderChips(); updateSub(); }
        else if (e.target.id === 'lootCount') { renderLootBadges(); updateSub(); }
        else if (e.target.matches('.pickMonster')) updateSub();
    });
    document.addEventListener('input', e => {
        if (on && e.target instanceof Element && e.target.id === 'lootCount') { renderLootBadges(); updateSub(); }
    });
    // Close the ⋯ popover when tapping elsewhere.
    document.addEventListener('pointerdown', e => {
        if (!on || !ui.pop || ui.pop.hidden) return;
        if (e.target instanceof Element && e.target.closest(`.${P}-pop, .${P}-head`)) return;
        ui.pop.hidden = true;
        ui.more?.setAttribute('aria-expanded', 'false');
    }, true);

    // --------------------------------------------------------- battle page
    //
    // 0.3.1 (Handoff 3): built on two saved battle.php sources (a Wilderness wave battle, alive;
    // a guild dungeon battle, dead with loot unclaimed). Waves, Wilderness and guild dungeons share
    // the template. Exact selectors only; each piece does nothing if its node is missing.
    //  - Basic attacks (.battle-actions-buttons > .attack-btn): one row, short name over the stamina
    //    cost, taken from data-skill-id like the game's own click handler (data-stam-cost is always
    //    "1"). Labels are CSS only: the game's node, text and handler are untouched, and the game's
    //    1 s spinner replaces the cost while it runs. Class skills (.class-skill-bar) stay the game's
    //    own buttons, styled as one compact chip each in a swipeable row (0.4.14).
    //  - #vmi-vitals under the Action card: HP and MP from #pHpText / #pManaText (which the game
    //    updates after each hit), rank and EXP-cap progress, "You are dead" when HP is 0, and the game's
    //    heal row (moved). No hit-back figures: the game's Retaliation Preview only counts base DEF.
    //  - Dead monster with unclaimed loot: the game's #loot-button moved up under the Action card.
    //  - Player ("You") card hidden once the strip is built (0.3.4); the game still updates it.
    //  - Battle Info, Leaderboard, Attack Log and Possible Loot folded to one line by
    //    clipping the card itself. The game rewrites the leaderboard and log innerHTML after each hit,
    //    but the cards persist, so the folds and their live summaries (a CSS variable) survive.
    //  - Monster art: a 120px banner; tap it for the full picture.

    const BT_KEY = `${P}-bt-open`;
    const STAM_COST = { '0': 1, '-1': 10, '-2': 50, '-3': 100, '-4': 200, '-5': 1000 };
    const FOLDS = [['info', 'info'], ['board', 'board'], ['log', 'log'], ['loot', 'loot']];
    const bt = {
        on: false, moved: [], created: new Set(), marks: [], sums: new Set(),
        els: null, btns: [], vitals: null, me: null,
        live: null, liveTimer: null
    };

    const fmtN = n => Number(n).toLocaleString('en-US');
    const pair = (text, unit) => {
        const m = clean(text).match(new RegExp(`([\\d,]+)\\s*\\/\\s*([\\d,]+)\\s*${unit}\\b`, 'i'));
        if (!m) return null;
        const cur = num(m[1]), max = num(m[2]);
        return cur == null || !max ? null : { cur, max };
    };
    const pidOf = a => ((a?.getAttribute('href') || '').match(/[?&]pid=(\d+)/) || [])[1] || null;

    function btMark(node, cls) {
        if (!node || node.classList.contains(cls)) return;
        node.classList.add(cls);
        bt.marks.push([node, cls]);
    }
    function btMake(tag, cls, text) { const n = el(tag, cls, text); bt.created.add(n); return n; }
    function btMove(node, parent, before = null) {
        if (!node || !parent) return;
        bt.moved.push({ node, parent: node.parentNode, next: node.nextSibling });
        parent.insertBefore(node, before);
    }
    // Folded-card summary as a CSS string on the card (read by its ::after).
    function btSum(node, text) {
        if (!node) return;
        const v = JSON.stringify(text || '');
        if (node.style.getPropertyValue(`--${P}-sum`) !== v) node.style.setProperty(`--${P}-sum`, v);
        bt.sums.add(node);
    }

    function btFind() {
        const grid = $('.battle-grid');
        if (!grid) return null;
        const monster = $('.monster-card', grid);
        const healBtn = $('#usePotionBtn') || $('#timedHealBtn');
        return {
            grid, monster,
            action: monster ? $(':scope > .battle-actions-card', monster) : null,
            buttons: $('.battle-actions-buttons', grid),
            image: $('#monsterImage'),
            player: $('.player-card', grid),
            info: $('.battleinfo-card', grid),
            board: $('.leaderboard-panel'),
            log: $('.log-panel'),
            loot: $('.loot-grid')?.closest('.panel') || null,
            lootBtn: $('#loot-button'),
            heal: healBtn ? healBtn.closest('.inline-chips') || healBtn.parentElement : null
        };
    }

    // Your own player ID, from the profile link in the game's side drawer (only used to find your
    // row in the leaderboard; never stored).
    const myPid = () => pidOf($('#sideDrawer .side-head a[href*="player.php"]'));

    function setupAttacks(els) {
        const host = els.buttons;
        if (!host) return [];
        addBattle1000(host);
        const btns = $$(':scope > .attack-btn', host).filter(b => !b.classList.contains('skill-slot'));
        if (!btns.length) return [];
        const names = btns.map(b => clean(b.dataset.skillName || b.textContent).replace(/\([^)]*\)/g, '').trim() || 'Attack');
        // "Power Slash" → "Power" when every multi-word name ends in the same word.
        const multi = names.filter(n => n.includes(' '));
        const lasts = multi.map(n => n.split(' ').pop().toLowerCase());
        const strip = multi.length > 0 && lasts.every(l => l === lasts[0]);
        btns.forEach((b, i) => {
            let name = names[i];
            if (strip && name.includes(' ')) name = name.split(' ').slice(0, -1).join(' ');
            if (/^world breaker/i.test(name)) name = 'Breaker'; // six across: the full name doesn't fit
            let cost = STAM_COST[b.dataset.skillId];
            if (cost == null) {
                const m = clean(b.textContent).match(/\(\s*([\d,]+)\s*STAM/i);
                cost = m ? num(m[1]) : null;
            }
            b.dataset.vmiName = name;
            b.dataset.vmiCost = cost != null ? String(cost) : '';
            btMark(b, `${P}-atk-btn`);
        });
        btMark(host, `${P}-atk`);
        host.style.setProperty(`--${P}-atk-n`, String(Math.min(btns.length, 6)));
        host.style.setProperty(`--${P}-atk-fs`, btns.length > 5 ? '10px' : '11px');
        return btns;
    }

    function rankInfo() {
        const board = bt.els?.board;
        const rows = board ? $$('.lb-row', board) : [];
        if (!rows.length) return null;
        let rank = null;
        if (bt.me) {
            const row = rows.find(r => $$('a[href*="pid="]', r).some(a => pidOf(a) === bt.me));
            if (row) rank = clean(row.querySelector('.lb-rank')?.textContent).replace(/^#/, '') || String(rows.indexOf(row) + 1);
        }
        if (!rank) {
            // Fallback: the player card's "Rank #25" chip (page load value).
            const m = $$('.chip', bt.els.player || document).map(c => clean(c.textContent).match(/^Rank\s*#(\d+)$/i)).find(Boolean);
            if (m) rank = m[1];
        }
        return { rank, total: rows.length };
    }

    function capInfo() {
        const s = $('#yourStats');
        const mine = num($('#yourDamageValue')?.textContent);
        if (!s || mine == null) return null;
        const maxhp = num(s.dataset.maxhp);
        const f = parseFloat(s.dataset.capfraction);
        if (!maxhp || !(f > 0)) return null;
        const need = Math.ceil(f * maxhp);
        const p = 100 * mine / need;
        return {
            mine, need, reached: mine >= need,
            perc: String(s.dataset.capperc || f * 100).replace(/\.0+$/, ''),
            pct: `${p < 10 ? p.toFixed(1) : Math.floor(p)}%`
        };
    }

    function buildVitals(els) {
        if (!els.monster || !$('#pHpText')) return false;
        const box = btMake('div');
        box.id = `${P}-vitals`;
        const row = el('div', `${P}-vrow`);
        const hp = el('div', `${P}-v ${P}-hp`);
        const mp = el('div', `${P}-v ${P}-mp`);
        for (const v of [hp, mp]) {
            const bar = el('i');
            bar.append(el('b'));
            v.append(el('span'), bar);
        }
        row.append(hp, mp);
        const stats = el('div', `${P}-vnote ${P}-vstats`);
        const rank = el('span');
        const cap = el('span');
        stats.append(rank, cap);
        const danger = el('div', `${P}-vnote ${P}-danger`);
        const heal = el('div', `${P}-heal`);
        box.append(row, stats, danger, heal);

        const after = els.lootBtn?.parentElement === els.monster ? els.lootBtn : els.action;
        if (after && after.parentElement === els.monster) after.insertAdjacentElement('afterend', box);
        else els.monster.insertBefore(box, $(':scope > .monster-hp-wrap', els.monster));
        if (els.heal && els.player?.contains(els.heal)) btMove(els.heal, heal);
        heal.hidden = !heal.children.length;
        bt.vitals = { box, hp, mp, stats, rank, cap, danger };
        return true;
    }

    function renderVitals() {
        const v = bt.vitals;
        if (!v) return;
        const hp = pair($('#pHpText')?.textContent, 'HP');
        const mp = pair($('#pManaText')?.textContent, 'MP');
        const fill = (node, p, label) => {
            node.hidden = !p;
            if (!p) return 0;
            const pct = Math.max(0, Math.min(100, 100 * p.cur / p.max));
            setText(node.firstChild, `${label} ${fmtN(p.cur)} / ${fmtN(p.max)}`);
            const w = `${pct}%`;
            if (node.lastChild.firstChild.style.width !== w) node.lastChild.firstChild.style.width = w;
            return pct;
        };
        const hpPct = fill(v.hp, hp, hp && hp.cur <= 0 ? '💀' : '❤️');
        v.hp.classList.toggle(`${P}-low`, !!hp && hp.cur > 0 && hpPct < 30);
        v.hp.classList.toggle(`${P}-dead`, !!hp && hp.cur <= 0);
        fill(v.mp, mp, '💠');

        const r = rankInfo();
        const c = capInfo();
        setText(v.rank, r ? (r.rank ? `🏅 #${r.rank} of ${r.total}` : `🏅 ${r.total} attackers`) : '');
        setText(v.cap, !c ? '' : c.reached ? `🎯 EXP cap reached (${c.perc}%)`
            : `🎯 EXP cap ${c.pct} · ${short(c.mine)} / ${short(c.need)}`);
        v.cap.classList.toggle(`${P}-warn`, !!c && c.reached);
        if (c) v.cap.title = c.reached ? `Your damage reached the ${c.perc}% EXP cap: more damage adds no EXP.`
            : `${fmtN(c.mine)} of ${fmtN(c.need)} damage counts toward EXP (cap ${c.perc}% of the monster's HP).`;
        v.rank.hidden = !r;
        v.cap.hidden = !c;
        v.stats.hidden = !r && !c;

        const danger = hp && hp.cur <= 0 ? '💀 You are dead: heal before attacking.' : '';
        setText(v.danger, danger);
        v.danger.hidden = !danger;
    }

    function infoSummary(info) {
        let cap = '', capDmg = '', rate = '';
        for (const b of $$('.stat-block', info)) {
            const label = clean($('.label', b)?.textContent);
            const val = clean($('strong', b)?.textContent);
            if (/^EXP\s*Cap$/i.test(label)) {
                cap = val.replace(/\.0+%$/, '%');
                const m = clean(b.textContent).match(/Deal\s*~?\s*([\d,]+)\s*dmg/i);
                if (m) capDmg = short(num(m[1]));
            } else if (/^EXP\s*\/\s*DMG$/i.test(label)) {
                rate = val.replace(/(\.\d*?[1-9])0+$/, '$1');
            }
        }
        const slain = $('#loot-button') || /monster has been slain/i.test(info.textContent || '') ? '🏁 Slain' : '';
        return [cap && `Cap ${cap}${capDmg ? ` (~${capDmg})` : ''}`, rate && `${rate}/dmg`, slain].filter(Boolean).join(' · ');
    }

    // Newest Attack Log entry. Page load: "⚔️ <name> used Slash dealt 31840 DMG!" (dungeons have no
    // "used"); after a hit the game writes "⚔️ <name> used Slash (extra) for 31,840 DMG!".
    function logSummary(log) {
        const text = clean(log.textContent).replace(/^📜\s*Attack Log\s*/i, '');
        const m = text.match(/⚔️?\s*(.+?)\s+(?:used\s+(.+?)\s+)?(?:dealt|for)\s+([\d,]+)\s*DMG/);
        if (!m) return '';
        const who = m[1].length > 16 ? `${m[1].slice(0, 15)}…` : m[1];
        const skill = (m[2] || '').replace(/\s*\(.*$/, '');
        const dmg = num(m[3]);
        return [who, skill, dmg == null ? m[3] : dmg >= 1e5 ? short(dmg) : fmtN(dmg)].filter(Boolean).join(' · ');
    }

    // Thresholds met, live from your current damage (.loot-card.unlocked is page-load only).
    function lootSummary(panel) {
        const cards = $$('.loot-card', panel);
        if (!cards.length) return '';
        const mine = num($('#yourDamageValue')?.textContent);
        let met = 0, known = 0;
        for (const c of cards) {
            const m = clean($('.loot-stats', c)?.textContent).match(/DMG\s*req\s*:\s*([\d,]+)/i);
            const req = m ? num(m[1]) : null;
            if (req == null || mine == null) continue;
            known++;
            if (mine >= req) met++;
        }
        return known ? `${met}/${cards.length} met` : `${cards.length} items`;
    }

    function renderSummaries() {
        const e = bt.els;
        if (!e) return;
        if (e.info?.dataset.vmiFold) btSum(e.info, infoSummary(e.info));
        if (e.board?.dataset.vmiFold) {
            const r = rankInfo();
            btSum(e.board, !r ? '' : r.rank ? `You #${r.rank} of ${r.total}` : `${r.total} attackers`);
        }
        if (e.log?.dataset.vmiFold) btSum(e.log, logSummary(e.log));
        if (e.loot?.dataset.vmiFold) btSum(e.loot, lootSummary(e.loot));
    }

    // Name and race on one line: the race chip moves up into the headline, in place of the HP text
    // (a page-load value; the red bar and #hpText below are the live ones).
    function setupMonsterHead(els) {
        const head = els.monster ? $(':scope > .card-headline', els.monster) : null;
        if (!head) return;
        const sub = $(':scope > .card-sub', head);
        if (sub && /\bHP\b/i.test(sub.textContent || '')) btMark(sub, `${P}-gone`);
        const race = $(':scope > .monster-race-line', els.monster);
        if (race) {
            btMove(race, head);
            btMark(race, `${P}-race`);
        }
        btMark(head, `${P}-mhead`);
    }

    function setupFolds(els) {
        const saved = store.get('localStorage', BT_KEY, {});
        for (const [key, prop] of FOLDS) {
            const box = els[prop];
            if (!box) continue;
            btMark(box, `${P}-fold-box`);
            box.dataset.vmiFold = key;
            box.classList.toggle(`${P}-unfold`, saved[key] === true);
        }
    }

    function setFold(box, open) {
        box.classList.toggle(`${P}-unfold`, open);
        const saved = store.get('localStorage', BT_KEY, {});
        saved[box.dataset.vmiFold] = open;
        store.set('localStorage', BT_KEY, saved);
    }

    // Only a real re-render of the attack buttons rebuilds the layout. The game's own refreshes
    // after a hit (leaderboard, log, HP/MP texts, damage) only update the vitals and summaries.
    function btNeedsRebuild() {
        const host = $('.battle-actions-buttons');
        if (host && $$(':scope > .attack-btn', host).some(b => !b.classList.contains(`${P}-atk-btn`))) return true;
        return !!bt.vitals && !bt.vitals.box.isConnected;
    }

    function btRefresh() {
        bt.liveTimer = null;
        if (!bt.on) return;
        if (btNeedsRebuild()) { disableBattle(); enableBattle(); return; }
        renderVitals();
        renderSummaries();
    }

    function btSchedule() {
        if (bt.liveTimer === null) bt.liveTimer = setTimeout(btRefresh, 60);
    }

    function enableBattle() {
        if (bt.on) return;
        const els = btFind();
        if (!els) return;
        bt.on = true;
        bt.els = els;
        bt.me = myPid();
        document.body.classList.add(`${P}-bt`);

        bt.btns = setupAttacks(els);
        if (els.lootBtn && els.action) {
            btMove(els.lootBtn, els.monster, els.action.nextSibling);
            btMark(els.lootBtn, `${P}-lootbtn`);
        }
        const vitalsOk = buildVitals(els);
        if (els.image) btMark(els.image, `${P}-mimg`);
        // The "You" card only repeats what the HP/MP strip shows (its heal row is already moved out),
        // so it is hidden. Its nodes stay in the page: the game keeps updating them and the strip reads them.
        if (vitalsOk && els.player) btMark(els.player, `${P}-gone`);
        setupMonsterHead(els);
        setupFolds(els);
        renderVitals();
        renderSummaries();

        bt.live = new MutationObserver(btSchedule);
        const opts = { childList: true, subtree: true, characterData: true };
        for (const node of [$('#pHpText'), $('#pManaText'), $('#yourDamageValue'), $('#capNotice'),
            els.board, els.log, els.action]) {
            if (node) bt.live.observe(node, opts);
        }
    }

    function disableBattle() {
        if (!bt.on) return;
        bt.on = false;
        bt.live?.disconnect();
        clearTimeout(bt.liveTimer);
        while (bt.moved.length) {
            const { node, parent, next } = bt.moved.pop();
            if (!parent || !parent.isConnected) continue;
            parent.insertBefore(node, next && next.parentNode === parent ? next : null);
        }
        for (const n of bt.created) n.remove();
        bt.created.clear();
        for (const [n, cls] of bt.marks) n.classList.remove(cls);
        bt.marks = [];
        for (const n of bt.sums) n.style.removeProperty(`--${P}-sum`);
        bt.sums.clear();
        for (const n of $$('[data-vmi-fold]')) { delete n.dataset.vmiFold; n.classList.remove(`${P}-unfold`); }
        for (const b of bt.btns) {
            delete b.dataset.vmiName;
            delete b.dataset.vmiCost;
        }
        bt.els?.buttons?.style.removeProperty(`--${P}-atk-n`);
        bt.els?.image?.classList.remove(`${P}-mimg-full`);
        Object.assign(bt, { els: null, btns: [], vitals: null, me: null, live: null, liveTimer: null });
        document.body.classList.remove(`${P}-bt`);
    }

    // Folded card: a tap anywhere opens it. Open card: a tap on its heading line folds it again.
    // Monster banner: a tap shows the whole picture (and back).
    document.addEventListener('click', e => {
        if (!bt.on || !(e.target instanceof Element)) return;
        const t = e.target;
        if (t.id === 'monsterImage' && t.classList.contains(`${P}-mimg`)) {
            t.classList.toggle(`${P}-mimg-full`);
            return;
        }
        const box = t.closest(`.${P}-fold-box`);
        if (!box || t.closest('a, button, input, select, textarea, label, summary, .formula-header')) return;
        const open = box.classList.contains(`${P}-unfold`);
        if (open && e.clientY - box.getBoundingClientRect().top > 44) return;
        setFold(box, !open);
    });

    // ------------------------------------------------ battle bottom bar (0.4.0)
    //
    // Handoff 4 (veyra/handoff-4-battle-navigator-mobile.md). One bar at the bottom of every battle page:
    // ☰ · ⬅ Back · monster name (+ Navigator status) · ▴ · ⋯. It replaces the game's four floating buttons,
    // which are hidden and opened from the bar by clicking the game's own button (same drawers, same handlers).
    // On wave battles with the Wave Navigator (#vwn02-root), the Navigator panel is moved into the bar
    // (moved, never cloned; put back on rotation). Collapsed it is one strip "◀ previous | next ▶" made of the
    // Navigator's own card buttons, so a tap joins and opens exactly as before; ▴ shows its full hand.
    // The bar's height goes into --vmi-sheet-h: page padding, scroll marker and chat sit above it.
    // Independent of the battle layout above (which rebuilds itself when the game re-renders the buttons).

    const DOCK_KEY = `${P}-dock-open`;
    const dk = {
        on: false, el: null, slot: null, title: null, sub: null, back: null, expand: null, more: null, pop: null,
        chatItem: null, nav: null, navFrom: null, navWait: null, infoObs: null, ro: null, tick: null
    };

    // The page's own "⬅ Back to …" link (above the battle grid; never the side drawer or our bar).
    function battleBackLink() {
        // The new Inventory (12/31) calls its way back "Dashboard", without the word.
        const vault = $('#armory .vault-banner a[href]');
        if (vault) return vault;
        const grid = $('.battle-grid');
        for (const a of $$('a[href]')) {
            if (a.closest(`#sideDrawer, .game-topbar, #vwn02-root, #${P}-dock`)) continue;
            if (grid && !(a.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
            if (/\bback\b/i.test(a.textContent || '')) return a;
        }
        return null;
    }

    // Monster name from the card title: its own text, without the leading emoji or the DEAD chip.
    function monsterName() {
        const t = $('.battle-grid .monster-card .card-title');
        if (!t) return '';
        let s = '';
        for (const n of t.childNodes) if (n.nodeType === 3) s += n.data;
        s = clean(s).replace(/^[^\p{L}\p{N}]+/u, '');
        return s || clean(t.textContent);
    }

    function chatUnread() {
        const badge = $('#gcw_badge');
        const n = badge && getComputedStyle(badge).display !== 'none' ? clean(badge.textContent) : '';
        return n && n !== '0' ? n : '';
    }

    function dockTick() {
        const unread = chatUnread();
        dk.more?.classList.toggle(`${P}-dot`, !!unread);
        if (dk.chatItem) setText(dk.chatItem, unread ? `💬 Chat (${unread})` : '💬 Chat');
    }

    function setDockHeight() {
        if (!dk.el?.isConnected) return;
        document.documentElement.style.setProperty(`--${P}-sheet-h`, `${Math.ceil(dk.el.getBoundingClientRect().height)}px`);
    }

    function setDockOpen(open) {
        if (!dk.nav) return;
        dk.nav.classList.toggle(`${P}-dock-open`, open);
        dk.expand.textContent = open ? '▾' : '▴';
        dk.expand.setAttribute('aria-expanded', String(open));
        dk.expand.setAttribute('aria-label', open ? 'Show only previous and next' : 'Show all encounter cards');
        store.set('localStorage', DOCK_KEY, open);
    }

    // The Navigator's status line ("4 of 78 living", "Joining …", errors), shown under the monster name.
    function syncNavInfo() {
        const info = dk.nav ? $('#vwn-info', dk.nav) : null;
        if (!info || !dk.sub) return;
        const text = clean(info.textContent).replace(/\s*·\s*Updated\b.*$/i, '');
        setText(dk.sub, text);
        dk.sub.hidden = !text;
        dk.sub.classList.toggle(`${P}-err`, info.classList.contains('is-error'));
        dk.sub.classList.toggle(`${P}-busy`, !info.classList.contains('is-error') && /…$/.test(text));
    }

    function adoptNavigator(root) {
        if (!dk.on || dk.nav || !root) return;
        dk.navWait?.disconnect();
        dk.navWait = null;
        dk.nav = root;
        dk.navFrom = { parent: root.parentNode, next: root.nextSibling };
        dk.slot.appendChild(root);
        root.classList.add(`${P}-docked`);
        dk.el.classList.add(`${P}-has-nav`);
        dk.expand.hidden = false;
        setDockOpen(store.get('localStorage', DOCK_KEY, false) === true);
        const info = $('#vwn-info', root);
        if (info) {
            dk.infoObs = new MutationObserver(syncNavInfo);
            dk.infoObs.observe(info, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        }
        syncNavInfo();
    }

    function releaseNavigator() {
        if (!dk.nav) return;
        dk.infoObs?.disconnect();
        dk.infoObs = null;
        dk.nav.classList.remove(`${P}-docked`, `${P}-dock-open`);
        const { parent, next } = dk.navFrom || {};
        if (parent?.isConnected) parent.insertBefore(dk.nav, next && next.parentNode === parent ? next : null);
        else document.body.appendChild(dk.nav);
        dk.nav = null;
        dk.navFrom = null;
    }

    // 0.4.9: some pages carry double-encoded text (the guild dungeon floor's <title> reads "Shadowbridge Warrens â€”
    // Plunder Warrens"): UTF-8 bytes shown as Windows-1252. Turn the characters back into bytes and decode them as
    // UTF-8; any text that isn't exactly that comes back unchanged.
    const CP1252 = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87,
        0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
        0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A,
        0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
    function unmangle(s) {
        if (!/[Â-ô][\u0080-¿Œ-™]/.test(s) || typeof TextDecoder !== 'function') return s;
        const bytes = [];
        for (const ch of s) {
            const c = ch.codePointAt(0);
            if (c < 256) bytes.push(c);
            else if (CP1252[c]) bytes.push(CP1252[c]);
            else return s;
        }
        try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)); } catch (_) { return s; }
    }

    // 0.4.8: on other pages the bar has no Navigator: ☰ · ↩ Back · page title · ⋯.
    // 0.4.15 (user request): guild dungeon pages show only the area you are in. Instance map "Shadowbridge Warrens —
    // Instance #12345" → "Shadowbridge Warrens"; floor "Shadowbridge Warrens — Plunder Warrens" → "Plunder Warrens".
    const shortTitle = t => t.replace(/\s+[—–-]\s+Instance\s*#\s*\d+\s*$/i, '');
    const FLOOR_PAGE = /\/guild_dungeon_location\.php$/i.test(location.pathname);
    function pageTitle() {
        for (const h of $$('h1, h2')) {
            if (h.closest(`#sideDrawer, .game-topbar, #${P}-dock, [role="dialog"], dialog`) || !h.getBoundingClientRect().height) continue;
            const t = shortTitle(unmangle(clean(h.textContent)).replace(/^[^\p{L}\p{N}[(]+/u, ''));   // keep "[DA] …"
            if (t) return t.length > 40 ? `${t.slice(0, 39)}…` : t;
        }
        let t = shortTitle(unmangle(clean(document.title)));
        if (FLOOR_PAGE) t = t.split(/\s+[—–]\s+/).pop();
        return t.split(/\s+[|·–-]\s+/)[0] || 'Veyra';
    }

    function enableDock() {
        if (dk.on || !document.body) return;
        dk.on = true;
        document.body.classList.add(`${P}-dk`);

        const bar = el('div');
        bar.id = `${P}-dock`;
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', BATTLE ? 'Battle controls' : 'Page controls');
        const slot = el('div', `${P}-dslot`);

        const head = el('div', `${P}-head`);
        const menu = el('button', `${P}-hbtn ${P}-icon`, '☰');
        menu.type = 'button';
        menu.setAttribute('aria-label', 'Menu');
        const link = battleBackLink();
        const linkText = link ? clean(link.textContent).replace(/^[^\p{L}]+/u, '') : '';
        // "Back to event" → "Event", "Back to wave" → "Wave", "Back to dungeon" → "Dungeon".
        let where = (linkText.match(/^back\s+to\s+(?:the\s+)?(.+)$/i) || [])[1] || (link?.closest('#armory') ? linkText : '');
        where = where.split(/\s+/)[0] || '';
        where = where.length > 1 && where.length <= 10 ? where[0].toUpperCase() + where.slice(1).toLowerCase() : 'Back';
        const back = el('button', `${P}-hbtn ${P}-backchip`, `↩︎ ${where}`);
        back.type = 'button';
        back.hidden = !link;
        back.setAttribute('aria-label', linkText || 'Back');
        const title = el('div', `${P}-title`);
        const name = el('b', '', BATTLE ? monsterName() || 'Battle' : pageTitle());
        const sub = el('span', `${P}-sub`);
        sub.hidden = true;
        title.append(name, sub);
        const expand = el('button', `${P}-hbtn ${P}-icon`, '▴');
        expand.type = 'button';
        expand.hidden = true;
        const more = el('button', `${P}-hbtn ${P}-icon`, '⋯');
        more.type = 'button';
        more.setAttribute('aria-label', 'Quick sets, potions and chat');
        more.setAttribute('aria-expanded', 'false');
        // 0.4.16: buttons in two side groups so the title can sit in the middle of the bar (CSS grid on .vmi-head).
        const left = el('div', `${P}-hside ${P}-hleft`);
        const right = el('div', `${P}-hside ${P}-hright`);
        left.append(menu, back);
        right.append(expand, more);
        head.append(left, title, right);

        const pop = el('div', `${P}-pop`);
        pop.hidden = true;
        const popItems = [
            ['openQuickSetDrawerBtn', '⚔️ Quick Sets'],
            ['openBattleDrawerBtn', '🧪 Potions'],
            ['gcw_toggle', '💬 Chat']
        ].filter(([id]) => document.getElementById(id));
        for (const [id, label] of popItems) {
            const b = el('button', '', label);
            b.type = 'button';
            b.dataset.proxy = id;
            pop.append(b);
        }
        if (!popItems.length) more.hidden = true;

        bar.append(slot, head, pop);
        document.body.append(bar);
        Object.assign(dk, { el: bar, slot, title, sub, back, expand, more, pop,
            chatItem: pop.querySelector('[data-proxy="gcw_toggle"]') });

        menu.addEventListener('click', toggleMenu);
        back.addEventListener('click', () => battleBackLink()?.click());
        expand.addEventListener('click', () => setDockOpen(!dk.nav?.classList.contains(`${P}-dock-open`)));
        title.addEventListener('click', () => { if (dk.nav) setDockOpen(!dk.nav.classList.contains(`${P}-dock-open`)); });
        more.addEventListener('click', () => {
            pop.hidden = !pop.hidden;
            more.setAttribute('aria-expanded', String(!pop.hidden));
        });
        pop.addEventListener('click', e => {
            const b = e.target instanceof Element ? e.target.closest('button[data-proxy]') : null;
            if (!b) return;
            pop.hidden = true;
            more.setAttribute('aria-expanded', 'false');
            proxy(b.dataset.proxy);
        });

        if (typeof ResizeObserver === 'function') {
            dk.ro = new ResizeObserver(setDockHeight);
            dk.ro.observe(bar);
        }
        setDockHeight();
        dockTick();
        dk.tick = setInterval(dockTick, 1000);

        // The Navigator also starts at document-idle: it may already be there, or arrive a moment later.
        const root = document.getElementById('vwn02-root');
        if (!BATTLE) { /* other pages: no Navigator */ }
        else if (root) adoptNavigator(root);
        else {
            dk.navWait = new MutationObserver(() => {
                const r = document.getElementById('vwn02-root');
                if (r) adoptNavigator(r);
            });
            dk.navWait.observe(document.body, { childList: true });
        }
    }

    function disableDock() {
        if (!dk.on) return;
        dk.on = false;
        dk.navWait?.disconnect();
        dk.ro?.disconnect();
        clearInterval(dk.tick);
        releaseNavigator();
        dk.el?.remove();
        document.body.classList.remove(`${P}-dk`);
        document.documentElement.style.removeProperty(`--${P}-sheet-h`);
        Object.assign(dk, {
            el: null, slot: null, title: null, sub: null, back: null, expand: null, more: null, pop: null,
            chatItem: null, navWait: null, ro: null, tick: null
        });
    }

    // Close the bar's ⋯ popover when tapping elsewhere.
    document.addEventListener('pointerdown', e => {
        if (!dk.on || !dk.pop || dk.pop.hidden) return;
        if (e.target instanceof Element && e.target.closest(`#${P}-dock .${P}-pop, #${P}-dock .${P}-head`)) return;
        dk.pop.hidden = true;
        dk.more?.setAttribute('aria-expanded', 'false');
    }, true);

    // ------------------------------------------------ chat panel (0.4.0, every page)
    // The game's chat only closes with its own button. While it is open, a dimmed layer just under it
    // catches a tap anywhere else and closes it with the game's own ✕ (like the drawers' backdrops), so that
    // tap can't also press something on the page.
    const chat = { shield: null, obs: null };

    function syncChatShield() {
        if (chat.shield) chat.shield.hidden = !$('#gcw_panel.gcw-open');
    }

    function enableChatShield() {
        const panel = $('#gcw_panel');
        if (chat.shield || !panel) return;
        chat.shield = el('div');
        chat.shield.id = `${P}-chat-shield`;
        chat.shield.hidden = true;
        chat.shield.setAttribute('aria-hidden', 'true');
        chat.shield.addEventListener('click', () => {
            const close = $('#gcw_close');
            if (close) close.click(); else proxy('gcw_toggle');
            syncChatShield();
        });
        document.body.appendChild(chat.shield);
        chat.obs = new MutationObserver(syncChatShield);
        chat.obs.observe(panel, { attributes: true, attributeFilter: ['class'] });
        syncChatShield();
    }

    function disableChatShield() {
        if (!chat.shield) return;
        chat.obs?.disconnect();
        chat.shield.remove();
        Object.assign(chat, { shield: null, obs: null });
    }

    // ------------------------------------------- side menu scroll lock (0.4.19, every page)
    // The game's ☰ menu (#sideDrawer, data-open="true" when open) has a scrolling link list (.side-nav) but nothing
    // stops a swipe from scrolling the page behind it (iOS ignores overflow:hidden on older versions and chains a
    // scroll past the list's ends into the page). While it is open: html.vmi-menu (overflow:hidden), and a touchmove
    // guard that lets a swipe through only where a box inside the menu can still scroll that way.
    // 0.4.20: open-ness is checked live (start of each touch, after each tap, data-open changes anywhere), so a menu
    // that is added later or opened some other way is still caught.
    const menu = { on: false, obs: null, y: 0, drawer: null };

    function menuDrawer() { return document.getElementById('sideDrawer') || document.querySelector('.side-drawer'); }

    function menuOpen(d) {
        if (!d) return false;
        if (d.getAttribute('data-open') === 'true' || d.classList.contains('open') || d.classList.contains('is-open')) return true;
        if (d.getAttribute('data-open') === 'false') return false;
        const cs = getComputedStyle(d);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = (d.querySelector('.side-drawer-inner') || d).getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.right > 40;   // the panel is on screen (closed = parked off the left edge)
    }

    function syncMenuLock() {
        if (!menu.on) return;
        menu.drawer = menuDrawer();
        document.documentElement.classList.toggle(`${P}-menu`, menuOpen(menu.drawer));
    }

    function menuTouchStart(e) {
        menu.y = e.touches[0]?.clientY ?? 0;
        syncMenuLock();
    }

    function menuTap() { setTimeout(syncMenuLock, 0); setTimeout(syncMenuLock, 250); }

    function menuTouchMove(e) {
        if (!document.documentElement.classList.contains(`${P}-menu`) || e.touches.length !== 1) return;
        const y = e.touches[0].clientY, dy = y - menu.y; // > 0: finger moves down, the list scrolls up
        menu.y = y;
        const drawer = menu.drawer;
        for (let n = e.target instanceof Element ? e.target : null; n && drawer?.contains(n); n = n.parentElement) {
            if (n.scrollHeight <= n.clientHeight + 1 || !/(auto|scroll)/.test(getComputedStyle(n).overflowY)) continue;
            const atTop = n.scrollTop <= 0, atEnd = n.scrollTop + n.clientHeight >= n.scrollHeight - 1;
            if ((dy > 0 && !atTop) || (dy < 0 && !atEnd) || dy === 0) return; // this box scrolls: let it
            break;
        }
        if (e.cancelable) e.preventDefault();
    }

    function enableMenuLock() {
        if (menu.on) return;
        menu.on = true;
        menu.obs = new MutationObserver(syncMenuLock);
        menu.obs.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-open'] });
        document.addEventListener('touchstart', menuTouchStart, { passive: true, capture: true });
        document.addEventListener('touchmove', menuTouchMove, { passive: false, capture: true });
        document.addEventListener('click', menuTap, true);
        syncMenuLock();
    }

    function disableMenuLock() {
        if (!menu.on) return;
        menu.obs?.disconnect();
        document.removeEventListener('touchstart', menuTouchStart, { capture: true });
        document.removeEventListener('touchmove', menuTouchMove, { capture: true });
        document.removeEventListener('click', menuTap, true);
        document.documentElement.classList.remove(`${P}-menu`);
        Object.assign(menu, { on: false, obs: null, drawer: null });
    }

    // ------------------------------------------- side menu links (0.4.29, every page)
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

    // ------------------------------------------------- top bar (every page)

    const top = { on: false, mail: null, from: null, observer: null, left: null };

    function mailCount(a) {
        const m = clean(a.textContent).match(/([\d,]+)\s*unread/i) ||
            clean(a.getAttribute('aria-label')).match(/([\d,]+)\s*unread/i);
        return m ? m[1] : '';
    }

    function syncMail() {
        if (!top.mail) return;
        const n = mailCount(top.mail);
        if (top.mail.getAttribute('data-vmi-count') !== n) top.mail.setAttribute('data-vmi-count', n);
    }

    function syncFade() {
        const l = top.left;
        if (l) l.classList.toggle(`${P}-end`, l.scrollLeft + l.clientWidth >= l.scrollWidth - 4);
    }

    // Page position marker (0.3.5): replaces the game's page scrollbar on phones (hidden in CSS).
    // Thumb only, between the top bar and the bottom of the screen (above the wave sheet if there is one).
    const sb = { el: null, raf: 0, idle: null, ro: null };

    function sbUpdate() {
        sb.raf = 0;
        const n = sb.el;
        if (!n) return;
        const doc = document.documentElement;
        const vh = window.innerHeight;
        const total = Math.max(doc.scrollHeight, document.body.scrollHeight);
        const topY = Math.max(0, ($('.game-topbar')?.getBoundingClientRect().bottom || 0)) + 4;
        const sheet = parseFloat(getComputedStyle(doc).getPropertyValue(`--${P}-sheet-h`)) || 0;
        const track = vh - topY - sheet - 6;
        const max = total - vh;
        if (max < 4 || track < 60) { n.hidden = true; return; }
        n.hidden = false;
        const h = Math.max(28, Math.round(track * vh / total));
        const y = topY + (track - h) * Math.min(1, Math.max(0, window.scrollY / max));
        n.style.height = `${h}px`;
        n.style.transform = `translateY(${Math.round(y)}px)`;
    }

    function sbSchedule() { if (!sb.raf) sb.raf = requestAnimationFrame(sbUpdate); }

    function sbScroll() {
        sbSchedule();
        if (!sb.el) return;
        sb.el.classList.add(`${P}-active`);
        clearTimeout(sb.idle);
        sb.idle = setTimeout(() => sb.el?.classList.remove(`${P}-active`), 900);
    }

    function enableScrollMarker() {
        if (sb.el) return;
        sb.el = el('div');
        sb.el.id = `${P}-scroll`;
        sb.el.setAttribute('aria-hidden', 'true');
        document.body.appendChild(sb.el);
        window.addEventListener('scroll', sbScroll, { passive: true });
        window.addEventListener('resize', sbSchedule, { passive: true });
        if (typeof ResizeObserver === 'function') {
            sb.ro = new ResizeObserver(sbSchedule);
            sb.ro.observe(document.body);
        }
        sbUpdate();
    }

    function disableScrollMarker() {
        if (!sb.el) return;
        window.removeEventListener('scroll', sbScroll);
        window.removeEventListener('resize', sbSchedule);
        sb.ro?.disconnect();
        cancelAnimationFrame(sb.raf);
        clearTimeout(sb.idle);
        sb.el.remove();
        Object.assign(sb, { el: null, raf: 0, idle: null, ro: null });
    }

    function enableTop() {
        if (top.on) return;
        const bar = $('.game-topbar');
        if (!bar) return;
        top.on = true;
        document.documentElement.classList.add(`${P}-phone`);
        enableScrollMarker();
        // Stat chips: one row you can swipe sideways (labels back on, since they no longer need to fit).
        top.left = $('.gtb-left', bar);
        if (top.left) {
            top.left.addEventListener('scroll', syncFade, { passive: true });
            syncFade();
        }
        // "N unread letters" → a small "✉ N" chip on the LV / EXP row, so it no longer floats over the page.
        const mail = $('a.gtb-mail-notice', bar);
        const right = $('.gtb-right', bar);
        if (mail && right) {
            top.mail = mail;
            top.from = { parent: mail.parentNode, next: mail.nextSibling };
            right.insertBefore(mail, right.firstChild);
            mail.classList.add(`${P}-mail`);
            syncMail();
            top.observer = new MutationObserver(syncMail);
            top.observer.observe(mail, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label'] });
        }
    }

    function disableTop() {
        if (!top.on) return;
        top.on = false;
        top.observer?.disconnect();
        if (top.mail) {
            const { parent, next } = top.from;
            if (parent?.isConnected) parent.insertBefore(top.mail, next && next.parentNode === parent ? next : null);
            top.mail.classList.remove(`${P}-mail`);
            top.mail.removeAttribute('data-vmi-count');
        }
        if (top.left) {
            top.left.removeEventListener('scroll', syncFade);
            top.left.classList.remove(`${P}-end`);
        }
        Object.assign(top, { mail: null, from: null, observer: null, left: null });
        disableScrollMarker();
        document.documentElement.classList.remove(`${P}-phone`);
    }

    // ------------------------------------- other pages: text walls and sections (0.3.4)
    // Wave and battle pages have their own layout; the guild dungeon page has its own groups (Guild
    // Dungeon Suite); chat pages are a stream of messages; map pages (#ecViewport) are left alone;
    // expedition runs (event_hunt.php, 0.4.3) have their own layout below.
    const TIDY = !WAVE && !BATTLE &&
        !/\/(active_wave|battle|guild_dungeon_location|chat|guild_chat|council_chat|event_hunt)\.php$/i.test(location.pathname);
    const SEC_KEY = `${P}-sec:${location.pathname}`;
    const TIDY_SKIP = ['.game-topbar', '#sideDrawer', '#gcw_container', '#qsDrawer', '#battleDrawer', '#qsModal',
        '#qsModalBackdrop', '#battleDrawerBackdrop', '#qsDrawerBackdrop', '.buffs-modal', '[role="dialog"]', 'dialog',
        'details', 'nav', '[id^="vmi-"]', `.${P}-more`, '#vws-settings', '#vws-loot-modal', '#waveQolPanel',
        '#vwn02-root', '#ecViewport', '[data-col-id]', '[data-ach-id]', '#armory', '.slot-box', '.quest-row', '.adv-shop-row', '.gd-card', '.recipe-grid', 'script', 'style', 'noscript', 'template', 'svg', 'select', 'textarea',
        'pre', 'table'].join(',');
    const INLINE = new Set('A ABBR B BDI BDO BR CITE CODE DATA DFN EM FONT I KBD MARK Q S SAMP SMALL SPAN STRONG SUB SUP TIME U VAR WBR'.split(' '));
    const PROSE_BLOCK = new Set(['P', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'DL', 'DT', 'DD']);
    const WALL_TAGS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE', 'UL', 'OL']);
    const SEC_TAGS = new Set(['DIV', 'SECTION', 'ARTICLE', 'ASIDE', 'MAIN']);
    const WALL_MIN = 220;            // characters
    const tidy = { on: false, walls: [], secs: [], obs: null, timer: null, t2: null };

    // One pass over the page. A "wall" is a block of plain text (text, links, bold, lists) with at least
    // WALL_MIN characters; only the outermost such block counts. Section candidates are boxes checked later.
    function tidyWalk(n, out) {
        if (n.matches(TIDY_SKIP)) return { prose: false, len: 0 };
        let prose = INLINE.has(n.tagName) || PROSE_BLOCK.has(n.tagName) || WALL_TAGS.has(n.tagName);
        let len = 0;
        for (const c of n.childNodes) {
            if (c.nodeType === 3) len += c.data.trim().length;
            else if (c.nodeType === 1) {
                const r = tidyWalk(c, out);
                len += r.len;
                if (!r.prose || !(INLINE.has(c.tagName) || PROSE_BLOCK.has(c.tagName))) prose = false;
            }
        }
        if (prose && WALL_TAGS.has(n.tagName) && len >= WALL_MIN) out.walls.push(n);
        if (SEC_TAGS.has(n.tagName) && n.children.length > 1) out.secs.push(n);
        return { prose, len };
    }

    // Boxes that float over the page (popups, drawers, sticky bars) are never clamped or folded.
    function floating(n) {
        for (let p = n; p && p !== document.body; p = p.parentElement) {
            const pos = getComputedStyle(p).position;
            if (pos === 'fixed' || pos === 'sticky') return true;
        }
        return false;
    }

    function headText(h) {
        let t = clean(h.textContent);
        for (const x of $$('a, button, input, select, [role="button"]', h)) t = t.replace(clean(x.textContent), '');
        return clean(t);
    }

    function headish(e) {
        const tag = e.tagName;
        if (tag === 'A' || tag === 'BUTTON') return false;
        const cls = e.getAttribute('class') || '';
        if (!(/^H[1-6]$/.test(tag) || tag === 'HEADER' || tag === 'STRONG' || tag === 'B' ||
            /(^|[-_\s])(title|head|header|heading|headline|eyebrow|kicker|caption)/i.test(cls))) return false;
        if (e.querySelector('img, canvas, video, iframe, table, ul, ol, p')) return false;
        const len = headText(e).length;
        return len >= 2 && len <= 60;
    }

    // Heading of a section candidate: its first child, or the title after a short "eyebrow" line.
    // Cheap tests first (tag, class, text): this runs on most boxes of the page.
    function sectionHead(sec) {
        const kids = [...sec.children].filter(k => !k.matches('script, style, template, br, input[type="hidden"]'));
        if (kids.length < 2 || !headish(kids[0])) return null;
        let head = kids[0];
        if (kids.length > 2 && headText(kids[0]).length <= 30 && headish(kids[1])) head = kids[1];
        const cs = getComputedStyle(kids[0]);
        if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return null;
        if (!head.getBoundingClientRect().height) return null;
        return head;
    }

    function wallOk(w) {
        if (w.closest(`.${P}-wall, .${P}-sec-head`) || !w.isConnected) return false;
        const cs = getComputedStyle(w);
        if (cs.display === 'none' || cs.display.startsWith('inline') || cs.maxHeight !== 'none' ||
            cs.overflowY !== 'visible' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) return null;
        const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.35;
        const pad = cs.boxSizing === 'border-box' ? (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.borderTopWidth) || 0) : 0;
        const h = w.getBoundingClientRect().height;
        if (h < lh * 5 + pad) return null;
        if (floating(w)) return null;
        return Math.ceil(lh * 3 + pad);
    }

    function addWall(w, px) {
        w.classList.add(`${P}-wall`);
        w.style.setProperty(`--${P}-wall-h`, `${px}px`);
        const btn = el('button', `${P}-more`, 'More ▾');
        btn.type = 'button';
        w.after(btn);
        tidy.walls.push({ w, btn });
    }

    function setWall(rec, open) {
        rec.w.classList.toggle(`${P}-wall-open`, open);
        rec.btn.textContent = open ? 'Less ▴' : 'More ▾';
        if (!open) {
            const wTop = rec.w.getBoundingClientRect().top;
            const bar = $('.game-topbar')?.getBoundingClientRect().bottom || 0;
            if (wTop < bar + 8) window.scrollBy(0, wTop - bar - 8);
        }
    }

    function secKey(head) { return headText(head).slice(0, 48); }

    function busySection(sec, head) {
        const controls = $$('button, input:not([type="hidden"]), select, textarea', sec)
            .filter(c => !head.contains(c) && !c.closest(`.${P}-more`)).length;
        const links = $$('a[href]', sec).filter(a => !head.contains(a)).length;
        return controls >= 2 || links >= 4;
    }

    function secOk(sec) {
        if (sec.classList.contains(`${P}-sec`) || sec.closest(`.${P}-wall`) || !sec.isConnected) return null;
        const head = sectionHead(sec);
        // A page title (H1) heads the whole page, not a section.
        if (!head || head.tagName === 'H1') return null;
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const r = sec.getBoundingClientRect();
        if (r.width < vw * 0.8 || r.height < 200) return null;
        // A box holding most of a long page is a page wrapper: folding it would hide the page.
        const page = document.body.scrollHeight;
        if (page > window.innerHeight * 2 && r.height > page * 0.6) return null;
        if (r.height - (head.getBoundingClientRect().bottom - r.top) < 120) return null;
        if (sec.querySelector('canvas, iframe, video, #ecViewport')) return null;
        const pos = getComputedStyle(sec).position;
        if (pos === 'absolute' || floating(sec)) return null;
        return head;
    }

    function measureSec(rec) {
        const cs = getComputedStyle(rec.sec);
        const top = rec.sec.getBoundingClientRect().top;
        const f = k => parseFloat(cs[k]) || 0;
        // Visible height when folded: down to the heading, plus a little of the box's bottom padding.
        let px = rec.head.getBoundingClientRect().bottom - top + Math.min(12, f('paddingBottom')) + 2;
        // max-height excludes padding and border on content-box boxes.
        if (cs.boxSizing !== 'border-box') {
            px = Math.max(0, px - f('paddingTop') - f('paddingBottom') - f('borderTopWidth') - f('borderBottomWidth'));
        }
        // What starts under the heading would peek out of the box's bottom padding (0.4.38).
        const under = rec.head.getBoundingClientRect().bottom - 1;
        for (const n of rec.sec.children) if (n !== rec.head && !n.contains(rec.head)) {
            const r = n.getBoundingClientRect();
            n.classList.toggle(`${P}-sec-below`, r.height > 0 && r.top >= under);
        }
        rec.sec.style.setProperty(`--${P}-sec-h`, `${Math.ceil(px)}px`);
    }

    function setSec(rec, fold, save) {
        rec.sec.classList.toggle(`${P}-sec-fold`, fold);
        if (!save) return;
        rec.auto = false;
        const saved = store.get('localStorage', SEC_KEY, {});
        saved[rec.key] = !fold;
        store.set('localStorage', SEC_KEY, saved);
    }

    function tidyScan() {
        tidy.timer = null;
        if (!tidy.on || !document.body || $('#ecViewport')) return;
        tidy.walls = tidy.walls.filter(r => r.w.isConnected || (r.btn.remove(), false));
        tidy.secs = tidy.secs.filter(r => r.sec.isConnected && r.head.isConnected);
        const out = { walls: [], secs: [] };
        tidyWalk(document.body, out);

        // Walls: outermost only, measured while every section is still open.
        const wallSet = new Set(out.walls);
        for (const w of out.walls) {
            let inner = false;
            for (let p = w.parentElement; p; p = p.parentElement) if (wallSet.has(p)) { inner = true; break; }
            if (inner || w.classList.contains(`${P}-wall`)) continue;
            const px = wallOk(w);
            if (px) addWall(w, px);
        }

        // Sections: innermost boxes with a heading, about screen-wide and tall enough to be worth folding.
        const cands = [];
        for (const sec of out.secs) {
            const head = secOk(sec);
            if (head) cands.push({ sec, head });
        }
        const keep = cands.filter(c => !cands.some(o => o !== c && c.sec.contains(o.sec)) &&
            !tidy.secs.some(r => c.sec.contains(r.sec) || r.sec.contains(c.sec)));
        const saved = store.get('localStorage', SEC_KEY, {});
        for (const { sec, head } of keep) {
            const key = secKey(head);
            const ind = el('span', `${P}-sec-ind`);
            ind.setAttribute('aria-hidden', 'true');
            head.appendChild(ind);
            head.classList.add(`${P}-sec-head`);
            sec.classList.add(`${P}-sec`);
            // 0.4.2: sections you act in (2+ buttons or fields, e.g. Stats "Available points") or menus
            // (4+ links, e.g. the home page's Game Menu) never start folded; you can still fold them yourself.
            const rec = { sec, head, ind, key, auto: !(key in saved) && !busySection(sec, head) };
            tidy.secs.push(rec);
            if (!rec.auto) setSec(rec, saved[key] === false, false);
        }
        // Tall sections start folded (until the player opens or folds one; that choice is remembered).
        // Re-checked on each pass, since pictures that load late make sections taller.
        for (const rec of tidy.secs) {
            measureSec(rec);
            if (rec.auto) setSec(rec, rec.sec.scrollHeight > window.innerHeight * 0.5, false);
        }
        tidy.obs?.takeRecords();
    }

    function tidySchedule(records) {
        if (tidy.timer !== null) return;
        // Only new elements matter (the clocks and counters on every page only change text).
        const relevant = records.some(r => !r.target.closest?.(TIDY_SKIP) &&
            [...r.addedNodes].some(n => n.nodeType === 1 && !n.matches(`.${P}-more, .${P}-sec-ind`)));
        if (relevant) tidy.timer = setTimeout(tidyScan, 600);
    }

    function enableTidy() {
        if (tidy.on || !TIDY) return;
        tidy.on = true;
        tidyScan();
        tidy.t2 = setTimeout(tidyScan, 1200);
        tidy.obs = new MutationObserver(tidySchedule);
        tidy.obs.observe(document.body, { childList: true, subtree: true });
    }

    function disableTidy() {
        if (!tidy.on) return;
        tidy.on = false;
        tidy.obs?.disconnect();
        clearTimeout(tidy.timer);
        clearTimeout(tidy.t2);
        for (const { w, btn } of tidy.walls) {
            btn.remove();
            w.classList.remove(`${P}-wall`, `${P}-wall-open`);
            w.style.removeProperty(`--${P}-wall-h`);
        }
        for (const { sec, head, ind } of tidy.secs) {
            ind.remove();
            head.classList.remove(`${P}-sec-head`);
            sec.classList.remove(`${P}-sec`, `${P}-sec-fold`);
            sec.style.removeProperty(`--${P}-sec-h`);
            for (const n of sec.children) n.classList.remove(`${P}-sec-below`);
        }
        Object.assign(tidy, { walls: [], secs: [], obs: null, timer: null, t2: null });
    }

    document.addEventListener('click', e => {
        if (!tidy.on || !(e.target instanceof Element)) return;
        const t = e.target;
        const more = t.closest(`button.${P}-more`);
        if (more) {
            const rec = tidy.walls.find(r => r.btn === more);
            if (rec) setWall(rec, !rec.w.classList.contains(`${P}-wall-open`));
            return;
        }
        if (t.closest('a, button, input, select, textarea, label, summary, [onclick], [role="button"]')) return;
        const wall = t.closest(`.${P}-wall:not(.${P}-wall-open)`);
        if (wall) {
            const rec = tidy.walls.find(r => r.w === wall);
            if (rec) { setWall(rec, true); return; }
        }
        const sec = t.closest(`.${P}-sec`);
        const rec = sec && tidy.secs.find(r => r.sec === sec);
        if (!rec) return;
        const folded = sec.classList.contains(`${P}-sec-fold`);
        if (!folded) {
            const h = rec.head.getBoundingClientRect();
            if (e.clientY < h.top - 6 || e.clientY > h.bottom + 6) return;
        }
        setSec(rec, !folded, true);
    });

    // ------------------------------------------------- home page, game_dash.php (0.4.2)
    // Layout only (CSS under body.vmi-dash): gem shop tiers as one line each, Core Activities as rows, Game Menu
    // as a grid of small icons. A tap on a tier line opens it to show the game's own bonus lines and buttons;
    // taps on those buttons and links are left to the game.
    const DASH = /\/game_dash\.php$/i.test(location.pathname);
    // 0.4.6: All Gates (gates.php), CSS only under body.vmi-gates.
    const GATES = /\/gates\.php$/i.test(location.pathname);
    const dash = { on: false };

    function enableDash() {
        if (dash.on || !(DASH || GATES) || !document.body) return;
        dash.on = true;
        document.body.classList.add(`${P}-${DASH ? 'dash' : 'gates'}`);
    }

    function disableDash() {
        if (!dash.on) return;
        dash.on = false;
        document.body.classList.remove(`${P}-dash`, `${P}-gates`);
        $$(`.ny-pack-card.${P}-open`).forEach(c => c.classList.remove(`${P}-open`));
    }

    document.addEventListener('click', e => {
        if (!dash.on || !(e.target instanceof Element)) return;
        const card = e.target.closest('.ny-gems-shop .ny-pack-card');
        if (!card || e.target.closest('a, button, input, select, textarea, label')) return;
        card.classList.toggle(`${P}-open`);
    });

    // ------------------------------------------------- every other page (0.4.21)
    // Layout only. body.vmi-pg on each page without a layout of its own gives it the same compact scale as the pages
    // above; Collections, Achievements, Stats, the creative contest and the Olympus map have their own CSS on top.
    // Collections / Achievements cards are only marked (never moved or reordered); a tap opens one.
    const PAGE = (location.pathname.match(/\/(\w+)\.php$/i) || [])[1]?.toLowerCase() || '';
    const PAGE_CLS = new Map(Object.entries({ collections: 'cards', achievements: 'cards', stats: 'stats', creative_contest: 'contest', olympus: 'oly',
        // 0.4.22, from the owner's page captures
        inventory: 'inv', pets: 'items petp', blacksmith: 'smith', merchant: 'shop', power_crystals: 'crys', pvp: 'hub pvp', pvp_battle: 'pvpb', pvp_party: 'pty', pvp_party_invitations: 'pty',
        adventurers_guild: 'hub adv', battle_pass: 'bp', weekly: 'week', player: 'prof', guild_join_create: 'gdir', patches: 'patch', guide: 'guide',
        // 0.4.23
        black_merchant: 'bmer', legendary_forge: 'forge', legendary_decraft: 'decr', relics: 'relic', weekly_deals: 'deal', guild_members: 'gmem',
        guild_treasury: 'gtre', guild_treasury_log: 'gled', world_map: 'map', event_page: 'evt' })).get(PAGE) || '';
    const pageClasses = () => PAGE_CLS.split(' ').map(c => `${P}-${c}`);
    const pg = { on: false };

    function markCards() {
        for (const card of $$('.card[data-col-id], .card[data-ach-id]')) {
            card.classList.add(`${P}-card`);
            card.classList.toggle(`${P}-done`, /^claimed$/i.test(clean($('.btn', card)?.textContent)));
            // "Min Damage: 50k" / "Min Dmg : 3M" from the description, shown beside the count.
            const min = clean($(':scope > .desc', card)?.textContent).match(/\bmin\.?\s*(?:damage|dmg)\s*:\s*(\d[\d.,]*\s*[kmbt]?)\b/i);
            const count = $(':scope > .row', card);
            if (min && count) count.dataset.vmiMin = min[1].replace(/\s+/g, '').toUpperCase();
        }
    }

    // Pets & Eggs: the name (from the item's own info button) and type / rarity become attributes the CSS shows;
    // pet cards also get their button row and "Copies" line marked, because those have no class of their own.
    function markItems() {
        for (const box of $$('.container .slot-box')) {
            const name = clean($('.info-btn[data-name]', box)?.dataset.name);
            if (name && !$(`:scope > .${P}-iname`, box)) box.appendChild(el('div', `${P}-iname`, name));
            const label = $(':scope > .label', box);
            const pet = $(':scope > .pet-img-wrap', box);
            const type = pet ? clean($('.pet-rarity-flare', pet)?.textContent) : '';
            if (label && type) label.dataset.vmiType = type;
            if (!pet) continue;
            box.classList.add(`${P}-card`, `${P}-pet`);
            for (const d of $$('div', box)) {
                if ($(':scope > .btn', d) && !d.matches('.levelup-row')) d.classList.add(`${P}-pet-acts`);
                else if (!d.children[1] && /^copies\s*:/i.test(clean(d.textContent))) d.classList.add(`${P}-pet-copies`);
            }
        }
    }

    // Power Crystals (owner, 12/31): a linked crystal and its card under Activated Crystals light up together, so you see which
    // is which. Matched by the crystal number in the game's own buttons; a crystal that isn't linked in this set lights nothing.
    const crystalOf = n => n.getAttribute('onclick')?.match(/\b(?:openConfirmUnequip\(|openUpgradeModal\([^,]+,)\s*(\d+)/)?.[1];
    const spotCrystal = n => [n, ...$$('[onclick]', n)].map(crystalOf).find(Boolean);
    function lightCrystal(target) {
        const spot = target?.closest('.slot-btn, .crystal-card');
        const id = spot && spotCrystal(spot);
        const pair = id ? $$('.slot-btn, .crystal-card').filter(n => spotCrystal(n) === id) : [];
        const lit = new Set(pair.length > 1 ? pair : []);
        $$(`.${P}-lit`).forEach(n => { if (!lit.has(n)) n.classList.remove(`${P}-lit`); });
        lit.forEach(n => n.classList.add(`${P}-lit`));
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
            box.dataset.vmiEgg = rarity;
            const count = $(':scope > .qty-badge', box);
            if (count) count.dataset.vmiRarity = EGG_LOOK[rarity];
        }
    }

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
            line.dataset.vmiLine = line.textContent;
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
        const note = $('.banner-badge');
        if (note && $('.banner-badge-note', note)) {                     // the season's rules: one line, a tap opens them
            const b = el('button', `${P}-note-btn ${P}-pvp-new`, clean($('.banner-badge-title', note)?.textContent) || 'Season notice');
            b.type = 'button'; b.setAttribute('aria-expanded', 'false');
            b.addEventListener('click', () => b.setAttribute('aria-expanded', String(note.classList.toggle(`${P}-note-open`))));
            note.prepend(b);
        }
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
        $$(`[data-${P}-line]`).forEach(n => { n.textContent = n.dataset.vmiLine; n.removeAttribute(`data-${P}-line`); });
        for (const c of ['won', 'lost', 'live', 'tucked', 'lay', 'shop', 'ach-sec', 'note-open']) $$(`.${P}-${c}`).forEach(n => n.classList.remove(`${P}-${c}`));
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
            if (names.length && !line.dataset.vmiLog) {
                line.dataset.vmiLog = '1';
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

    function enablePage() {
        if (pg.on || !document.body || !(BAR() || PAGE_CLS) || DASH || GATES || GD) return;
        pg.on = true;
        if (BAR()) {
            document.body.classList.add(`${P}-pg`);
            const back = battleBackLink();
            if (back && (back.closest('#armory') || /^[^\p{L}]*back\b/iu.test(back.textContent))) {
                const box = back.parentElement;
                const alone = box !== document.body && box.children.length === 1 && clean(box.textContent) === clean(back.textContent);
                (alone ? box : back).classList.add(`${P}-pg-back`);
            }
        }
        if (PAGE_CLS) document.body.classList.add(...pageClasses());
        if (PAGE_CLS === 'cards') markCards();
        if (/^items/.test(PAGE_CLS)) markItems();
        if (PAGE === 'pets') markEggs();
        if (PAGE === 'player') learnEggs();
        if (PAGE === 'merchant') addMaxButtons();
        if (PAGE === 'olympus') enableDamonMax();
        if (PAGE === 'pvp') addPvp();
        if (PAGE === 'pvp' || PAGE === 'pvp_party') watchPic();
        if (PAGE === 'pvp_battle') enableLog();
        if (PAGE === 'guild_members') $$('.wrap table tbody > tr').forEach(n => n.classList.add(`${P}-card`));
        if (PAGE === 'adventurers_guild') $$('.quest-row, .adv-shop-row').forEach(n => n.classList.add(`${P}-card`));
    }

    function disablePage() {
        if (!pg.on) return;
        pg.on = false;
        disableDamonMax();
        removePvp();
        disableLog();
        document.body.classList.remove(`${P}-pg`);
        if (PAGE_CLS) document.body.classList.remove(...pageClasses());
        $$(`.${P}-pg-back`).forEach(n => n.classList.remove(`${P}-pg-back`));
        $$(`.${P}-card`).forEach(n => n.classList.remove(`${P}-card`, `${P}-done`, `${P}-open`));
        $$(`.${P}-iname, .${P}-max`).forEach(n => n.remove());
        for (const a of ['min', 'type', 'egg', 'rarity']) $$(`[data-vmi-${a}]`).forEach(n => n.removeAttribute(`data-vmi-${a}`));
        for (const c of ['pet', 'pet-acts', 'pet-copies', 'lit']) $$(`.${P}-${c}`).forEach(n => n.classList.remove(`${P}-${c}`));
    }

    document.addEventListener('click', e => {
        if (!pg.on || !(e.target instanceof Element)) return;
        const card = e.target.closest(`.${P}-card`);
        if (!card || e.target.closest('a, button, input, select, textarea, label')) return;
        card.classList.toggle(`${P}-open`);
    });
    // The last tapped crystal stays lit, also behind the game's own dialogs and after they close.
    if (PAGE === 'power_crystals') document.addEventListener('click', e => {
        if (pg.on && e.target instanceof Element && !e.target.closest('.modal')) lightCrystal(e.target);
    });

    // ------------------------------------------------- expeditions (0.4.3)
    // Every expedition screen (Dragon Realm Hunters' Lodge and the runs it starts), phones only.
    //  - Lodge: an iframe (iframe.hunt-frame in dialog#destination) on the event map page. Stay does not run
    //    userscripts inside iframes, and this script has @noframes, so the map page (host) reaches into the
    //    frame's document (same origin) and adds a style sheet and a class there. The popup itself is made
    //    full screen so the frame gets the whole phone.
    //  - Runs (event_hunt.php?party=…&view=map|battle) are top-level pages: same sheet, applied directly.
    // CSS only, plus display marks the CSS reads (open places count; since 0.4.4
    // the crafting marks: open / ready / done-upgrade cards, "have/need" on ingredients; since 0.4.5 .vmi-xp-item on
    // Loot & donations rows; since 0.4.11 on Guild Inventory donation rows, with data-vmi-own = the count you own; since 0.4.12 open state on
    // loot award cards; the 0.4.17 battle-board marks moved to the Expedition Suite in 0.4.18) and
    // tap-to-open on clamped notes, recipe cards and item rows. The game re-renders the Lodge and its dialog constantly
    // (replaceChildren), so nothing is moved or created inside it; the marks are re-applied after each render.
    // Nothing is clicked, sent or stored.
    const XP_HOST = /\/event_page\.php$/i.test(location.pathname);
    const XP_RUN = /\/event_hunt\.php$/i.test(location.pathname);
    const xp = { on: false, docs: new Map(), hostObs: null, hostStyle: null, poll: null,
        openRecipes: new Set(), openItems: new Set(), openDonations: new Set(), openAwards: new Set(), showAll: false };      // crafting: cards you opened, "show hidden upgrades"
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
${X} .lodge-back{align-self:flex-start;min-height:32px!important;padding:4px 12px!important;margin:6px 0 2px!important;font-size:12px!important;}
${X} .eyebrow{font-size:9px!important;letter-spacing:.08em!important;}
${X} .section-heading{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 8px!important;
  margin:6px 0 8px!important;padding:0!important;}
${X} .section-heading > div:first-child{flex:1 1 auto;min-width:0;}
${X} .section-heading h2{font-size:19px!important;line-height:1.2!important;margin:0!important;}
${X} .section-heading p{font-size:12px!important;line-height:1.35!important;margin:2px 0 0!important;}
${X} .section-heading .actions:empty{display:none!important;}
${X} .section-heading .actions button{min-height:32px!important;padding:4px 10px!important;font-size:12px!important;}
${X} .lodge-content > .dialog-copy,${X} .lodge-content > p{font-size:12px!important;line-height:1.35!important;margin:4px 0 6px!important;}
${X} .notice{font-size:12px!important;padding:6px 8px!important;margin:6px 0!important;}
${X} .empty-state{padding:10px!important;}
${X} .empty-state h3{font-size:15px!important;margin:0 0 4px!important;}

/* Class and entries: one short row. */
${X} .lodge-summary{gap:8px!important;padding:8px 0 6px!important;}
${X} .lodge-role{gap:8px!important;min-width:0;}
${X} .lodge-role img{width:30px!important;height:34px!important;}
${X} .lodge-role strong{font-size:16px!important;line-height:1.2!important;}
${X} .lodge-role .eyebrow{font-size:8px!important;}
${X} .lodge-entries{text-align:right;}
${X} .lodge-entries strong{font-size:17px!important;line-height:1.1!important;}
${X} .lodge-entries small{font-size:10px!important;}
${X} .lodge-personal{gap:4px 14px!important;padding:2px 0 6px!important;}
${X} .lodge-personal .text-action{font-size:12px!important;min-height:30px;padding:0!important;}

/* The three Prepare tiles (equipment, forge, techniques): one row of small icon buttons. */
${X} .expedition-preparation{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:6px 0 10px!important;}
${X} .expedition-prep-tile{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;
  min-height:0!important;height:auto!important;padding:6px 4px 8px!important;text-align:center!important;transform:none!important;}
${X} .expedition-prep-tile > img{width:44px!important;height:44px!important;padding:0!important;margin:0 0 4px!important;grid-row:auto!important;}
${X} .expedition-prep-tile > span{padding:0!important;background:none!important;}
${X} .expedition-prep-tile small,${X} .expedition-prep-tile em,${X} .expedition-prep-tile > b{display:none!important;}
${X} .expedition-prep-tile strong{font-size:12px!important;line-height:1.25!important;margin:0!important;}

/* Start, invitation, party boxes. */
${X} .lodge-start,${X} .lodge-party,${X} .lodge-invitation{padding:10px!important;border-radius:10px!important;margin:0 0 10px!important;}
${X} .lodge-start h2,${X} .lodge-party h2,${X} .lodge-invitation h2{font-size:18px!important;line-height:1.2!important;margin:2px 0 6px!important;}
${X} .lodge-start .dialog-copy,${X} .lodge-party .dialog-copy,${X} .lodge-invitation .dialog-copy{font-size:12px!important;line-height:1.4!important;margin:0 0 8px!important;}
${X} .lodge-party-heading{display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:8px!important;}
${X} .lodge-party-heading > div{min-width:0;}
${X} .party-count{display:inline-block!important;flex:none;margin:0 0 6px!important;padding:3px 8px!important;font-size:11px!important;white-space:nowrap;}
${X} .lodge-departure{gap:8px!important;padding:6px 8px!important;margin:0 0 8px!important;font-size:12px!important;}
${X} .lodge-departure strong{font-size:18px!important;}
${X} .lodge-subtitle{font-size:14px!important;margin:6px 0!important;}
${X} .lodge-empty{font-size:12px!important;margin:4px 0!important;}
${X} .lodge-group-list{gap:4px!important;}
${X} .lodge-group{padding:6px 8px!important;gap:8px!important;}
${X} .lodge-group button{min-height:32px!important;padding:4px 10px!important;font-size:12px!important;}
${X} .lodge-history{margin:4px 0!important;}
${X} .lodge-history summary{min-height:32px;display:flex;align-items:center;font-size:13px!important;}
${X} .lodge-history-row{padding:6px 8px!important;}

/* Party members: one compact row each (picture, name, class, state, Remove). */
${X} .lodge-roster,${X} .lodge-roster.party-portraits{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:3px!important;margin:6px 0 8px!important;}
${X} .lodge-roster .lodge-member,${X} .lodge-roster .party-portrait:not(.empty-slot){display:grid!important;
  grid-template-columns:28px minmax(0,1fr) auto auto;align-items:center!important;column-gap:8px!important;
  min-height:0!important;height:auto!important;padding:3px 8px!important;text-align:left!important;aspect-ratio:auto!important;}
${X} .lodge-roster .party-portrait > img{width:28px!important;height:28px!important;max-width:none!important;margin:0!important;
  border-radius:5px!important;object-fit:cover!important;object-position:top!important;}
${X} .lodge-roster .party-portrait > div{display:flex!important;align-items:baseline;gap:6px;min-width:0;margin:0!important;}
${X} .lodge-roster .party-portrait > div strong{font-size:13px!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
${X} .lodge-roster .party-portrait > div small{font-size:11px!important;margin:0!important;white-space:nowrap;flex:none;}
${X} .lodge-roster .member-state{font-size:11px!important;white-space:nowrap;margin:0!important;padding:0!important;}
${X} .lodge-roster .party-portrait > .text-action{min-height:28px!important;padding:2px 6px!important;margin:0!important;font-size:11px!important;}
/* Empty places: one line ("＋ 7 open places") instead of one big card each. */
${X} .lodge-roster .empty-slot{display:none!important;}
${X} .lodge-roster[data-vmi-open]:not([data-vmi-open=""])::after{content:attr(data-vmi-open);display:block;padding:4px 8px;
  font-size:12px;opacity:.75;border:1px dashed rgba(255,255,255,.18);border-radius:6px;}
/* Party buttons: small, one swipeable row. */
${X} .lodge-party .actions,${X} .lodge-start .actions,${X} .lodge-invitation .actions{display:flex!important;flex-wrap:nowrap!important;
  overflow-x:auto!important;gap:6px!important;margin:0 0 6px!important;padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}
${X} .lodge-party .actions::-webkit-scrollbar,${X} .lodge-start .actions::-webkit-scrollbar{display:none;}
${X} .lodge-party .actions button,${X} .lodge-start .actions button,${X} .lodge-invitation .actions button,
${X} .lodge-party > button.primary{flex:none!important;width:auto!important;min-height:34px!important;padding:4px 12px!important;
  font-size:12px!important;white-space:nowrap!important;margin:0!important;}
${X} .lodge-party > button.primary{margin:0 0 8px!important;}
${X} .party-recent-invites{margin:4px 0 6px!important;}
${X} .party-invite-shortcuts{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;scrollbar-width:none;}
${X} .party-invite-shortcut{flex:none!important;padding:4px 8px!important;gap:6px!important;min-height:0!important;}
${X} .party-invite-shortcut img{width:24px!important;height:24px!important;}
${X} .party-invite-shortcut strong{font-size:12px!important;}
${X} .party-invite-shortcut small{font-size:10px!important;}
/* Notes: two lines, tap to read the rest. */
${X} .lodge-footnote,${X} .party-resolve,${X} .party-dragon-support > .dialog-copy,${X} .lodge-start > .lodge-footnote{
  font-size:11px!important;line-height:1.35!important;margin:4px 0!important;padding:0!important;}
${X} .${P}-clamp:not(.${P}-xp-open){display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;
  overflow:hidden!important;cursor:pointer;}
/* Guild Dragon support: one line per guild. */
${X} .party-dragon-support,${X} .lodge-party .guild-service-card{padding:8px!important;margin:6px 0!important;}
${X} .party-dragon-support h3,${X} .lodge-party .guild-service-card h3{font-size:14px!important;margin:0 0 4px!important;}
${X} .party-dragon-guild{display:grid!important;grid-template-columns:32px minmax(0,1fr);align-items:center;column-gap:8px;
  padding:4px 0!important;margin:0!important;}
${X} .party-dragon-guild img{width:32px!important;height:32px!important;margin:0!important;}
${X} .party-dragon-guild > div{display:flex!important;flex-wrap:wrap!important;align-items:baseline;gap:0 6px;min-width:0;}
${X} .party-dragon-guild strong{font-size:13px!important;}
${X} .party-dragon-guild small{font-size:11px!important;}
${X} .party-dragon-guild span{flex:1 1 100%;font-size:11px!important;line-height:1.35!important;opacity:.85;}

/* ---------- Cards (kit, recipes, loot & donations, skills, store): picture left, name right ---------- */
${X} .cards,${X} .kit-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${X} .hunt-card{display:grid!important;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:10px;row-gap:0;
  padding:8px 10px!important;margin:0!important;min-height:0!important;}
${X} .hunt-card > *{grid-column:1/-1;min-width:0;}
${X} .hunt-card > .hunt-item-image{grid-column:1;grid-row:1/span 2;width:44px!important;height:44px!important;margin:0!important;align-self:center;}
${X} .hunt-card > .eyebrow{grid-column:2;grid-row:1;margin:0!important;}
${X} .hunt-card > h3{grid-column:2;grid-row:2;font-size:15px!important;line-height:1.25!important;margin:0!important;}
${X} .hunt-card:not(:has(> .hunt-item-image)) > .eyebrow,${X} .hunt-card:not(:has(> .hunt-item-image)) > h3{grid-column:1/3;}
${X} .hunt-card > .eyebrow:empty{display:none!important;}
${X} .hunt-card > .hunt-equipped-badge{grid-column:3;grid-row:1;position:static!important;justify-self:end;margin:0!important;
  padding:2px 6px!important;font-size:10px!important;transform:none!important;}
${X} .hunt-card > .quantity{grid-column:3;grid-row:1/span 2;margin:0!important;font-size:20px!important;line-height:1!important;justify-self:end;}
${X} .hunt-card > p,${X} .hunt-card > .dialog-copy,${X} .hunt-card > .cost-list{font-size:12px!important;line-height:1.35!important;margin:4px 0 0!important;}
${X} .hunt-card > .hunt-kit-note{font-size:11px!important;margin:4px 0 0!important;}
${X} .hunt-card > h4{font-size:11px!important;margin:6px 0 2px!important;letter-spacing:.04em;}
${X} .hunt-card > .actions{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;margin:6px 0 0!important;}
${X} .hunt-card > .actions button{min-height:34px!important;padding:4px 12px!important;font-size:13px!important;margin:0!important;}
${X} .hunt-card > .actions input[type=number]{width:72px!important;min-height:34px!important;font-size:15px!important;margin:0!important;box-sizing:border-box;}
/* HP / ATK / Magic / DEF: one line instead of a 2×2 block. */
${X} .hunt-stat-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;margin:6px 0 0!important;}
${X} .hunt-stat-grid > div{padding:3px 5px!important;min-width:0;display:flex!important;flex-direction:column!important;gap:0!important;}
${X} .hunt-stat-grid small{font-size:9px!important;line-height:1.2!important;margin:0!important;}
${X} .hunt-stat-grid strong{font-size:13px!important;line-height:1.2!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
/* Recipe components: tight rows. */
${X} .recipe-components{gap:2px!important;margin:0!important;}
${X} .recipe-component{min-height:0!important;padding:2px 6px!important;gap:6px!important;font-size:12px!important;}
${X} .recipe-component .hunt-item-image{width:22px!important;height:22px!important;}
${X} label.hunt-recipe-source{display:flex!important;flex-direction:column;gap:2px;font-size:11px!important;margin:6px 0 0!important;}
${X} label.hunt-recipe-source select{min-height:34px!important;font-size:13px!important;}
${X} .filter-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 10px!important;margin:4px 0 8px!important;}
${X} .filter-row select{min-height:34px!important;font-size:13px!important;}
/* Crafting (0.4.4): every recipe starts as a short card: picture, rarity, name, and one small chip per ingredient
   (its icon and "have/need"; the game's ready / missing look stays on the chip). Tap the card for the full recipe:
   stats, ingredient names, the piece to consume and the Craft button. "✓ Ready" when the game's Craft button is on. */
${X} .hunt-card.hunt-recipe{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
${X} .hunt-card.hunt-recipe::after{content:"\\25B8\\FE0E";grid-column:3;grid-row:1/span 2;align-self:center;justify-self:end;
  font-size:13px;opacity:.6;white-space:nowrap;}
${X} .hunt-card.hunt-recipe.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .hunt-card.hunt-recipe.${P}-xp-ready:not(.${P}-xp-open)::after{content:"\\2713  Ready \\25B8\\FE0E";font-size:12px;font-weight:700;opacity:1;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) > :not(.hunt-item-image):not(.eyebrow):not(h3):not(.recipe-components){display:none!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) > .recipe-components{display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:6px 0 0!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component{display:inline-flex!important;align-items:center!important;gap:3px!important;
  min-height:0!important;padding:2px 6px 2px 2px!important;margin:0!important;border-radius:5px!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component .hunt-item-image{width:24px!important;height:24px!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component > span[data-vmi-qty]{font-size:0!important;}
${X} .hunt-card.hunt-recipe:not(.${P}-xp-open) .recipe-component > span[data-vmi-qty]::after{content:attr(data-vmi-qty);font-size:12px;
  font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums;}
/* Upgrades you've moved past (their input piece was used up crafting the next tier) are hidden; the note next to
   the rarity filter counts them and a tap on it shows them again. The empty "Equipment to consume" box is hidden. */
${X} .hunt-card.hunt-recipe.${P}-xp-past{display:none!important;}
${X}.${P}-xp-showall .hunt-card.hunt-recipe.${P}-xp-past{display:grid!important;opacity:.6;}
${X} label.hunt-recipe-source.${P}-xp-nosrc{display:none!important;}
${X} .filter-row[data-vmi-hidden]:not([data-vmi-hidden=""])::after{content:attr(data-vmi-hidden);font-size:12px;opacity:.8;
  cursor:pointer;text-decoration:underline;text-underline-offset:2px;}
/* Loot & donations (0.4.5): one short row per item: picture, name, count. Tap for rarity, contribution points and the
   donate box and button (tap again to close). Marked .vmi-xp-item: a hunt card with a count (.quantity) that isn't a recipe. */
${X} .hunt-card.${P}-xp-item{grid-template-columns:36px minmax(0,1fr) auto 14px;padding:6px 10px!important;cursor:pointer;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;}
${X} .hunt-card.${P}-xp-item > .hunt-item-image{width:36px!important;height:36px!important;}
${X} .hunt-card.${P}-xp-item > h3{font-size:14px!important;}
${X} .hunt-card.${P}-xp-item:not(.${P}-xp-open) > h3{grid-row:1/span 2!important;align-self:center;}
${X} .hunt-card.${P}-xp-item > .quantity{font-size:17px!important;font-variant-numeric:tabular-nums;}
${X} .hunt-card.${P}-xp-item::after{content:"\\25B8\\FE0E";grid-column:4;grid-row:1/span 2;align-self:center;justify-self:end;font-size:12px;opacity:.55;}
${X} .hunt-card.${P}-xp-item.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .hunt-card.${P}-xp-item:not(.${P}-xp-open) > :not(.hunt-item-image):not(h3):not(.quantity){display:none!important;}
${X} .cards:has(> .hunt-card.${P}-xp-item){gap:4px!important;}
/* Your expedition stats (kit tab and the Stats & gear dialog). */
${X} .hunt-loadout-summary{padding:8px 10px!important;margin:0 0 8px!important;}
${X} .hunt-loadout-columns{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${X} .hunt-loadout-columns > article{padding:0!important;}
${X} .hunt-loadout-columns h3{font-size:14px!important;margin:2px 0 0!important;}
${X} .hunt-loadout-columns .dialog-copy{font-size:11px!important;margin:4px 0 0!important;}
${X} .hunt-kit-note{font-size:11px!important;}
${X} .resource-strip{gap:4px!important;}
${X} .resource-token{padding:4px 6px!important;font-size:12px!important;}

/* ---------- Commission Forge, guild services ---------- */
${X} .gv-forge-benches{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:4px 0 8px!important;}
${X} .gv-forge-tab{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;
  min-height:0!important;height:auto!important;padding:6px 4px!important;font-size:11px!important;line-height:1.2!important;text-align:center!important;}
${X} .gv-forge-tab .hunt-item-image,${X} .gv-forge-tab img{width:30px!important;height:30px!important;margin:0!important;}
${X} .gv-hero{min-height:0!important;padding:8px!important;gap:8px!important;}
${X} .gv-hero .gv-art{max-height:72px!important;width:auto!important;}
${X} .gv-hero h2{font-size:18px!important;margin:2px 0!important;}
${X} .gv-hero p{font-size:12px!important;margin:0!important;}
${X} .gv-strip{padding:4px 8px!important;margin:6px 0!important;font-size:12px!important;}
${X} .gv-commission-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;}
${X} .gv-commission-stat{padding:6px!important;min-width:0;}
${X} .gv-commission-stat img{width:22px!important;height:22px!important;}
${X} .gv-commission-stat small{font-size:10px!important;line-height:1.2!important;}
${X} .gv-commission-stat strong{font-size:16px!important;}
${X} .gv-commission-stat span{font-size:10px!important;}
${X} .gv-note{font-size:11px!important;line-height:1.35!important;margin:4px 0!important;}
${X} .gv-section{font-size:15px!important;margin:10px 0 6px!important;}
${X} .gv-grid{gap:6px!important;}
${X} .gv-card{padding:8px 10px!important;gap:4px!important;min-height:0!important;}
${X} .gv-card h3{font-size:14px!important;margin:0 0 2px!important;}
${X} .gv-card p{font-size:12px!important;margin:0 0 4px!important;}
${X} .gv-item{width:26px!important;height:26px!important;}
${X} .gv-cost{gap:4px!important;margin:2px 0!important;}
${X} .gv-reward{font-size:12px!important;}
${X} .gv-button{min-height:34px!important;padding:4px 12px!important;font-size:13px!important;}
${X} .guild-service,${X} .guild-service-section{padding:8px!important;margin:8px 0!important;}
${X} .guild-service h3,${X} .guild-service-section h3{font-size:15px!important;margin:0 0 6px!important;}
/* Long text-only lists (Elite hunting records: "Name / N defeated"): two columns of short lines. */
${X} .guild-service-section:has(> p + p + p + p){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px;}
${X} .guild-service-section:has(> p + p + p + p) > :not(p){grid-column:1/-1;}
${X} .guild-service-section:has(> p + p + p + p) > p{font-size:12px!important;line-height:1.3!important;margin:0!important;padding:3px 0!important;
  border-bottom:1px solid rgba(255,255,255,.07);}
${X} .warehouse-grid{gap:4px!important;}
${X} .warehouse-item{padding:6px!important;min-height:0!important;}
${X} .warehouse-item img,${X} .warehouse-item .hunt-item-image{width:32px!important;height:32px!important;margin:0 auto 2px!important;}
/* Guild Inventory (0.4.11; Guild Grounds → Event Storage, warehouse.js). The Guild Vault header: smaller picture, the three
   numbers (level, storage, your points) side by side, smaller reserve tiles, the storage note clamped, tabs on one row. */
${X} .warehouse-hero{min-height:0!important;height:auto!important;padding:8px 10px!important;gap:8px!important;margin:0 0 6px!important;}
${X} .warehouse-hero > img{max-height:72px!important;object-fit:cover!important;}
${X} .warehouse-hero h2{font-size:18px!important;line-height:1.2!important;margin:2px 0!important;}
${X} .warehouse-hero p{font-size:12px!important;margin:0!important;}
${X} .warehouse-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;margin:6px 0 4px!important;}
${X} .warehouse-summary > div{display:flex!important;flex-direction:column!important;gap:0!important;padding:5px 6px!important;min-width:0;margin:0!important;}
${X} .warehouse-summary small{font-size:10px!important;line-height:1.2!important;}
${X} .warehouse-summary strong{font-size:14px!important;line-height:1.25!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .warehouse > progress{height:6px!important;margin:2px 0 6px!important;}
${X} .warehouse-reserves{gap:4px!important;margin:4px 0!important;}
${X} .warehouse-reserve{padding:5px 6px!important;gap:6px!important;min-height:0!important;min-width:0;}
${X} .warehouse-reserve img,${X} .warehouse-reserve .hunt-item-image{width:26px!important;height:26px!important;margin:0!important;}
${X} .warehouse-reserve > div{display:flex!important;flex-direction:column!important;min-width:0;}
${X} .warehouse-reserve small{font-size:10px!important;}
${X} .warehouse-reserve strong{font-size:15px!important;}
${X} .warehouse-help,${X} .warehouse-tabs + div > p:first-child{font-size:11px!important;line-height:1.35!important;margin:4px 0!important;}
${X} .warehouse-upgrade{padding:6px 8px!important;margin:4px 0!important;}
${X} .warehouse-upgrade summary{min-height:32px;display:flex;align-items:center;font-size:13px!important;}
${X} .warehouse-tabs{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;margin:6px 0!important;}
${X} .warehouse-tabs > button{flex:1 1 0!important;min-width:0!important;min-height:34px!important;padding:4px 6px!important;font-size:12px!important;
  white-space:nowrap!important;margin:0!important;}
${X} .warehouse-filters{gap:6px!important;margin:0 0 6px!important;}
${X} .warehouse-filters input,${X} .warehouse-filters select{min-height:34px!important;font-size:16px!important;box-sizing:border-box;}
/* Donate materials: one short row per item (picture, name, how many you own, ▸). Tap for the points each, the amount box,
   Donate and the points you'd earn; tap again to close. Marked .vmi-xp-item with data-vmi-own (the owned count). */
${X} .warehouse-grid:has(> .warehouse-donation){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${X} .warehouse-donation.${P}-xp-item{display:grid!important;grid-template-columns:36px minmax(0,1fr) auto 14px;align-items:center;
  column-gap:10px;row-gap:4px;padding:6px 10px!important;margin:0!important;min-height:0!important;height:auto!important;
  text-align:left!important;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
${X} .warehouse-donation.${P}-xp-item > *{grid-column:1/-1;min-width:0;margin:0!important;}
${X} .warehouse-donation.${P}-xp-item > img{grid-column:1;grid-row:1;width:36px!important;height:36px!important;max-width:none!important;
  object-fit:contain;justify-self:center;}
${X} .warehouse-donation.${P}-xp-item > strong{grid-column:2;grid-row:1;font-size:14px!important;line-height:1.25!important;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .warehouse-donation.${P}-xp-item::before{content:attr(data-vmi-own);grid-column:3;grid-row:1;justify-self:end;font-size:17px;
  font-weight:600;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums;}
${X} .warehouse-donation.${P}-xp-item::after{content:"\\25B8\\FE0E";grid-column:4;grid-row:1;justify-self:end;font-size:12px;opacity:.55;}
${X} .warehouse-donation.${P}-xp-item.${P}-xp-open::after{content:"\\25BE\\FE0E";}
${X} .warehouse-donation.${P}-xp-item:not(.${P}-xp-open) > :not(img):not(strong){display:none!important;}
${X} .warehouse-donation.${P}-xp-open > small{grid-column:2/-1;grid-row:2;font-size:12px!important;opacity:.85;}
${X} .warehouse-donation.${P}-xp-open > input{grid-column:1/3;grid-row:3;justify-self:start;width:96px!important;min-height:36px!important;
  font-size:16px!important;box-sizing:border-box;}
${X} .warehouse-donation.${P}-xp-open > button{grid-column:3/-1;grid-row:3;justify-self:end;width:auto!important;min-height:36px!important;
  padding:4px 16px!important;font-size:13px!important;}
${X} .warehouse-donation.${P}-xp-open > span{grid-column:1/-1;grid-row:4;font-size:11px!important;}
/* Loot results (0.4.12; loot-results.js: "Loot rolls & awards" during a run, the "Expedition complete" summary). The game
   shows each award as a card with a 128px picture. Here: one short row (36px picture, "N x Name", who got it on the line
   under it, ▸). Tap for the rarity, the NPC-share note and the roll breakdown (tap again to close). */
${X} .loot-award-results .loot-results-note{font-size:12px!important;line-height:1.35!important;margin:0 0 6px!important;}
${X} .loot-awards-grid{grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${X} .loot-award-card{display:grid!important;grid-template-columns:36px minmax(0,1fr) 14px;column-gap:10px;row-gap:2px;align-items:center;
  padding:6px 10px!important;margin:0!important;min-height:0!important;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
${X} .loot-award-card > *{grid-column:1/-1;min-width:0;}
${X} .loot-award-card > .loot-award-heading{display:contents!important;}
${X} .loot-award-card .loot-award-image{grid-column:1;grid-row:1/span 2;width:36px!important;height:36px!important;margin:0!important;align-self:center;}
${X} .loot-award-card .loot-award-heading > h3{grid-column:2;grid-row:1;margin:0!important;font-size:14px!important;line-height:1.25!important;
  text-align:left!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card .loot-award-heading > .eyebrow{grid-column:2;grid-row:3;margin:0!important;text-align:left!important;}
${X} .loot-award-card::after{content:"\\25B8\\FE0E";grid-column:3;grid-row:1/span 2;align-self:center;justify-self:end;font-size:12px;opacity:.55;}
${X} .loot-award-card.${P}-xp-open::after{content:"\\25BE\\FE0E";}
/* Who got it: one small line under the name (avatar 18px, "Won by" / "Shared supplies" and the names inline). */
${X} .loot-award-card > .loot-award-winner{grid-column:2;grid-row:2;display:flex!important;flex-wrap:nowrap!important;align-items:center;
  gap:6px!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;
  font-size:11px!important;line-height:1.3!important;min-width:0;overflow:hidden;white-space:nowrap;}
${X} .loot-award-card > .loot-award-winner > *,${X} .loot-award-card > .loot-award-winner > div > *{display:inline!important;margin:0!important;
  font-size:11px!important;line-height:1.3!important;}
${X} .loot-award-card > .loot-award-winner > div{display:flex!important;gap:4px;min-width:0;overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card > .loot-award-winner .loot-winner-avatar{width:18px!important;height:18px!important;flex:none;border-radius:50%;}
${X} .loot-award-card > .loot-award-winner > strong:first-child{opacity:.7;font-weight:600;}
${X} .loot-award-card > .loot-award-winner > p{overflow:hidden;text-overflow:ellipsis;}
${X} .loot-award-card.${P}-xp-open > .loot-award-winner{white-space:normal;flex-wrap:wrap!important;}
${X} .loot-award-card:not(.${P}-xp-open) > :not(.loot-award-heading):not(.loot-award-winner),
${X} .loot-award-card:not(.${P}-xp-open) .loot-award-heading > .eyebrow{display:none!important;}
${X} .loot-award-card.${P}-xp-open > .loot-delivery-note,${X} .loot-award-card.${P}-xp-open > .loot-roll-note{font-size:11px!important;margin:2px 0!important;}
${X} .loot-award-card.${P}-xp-open > .loot-roll-method{margin:4px 0 2px!important;font-size:12px!important;}
${X} .loot-award-card .loot-roll-round h4{margin:4px 0 2px!important;font-size:11px!important;}
${X} .loot-award-card .loot-roll-row{padding:2px 0!important;font-size:12px!important;}
${X} .loot-award-card .loot-die{min-width:24px!important;height:24px!important;}
${X} .loot-award-card .loot-coin-symbol{width:32px!important;height:32px!important;}
${X} .loot-more-awards{margin:8px auto 0!important;min-height:34px;padding:4px 14px!important;font-size:13px!important;}

/* 0.4.22: the other guild services (caravans, roost, feast). Their pictures were as wide as the phone. The banner picture
   fills its short header again instead of sitting under the text as a square. */
${X} .gv-hero .gv-art{width:100%!important;height:100%!important;max-height:none!important;object-fit:cover!important;}
${X} .gv-hero > div{padding:0 4px!important;}
${X} .gv-hero small{font-size:9px!important;}
${X} .gv-service{display:block;}
${X} .gv-convoy-heading{margin:0 0 6px!important;padding:0!important;}
${X} .gv-convoy-heading h2,${X} .gv-section{font-size:17px!important;line-height:1.25!important;margin:6px 0 4px!important;}
${X} .gv-convoy-heading p{font-size:12px!important;line-height:1.35!important;margin:2px 0!important;}
${X} .gv-dragon-choice{padding:6px 10px!important;margin:6px 0!important;font-size:12px!important;}
${X} :is(.gv-mount,.gv-dragon){display:grid!important;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:2px 10px!important;padding:8px 10px!important;}
${X} :is(.gv-mount,.gv-dragon) > *{grid-column:1/-1;margin:0!important;}
${X} :is(.gv-mount-art,.gv-dragon-art){grid-column:1!important;grid-row:1/span 3;width:64px!important;height:64px!important;max-height:none!important;border-radius:8px!important;object-fit:cover!important;}
${X} .gv-mount > :is(h3,p,.gv-strip),${X} .gv-dragon > :is(h3,.gv-dragon-rank,progress){grid-column:2;}
${X} :is(.gv-mount,.gv-dragon) > h3{font-size:15px!important;line-height:1.25!important;}
${X} .gv-mount > .gv-strip{padding:0!important;border:0!important;background:none!important;font-size:11px!important;}
${X} .gv-mount > p{font-size:12px!important;line-height:1.35!important;}
${X} .gv-dragon > progress{width:100%!important;height:5px!important;}
${X} :is(.gv-mount,.gv-dragon,.gv-card) > .gv-button{min-height:36px!important;padding:5px 12px!important;}
${X} .gv-roost-nests,${X} .gv-pantry{gap:6px!important;margin:6px 0!important;}
${X} .gv-nest,${X} .gv-pantry > article{padding:6px 4px!important;min-height:0!important;gap:2px!important;text-align:center;}
${X} :is(.gv-nest-art,.gv-empty-nest,.gv-pantry-art){width:44px!important;height:44px!important;margin:0 auto!important;}
${X} .gv-nest strong,${X} .gv-pantry strong{font-size:11px!important;line-height:1.2!important;}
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
${D}{width:calc(100% - 12px)!important;max-width:none!important;max-height:calc(100dvh - 12px)!important;overflow:auto!important;
  padding:10px!important;box-sizing:border-box!important;overscroll-behavior:contain;}
${D} .dialog-head{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;margin:0 0 6px!important;padding:0!important;}
${D} .dialog-head > div{flex:1 1 auto;min-width:0;}
${D} .dialog-head h2{font-size:18px!important;line-height:1.2!important;margin:0!important;}
${D} #retryDialogAction:not([hidden]){width:auto!important;flex:none;}
${D} #dialogClose{flex:none;width:36px!important;height:36px!important;min-width:0!important;padding:0!important;}
${D} #dialogBody .dialog-copy{font-size:12px!important;line-height:1.35!important;margin:0 0 6px!important;}
${D} #dialogBody > div > .actions{display:flex!important;flex-wrap:wrap!important;gap:6px!important;margin:6px 0!important;}
${D} #dialogBody > div > .actions button{flex:1 1 0;min-height:40px!important;padding:4px 10px!important;font-size:13px!important;margin:0!important;}
/* Countdown pinned at the top, Confirm pinned at the bottom of the dialog while the list scrolls. */
${D} .loot-timer{position:sticky!important;top:-10px;z-index:3;margin:0 -10px 6px!important;padding:2px 10px!important;
  font-size:20px!important;line-height:1.3!important;background:rgba(13,17,22,.96);}
${D} .loot-grid ~ .actions,${D} .power-choices ~ .actions{position:sticky!important;bottom:-10px;z-index:3;margin:6px -10px -10px!important;
  padding:8px 10px!important;background:rgba(13,17,22,.96);border-top:1px solid rgba(255,255,255,.12);}
/* Loot: one row per drop. Small picture, "2 x Name", rarity under it; Claim on the right for contested drops,
   the automatic ones keep the game's note on the second line, word for word: Dagorath Expedition Auto looks for it. */
${D} .loot-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;margin:4px 0!important;}
${D} .loot-card{display:grid!important;grid-template-columns:32px minmax(0,1fr) auto;
  grid-template-areas:"img name act" "img rar note";align-items:center;column-gap:8px;row-gap:0;
  padding:5px 8px!important;margin:0!important;min-height:0!important;}
${D} .loot-card > *{grid-area:note;min-width:0;}
${D} .loot-card > .hunt-item-image{grid-area:img;width:32px!important;height:32px!important;margin:0!important;max-width:none!important;}
${D} .loot-card > strong{grid-area:name;font-size:14px!important;line-height:1.25!important;margin:0!important;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
${D} .loot-card > .eyebrow{grid-area:rar;margin:0!important;}
${D} .loot-card > small{grid-area:note;justify-self:end;font-size:10px!important;margin:0!important;white-space:nowrap;}
${D} .loot-card > button{grid-area:act;justify-self:end;min-height:34px!important;padding:2px 12px!important;font-size:13px!important;margin:0!important;}
${D} .loot-card:not(:has(> button)){grid-template-areas:"img name rar" "img note note";}
${D} .loot-card:not(:has(> button)) > small{justify-self:start;}
/* Route votes and powers. */
${D} .vote-option{padding:8px 10px!important;margin:0 0 6px!important;min-height:0!important;}
${D} .vote-option small,${D} .vote-option em{font-size:12px!important;line-height:1.35!important;}
${D} .power-choices{gap:6px!important;margin:0 0 6px!important;}
${D} .power-choice{padding:8px 10px!important;min-height:0!important;}
${D} .power-choice strong,${D} .vote-option strong{display:block;font-size:14px!important;}
${D} .power-choice small{font-size:12px!important;}
${D} #dialogBody h3{font-size:14px!important;margin:6px 0 4px!important;}
/* Enemy and hunter details: name, HP and stats first with a small picture, then the attack buttons. */
${D} .unit-inspection{display:flex!important;flex-direction:column!important;gap:6px!important;}
${D} .unit-inspection > *{margin:0!important;}
${D} .unit-inspection > .inspection-identity{order:-3;display:flex!important;flex-direction:row!important;align-items:center!important;
  gap:10px!important;text-align:left!important;}
${D} .inspection-identity .inspection-picture{width:56px!important;height:56px!important;max-width:none!important;flex:none;
  object-fit:cover!important;border-radius:8px!important;margin:0!important;}
${D} .inspection-identity .unit-object-art{width:56px!important;height:56px!important;flex:none;}
${D} .inspection-identity h3{font-size:17px!important;margin:0 0 2px!important;}
${D} .inspection-role{font-size:11px!important;}
${D} .unit-inspection > .inspection-stats{order:-2;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:3px!important;}
${D} .inspection-stats > div{padding:3px 6px!important;min-width:0;}
${D} .inspection-stats small{font-size:9px!important;}
${D} .inspection-stats strong{font-size:13px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;}
${D} .enemy-inspection > .inspection-actions{order:-1;}
${D} .inspection-actions h4,${D} .inspection-statuses h4{font-size:12px!important;margin:0 0 4px!important;}
${D} .inspection-skills{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:4px!important;}
${D} .inspection-skill{padding:6px 10px!important;min-height:0!important;text-align:left!important;}
${D} .inspection-skill strong{font-size:14px!important;}
${D} .inspection-skill small{font-size:11px!important;}
${D} .inspection-skill span{display:block;font-size:11px!important;line-height:1.3!important;}
${D} .inspection-statuses p{font-size:12px!important;margin:2px 0!important;}
${D} .enemy-skill-list summary{min-height:32px;display:flex;align-items:center;font-size:13px!important;}
${D} .enemy-skill-list p{margin:4px 0!important;font-size:12px!important;}
${D} .inspection-lethal{font-size:12px!important;}
/* Journal, class picker, results. */
${D} .combat-log-note{font-size:11px!important;margin:0 0 4px!important;}
${D} .combat-round summary{min-height:30px;font-size:12px!important;}
${D} .combat-round li{font-size:12px!important;line-height:1.35!important;margin:1px 0!important;}
${D} .class-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${D} .class-choice{display:grid!important;grid-template-columns:44px minmax(0,1fr);align-items:center;gap:10px;padding:6px 10px!important;text-align:left!important;min-height:0!important;}
${D} .class-choice img{width:44px!important;height:44px!important;margin:0!important;}
${D} .class-choice small{font-size:11px!important;}
${D} #dialogBody .hunt-item-image{max-width:100%;}
${D} .surrender-summary,${D} .surrender-actions{gap:6px!important;margin:6px 0!important;}
${D} .surrender-note{font-size:11px!important;}

/* ---------- Expedition run: map and battle (top-level page) ---------- */
${X} .battle-header{gap:6px!important;padding:6px 8px!important;flex-wrap:wrap!important;}
${X} .battle-header .identity,${X} .battle-header .preview-tag{display:none!important;}
${X} .battle-header .back-link{min-height:32px!important;padding:4px 10px!important;font-size:12px!important;}
${X} .battle-header .header-actions,${X} .map-header .map-records{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;
  gap:4px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;min-width:0;}
${X} .battle-header .header-actions::-webkit-scrollbar,${X} .map-header .map-records::-webkit-scrollbar{display:none;}
${X} .battle-header .header-actions button,${X} .map-header button{flex:none!important;min-height:32px!important;padding:4px 10px!important;
  font-size:12px!important;white-space:nowrap!important;}
${X} .hunt-run-clock{font-size:12px!important;}
${X} .afk-control{padding:6px 8px!important;gap:8px!important;}
${X} .afk-control small{font-size:11px!important;}
${X} .command-bar{gap:6px!important;padding:6px 8px!important;}
${X} .your-hunter{gap:8px!important;}
${X} .your-hunter img{width:40px!important;height:40px!important;}
${X} .your-hunter h2{font-size:15px!important;margin:0!important;}
${X} #skillHint,${X} #roundHint{font-size:11px!important;line-height:1.3!important;margin:2px 0 0!important;display:-webkit-box!important;
  -webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;overflow:hidden!important;}
${X} .battle-legend,${X} .prototype-footer,${X} .map-hint{display:none!important;}
${X} .formation-nav{font-size:11px!important;margin:2px 0!important;}
${X} .field-toolbar{padding:4px 0!important;gap:6px!important;}
${X} .field-bottom{font-size:10px!important;padding:2px 0!important;}
${X} .encounter-header{gap:8px!important;padding:6px 8px!important;}
${X} .encounter-header #bossPortrait{width:40px!important;height:40px!important;}
${X} .encounter-title h1{font-size:16px!important;margin:0!important;}
${X} #encounterDescription{display:none!important;}
${X} .map-status .muted{display:none!important;}
${X} .map-dock{gap:8px!important;padding:8px!important;}
${X} .map-dock h2{font-size:15px!important;margin:0!important;}
${X} .map-dock p{font-size:12px!important;margin:0!important;}
/* Map between battles (0.4.13). The map is the full-screen canvas (#huntMap) behind all of this; the game's own phone
   layout (≤760px) stacks the four record buttons as full-width rows (loot-results.css: .map-records column) and leaves a
   tall status box and the map tools over the middle, so the map was hardly visible. The header's height is measured by
   the game (--hunt-map-header-bottom, a ResizeObserver), which places the section strip and the status line under it. */
${X} .map-header{top:max(8px,env(safe-area-inset-top))!important;left:8px!important;right:8px!important;gap:4px 10px!important;}
${X} .map-header > div:not(.map-records):not(.afk-control){min-width:0;}
${X} .map-header h1{font-size:18px!important;line-height:1.2!important;margin:0!important;}
${X} .map-header .hunt-run-clock{display:block;font-size:11px!important;}
${X} .map-header #mapLodge{min-height:30px!important;padding:4px 10px!important;}
${X} .map-header .map-records{flex-direction:row!important;align-items:stretch!important;flex:1 1 100%!important;overflow:visible!important;
  gap:4px!important;margin:0!important;}
${X} .map-header .map-records > button{flex:1 1 0!important;min-width:0!important;min-height:30px!important;padding:3px 4px!important;
  font-size:11px!important;overflow:hidden!important;text-overflow:ellipsis!important;}
${X} .map-header .map-records > button[hidden]{display:none!important;}
${X} .map-header > .afk-control{padding:6px 8px!important;gap:6px!important;}
${X} .map-header > .afk-control button{min-height:30px!important;flex:none!important;padding:3px 10px!important;}
${X} .section-journey{left:8px!important;right:8px!important;top:calc(var(--hunt-map-header-bottom,92px) + 6px)!important;gap:3px!important;
  padding-bottom:0!important;overflow:visible!important;}
${X} .section-journey button{flex:1 1 0!important;min-width:0!important;min-height:30px!important;padding:2px 0!important;font-size:13px!important;}
/* Run status: one slim line ("Run level 13 · 5 / 5 hunters standing / …") across the top instead of a box over the map. */
${X} .map-status{top:calc(var(--hunt-map-header-bottom,92px) + 42px)!important;left:8px!important;right:8px!important;width:auto!important;
  display:flex!important;flex-wrap:wrap;align-items:baseline;gap:0 8px;padding:4px 10px!important;margin:0!important;box-sizing:border-box;}
${X} .map-status > .eyebrow,${X} .map-status #mapPartySummary{display:none!important;}
${X} .map-status h2{font-size:14px!important;margin:0!important;white-space:nowrap;}
${X} .map-status #mapDescription{flex:1 1 0;min-width:0;font-size:11px!important;line-height:1.35!important;margin:0!important;}
/* Map tools: one small row, right-aligned just above the battle / vote box. */
${X} .map-view-tools{flex-direction:row!important;right:8px!important;bottom:142px!important;gap:4px!important;}
${X} .map-view-tools button{min-height:30px!important;min-width:34px;padding:3px 8px!important;font-size:12px!important;}
${X} .hunt-map-page > .map-dock{left:8px!important;right:8px!important;bottom:max(10px,env(safe-area-inset-bottom))!important;
  column-gap:10px!important;row-gap:6px!important;padding:8px 10px!important;}
${X} .map-dock .expedition-emblem{width:32px!important;height:32px!important;font-size:16px!important;}
${X} .map-dock > button{min-height:38px!important;padding:6px 12px!important;margin:0!important;}
${X} .map-dock .eyebrow{font-size:9px!important;}
`;
    }

    // Lodge popup on the map page: full screen while the Lodge frame is in it (the frame gets the whole phone).
    function xpHostCss() {
        const H = `html.${P}-xph dialog#destination.hunt-modal[open]`;
        const S = `html.${P}-xph dialog#destination.sanctuary-modal`;
        return `
${H}{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;
  max-height:none!important;margin:0!important;padding:0!important;border-radius:0!important;box-sizing:border-box!important;
  display:flex!important;flex-direction:column!important;overflow:hidden!important;}
${H} > .dialog-body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;
  margin:0!important;max-height:none!important;overflow:hidden!important;box-sizing:border-box!important;
  padding:8px 6px max(6px,env(safe-area-inset-bottom))!important;}
${H} #destination-kind{font-size:9px!important;margin:0!important;}
${H} #destination-title{font-size:18px!important;line-height:1.2!important;margin:0 44px 6px 0!important;}
${H} #destination-copy:empty,${H} #panel-back:empty,${H} > svg[hidden]{display:none!important;}
${H} #panel-cards{flex:1 1 auto!important;min-height:0!important;display:flex!important;margin:0!important;padding:0!important;
  overflow:hidden!important;max-height:none!important;}
${H} iframe.hunt-frame{flex:1 1 auto!important;display:block!important;width:100%!important;height:auto!important;
  min-height:0!important;max-height:none!important;margin:0!important;}
/* 0.4.22: the Human Sanctuary popups on the event map (shop, forge, blood crafting, achievements, collections, contracts,
   leaderboards, rewards, guilds, caravans, Command Hall): short header, small pictures, one compact row per card. */
${S} .sc-hero{height:auto!important;min-height:0!important;}
${S} .sc-hero-copy{position:relative!important;inset:auto!important;padding:10px 60px 8px 12px!important;margin:0!important;max-width:none!important;}
${S} .sc-hero-copy small{display:none!important;}
${S} .sc-hero-copy h3{font-size:19px!important;line-height:1.2!important;margin:0!important;}
${S} .sc-hero-copy p{font-size:11px!important;line-height:1.35!important;margin:2px 0 0!important;}
${S} > .close{width:34px!important;height:34px!important;top:6px!important;right:6px!important;font-size:18px!important;}
${S} .sc-content{padding:6px 10px 12px!important;}
${S} .sc-toolbar{min-height:0!important;height:auto!important;margin:0!important;justify-content:flex-start!important;padding:2px 0 6px!important;font-size:12px!important;gap:6px!important;}
${S} .sc-toolbar svg{width:15px!important;height:15px!important;}
${S} .sc-tabs{gap:4px!important;margin:0 0 8px!important;padding:0 0 8px!important;}
${S} .sc-tabs button{min-height:36px!important;padding:4px 6px!important;gap:5px!important;}
${S} .sc-tabs svg{width:15px!important;height:15px!important;flex:none;}
${S} :is(.sc-risk,.sc-muted){font-size:11px!important;line-height:1.4!important;margin:4px 0 8px!important;padding:0!important;border:0!important;}
${S} .sc-section-title{font-size:17px!important;margin:8px 0 2px!important;}
${S} .sc-grid{gap:6px!important;}
${S} .sc-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;align-content:start!important;gap:1px 10px!important;padding:8px 12px!important;min-height:0!important;}
${S} .sc-card > *{grid-column:1/-1!important;grid-row:auto!important;margin:0!important;min-width:0;}
${S} .sc-card > h3{font-size:15px!important;line-height:1.25!important;}
${S} .sc-card > p{font-size:12px!important;line-height:1.4!important;}
${S} .sc-card > .sc-label{font-size:9px!important;line-height:1.4!important;}
${S} .sc-card > progress{width:100%!important;height:5px!important;margin:3px 0!important;}
${S} .sc-card > svg{display:none!important;}
${S} .sc-card:has(> .sc-item-image){grid-template-columns:44px minmax(0,1fr) auto!important;}
${S} .sc-card > .sc-item-image{grid-column:1!important;grid-row:1/span 2!important;width:44px!important;height:44px!important;}
${S} .sc-card:has(> .sc-item-image) > .sc-label{grid-column:2/-1!important;grid-row:1!important;align-self:end;}
${S} .sc-card:has(> .sc-item-image) > h3{grid-column:2/-1!important;grid-row:2!important;align-self:start;}
${S} .sc-card > .sc-form{margin:4px 0 0!important;}
${S} .sc-card .sc-action,${S} .sc-mount-card .sc-action{min-height:34px!important;padding:4px 14px!important;font-size:12px!important;}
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
@media (max-width:479px){${S} .sc-card.sc-card-shop:has(.${P}-max) > .sc-form{grid-column:1/-1!important;grid-row:4!important;justify-content:flex-end!important;margin-top:4px!important;}
${S} .sc-card.sc-card-shop:has(.${P}-max) > :is(.sc-label,h3,p){grid-column:2/-1!important;}}
/* Needed items and rewards: two per row. */
${S} .sc-reward-items{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:3px 10px!important;margin:4px 0 0!important;}
${S} .sc-reward-item{gap:6px!important;padding:0!important;min-height:0!important;font-size:11px!important;}
${S} .sc-reward-item .sc-item-image{width:28px!important;height:28px!important;flex:none;}
${S} .sc-reward-item strong{flex:1;min-width:0;font-size:11px!important;line-height:1.2!important;}
${S} .sc-reward-item span{font-size:11px!important;white-space:nowrap;}
/* Leaderboards and rewards. */
${S} .sc-own-standing{padding:6px 10px!important;margin:0 0 8px!important;gap:2px 10px!important;font-size:12px!important;}
${S} .sc-rank-boards{gap:8px!important;}
${S} .sc-rank-board{padding:8px!important;}
${S} .sc-rank-board > h3{font-size:16px!important;line-height:1.25!important;margin:0 0 4px!important;}
${S} .sc-rank-row{padding:4px 8px!important;min-height:0!important;gap:8px!important;}
${S} .sc-rank-row .sc-avatar{width:30px!important;height:30px!important;}
${S} .sc-rank-row > div > *{margin:0!important;line-height:1.3!important;}
${S} .sc-reward-tier{padding:6px 8px!important;margin:0 0 6px!important;}
${S} .sc-reward-tier > .sc-rank-ribbon{font-size:13px!important;padding:1px 8px!important;}
/* Guilds: rank, emblem, name and tag on one line, the numbers under it. */
${S} .sc-guild-podium{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;}
${S} .sc-guild-standard{display:grid!important;grid-template-columns:auto 36px minmax(0,1fr) auto!important;align-items:center;gap:0 10px!important;padding:8px 10px!important;
  min-height:0!important;clip-path:none!important;text-align:left!important;margin:0!important;}
${S} .sc-guild-standard > *{margin:0!important;}
${S} .sc-guild-standard > .sc-rank-ribbon{grid-column:1;grid-row:1/span 2;font-size:13px!important;padding:2px 6px!important;min-width:26px;text-align:center;}
${S} .sc-guild-standard > :is(.sc-guild-emblem,svg){grid-column:2;grid-row:1/span 2;width:36px!important;height:36px!important;}
${S} .sc-guild-standard > .sc-label{grid-column:3/-1;grid-row:1;font-size:8px!important;}
${S} .sc-guild-standard > h3{grid-column:3;grid-row:2;font-size:15px!important;line-height:1.25!important;}
${S} .sc-guild-standard > .sc-guild-tag{grid-column:4;grid-row:2;font-size:11px!important;}
${S} .sc-guild-stats{grid-column:1/-1;grid-row:3;display:grid!important;grid-template-columns:none!important;grid-auto-flow:column;grid-template-rows:auto auto;
  grid-auto-columns:minmax(0,1fr);gap:0 8px!important;padding:4px 0 0!important;margin:4px 0 0!important;}
${S} .sc-guild-stats :is(dt,dd){margin:0!important;padding:0!important;text-align:left!important;font-size:11px!important;line-height:1.35!important;}
${S} .sc-guild-stats dt{font-size:9px!important;opacity:.75;}
/* Caravans. */
${S} .sc-form.sc-confirmation{padding:8px 10px!important;margin:0 0 8px!important;gap:6px 10px!important;}
${S} .sc-form.sc-confirmation label{font-size:11px!important;line-height:1.4!important;}
${S} .sc-mount-choices{gap:6px!important;}
${S} .sc-mount-card{padding:8px 10px!important;grid-template-columns:56px minmax(0,1fr)!important;gap:0 10px!important;min-height:0!important;}
${S} .sc-mount-card .sc-mount-image{width:56px!important;height:64px!important;}
${S} .sc-mount-card > *{margin:0!important;}
${S} .sc-mount-card h3{font-size:15px!important;line-height:1.25!important;}
${S} .sc-mount-card :is(p,.sc-price){font-size:12px!important;line-height:1.35!important;}
`;
    }

    const XP_CLAMP = '.lodge-footnote, .party-resolve, .party-dragon-support > .dialog-copy, .lodge-content > .section-heading p, ' +
        '.warehouse-help, .loot-award-results > .loot-results-note';

    // Display marks, re-applied after every render of the Lodge or the dialog.
    function xpMark(rec) {
        rec.timer = null;
        const doc = rec.doc;
        if (!doc.defaultView || !doc.body) return;
        for (const roster of doc.querySelectorAll('.lodge-roster')) {
            const n = roster.querySelectorAll(':scope > .empty-slot').length;
            const text = n ? `＋ ${n} open place${n === 1 ? '' : 's'}` : '';
            if (roster.getAttribute('data-vmi-open') !== text) roster.setAttribute('data-vmi-open', text);
        }
        xpRecipes(doc);
        for (const card of doc.querySelectorAll('.hunt-card')) {
            const item = !card.classList.contains('hunt-recipe') && !!card.querySelector(':scope > .quantity');
            card.classList.toggle(`${P}-xp-item`, item);
            if (item) card.classList.toggle(`${P}-xp-open`, xp.openItems.has(clean(card.querySelector(':scope > h3')?.textContent)));
        }
        // Guild Inventory, Donate materials (0.4.11): "136 owned / 1 points each" → data-vmi-own="136" for the short row.
        for (const card of doc.querySelectorAll('.warehouse-donation')) {
            const own = (clean(card.querySelector(':scope > small')?.textContent).match(/^([\d,]+)\s*owned/i) || [])[1] || '';
            if (card.getAttribute('data-vmi-own') !== own) card.setAttribute('data-vmi-own', own);
            card.classList.add(`${P}-xp-item`);
            card.classList.toggle(`${P}-xp-open`, xp.openDonations.has(clean(card.querySelector(':scope > strong')?.textContent)));
        }
        // Loot results (0.4.12): open cards stay open when the list is drawn again (key: position + name).
        doc.querySelectorAll('.loot-award-card').forEach((card, i) => {
            card.classList.toggle(`${P}-xp-open`, xp.openAwards.has(`${i}:${clean(card.querySelector('h3')?.textContent)}`));
        });
        for (const note of doc.querySelectorAll(XP_CLAMP)) note.classList.add(`${P}-clamp`);
        // The companion-share note in the loot dialog is long; clamp it too (tap to read).
        for (const p of doc.querySelectorAll('#dialogBody > div > .dialog-copy')) {
            if ((p.textContent || '').length > 140) p.classList.add(`${P}-clamp`);
        }
    }

    // Crafting (0.4.4). From the page only: each promotion recipe has a "piece to consume" list of the pieces you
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
                if (q && span.getAttribute('data-vmi-qty') !== q) span.setAttribute('data-vmi-qty', q);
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
            if (row.getAttribute('data-vmi-hidden') !== text) row.setAttribute('data-vmi-hidden', text);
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
        // Tap a clamped note to read all of it (tap again to shorten). Links and buttons inside keep working.
        rec.click = e => {
            const t = e.target && e.target.nodeType === 1 ? e.target : e.target?.parentElement;
            if (!t || t.closest('a, button, input, select, textarea, label, summary')) return;
            const note = t.closest(`.${P}-clamp`);
            if (note) { note.classList.toggle(`${P}-xp-open`); return; }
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
            const row = t.closest('.filter-row[data-vmi-hidden]');
            if (row && row.getAttribute('data-vmi-hidden')) {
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
            for (const cls of ['clamp', 'xp-open', 'xp-ready', 'xp-past', 'xp-nosrc', 'xp-item']) {
                for (const n of doc.querySelectorAll(`.${P}-${cls}`)) n.classList.remove(`${P}-${cls}`);
            }
            for (const n of doc.querySelectorAll('[data-vmi-open], [data-vmi-qty], [data-vmi-hidden], [data-vmi-own]')) {
                for (const a of ['data-vmi-open', 'data-vmi-qty', 'data-vmi-hidden', 'data-vmi-own']) n.removeAttribute(a);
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
            // is the backup, and cheap: one query every 2 s while the phone layout is on).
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

    // ------------------------------------------- guild and guild dungeon pages (0.4.10)
    // Layout only, phones only. Hall (guild_dungeon.php): one row per template / previous instance. Instance map
    // (guild_dungeon_instance.php, which guild_dungeon_enter.php opens): the locations as rows of the game's own links.
    // Floor (guild_dungeon_location.php): tighter monster rows, banner strip. Guild page (guild_dash.php): Open Dungeons
    // as rows, plus a link to the dungeon hall. Leaderboards on these pages show the top 3 and your row.
    // The floor's .mon rows are never moved, cloned or relabelled: the Guild Dungeon Suite and the Battle Navigator
    // read them.
    const GD = (() => {
        const p = location.pathname;
        if (/\/guild_dungeon\.php$/i.test(p)) return 'hall';
        if (/\/guild_dungeon_(?:instance|enter)\.php$/i.test(p)) return 'inst';
        if (/\/guild_dungeon_location\.php$/i.test(p)) return 'floor';
        if (/\/guild_dash\.php$/i.test(p)) return 'guild';
        return '';
    })();
    const gd = { on: false, created: new Set(), marks: [] };

    function gdMark(node, cls) {
        if (!node || node.classList.contains(cls)) return;
        node.classList.add(cls);
        gd.marks.push([node, cls]);
    }
    function gdMake(tag, cls, text) { const n = el(tag, cls, text); gd.created.add(n); return n; }

    // Top 3 plus your own row (.me); the rest behind a button.
    function gdLeaderboards() {
        const boxes = new Set($$('.lb-row').map(r => r.parentElement).filter(Boolean));
        for (const box of boxes) {
            const rows = $$(':scope > .lb-row', box);
            const extra = rows.filter((r, i) => i >= 3 && !r.classList.contains('me'));
            if (!extra.length) continue;
            gdMark(box, `${P}-gd-lb`);
            extra.forEach(r => gdMark(r, `${P}-gd-more`));
            const btn = gdMake('button', `${P}-gd-lbbtn`, `Show all ${rows.length} ▾`);
            btn.type = 'button';
            btn.addEventListener('click', () => {
                const all = box.classList.toggle(`${P}-gd-lb-all`);
                btn.textContent = all ? 'Show top 3 ▴' : `Show all ${rows.length} ▾`;
            });
            rows[rows.length - 1].after(btn);
        }
    }

    function gdHall() {
        for (const meta of $$('.grid > .card .body > .meta')) {
            if (!meta.querySelector('.tag, a, button, select, input')) gdMark(meta, `${P}-gd-desc`);
        }
    }

    function gdInstance() {
        const pins = $$('.mapwrap a.pin[href]');
        const panel = pins[0]?.closest('.panel');
        if (!pins.length || !panel) return;
        const box = gdMake('nav');
        box.id = `${P}-gd-locs`;
        box.setAttribute('aria-label', 'Locations');
        box.append(el('b', '', '📍 Locations'));
        for (const pin of pins) {
            const label = $('.label', pin);
            const text = clean(label?.textContent);
            const m = text.match(/([\d,]+)\s*\/\s*([\d,]+)/);
            // 0.4.14: a locked pin's title reads "Boss Room (Boss) — locked"; the row shows "Boss Room · Boss 🔒" (CSS),
            // so "— locked", "(Boss)" and the label's "• Boss" / "— 0/1" are all stripped from the name.
            const raw = clean(pin.getAttribute('title') || text);
            const locked = pin.classList.contains('locked') || /[—–-]\s*locked\b/i.test(`${raw} ${text}`);
            const name = clean(raw.replace(/\s*[—–-]\s*locked\b.*$/i, '').replace(/\s*[—–-]\s*[\d,]+\s*\/\s*[\d,]+.*$/, '')
                .replace(/\s*\(boss\)/ig, '').replace(/\s*•\s*boss\b/ig, '').replace(/\s*[—–•-]\s*$/, ''));
            const a = el('a', `${P}-gd-loc`);
            a.href = pin.getAttribute('href');
            const src = $('img', pin)?.getAttribute('src');
            if (src) { const img = el('img'); img.src = src; img.alt = ''; img.loading = 'lazy'; a.append(img); }
            else a.append(el('i'));
            a.append(el('span', '', name), el('em', '', m ? `${m[1]}/${m[2]}` : ''));
            const boss = /\bboss\b/i.test($('.label b', pin)?.textContent || '') || /\(boss\)/i.test(pin.title || '');
            a.classList.toggle(`${P}-gd-boss`, boss);
            if (m && num(m[1]) === num(m[2]) && num(m[2]) > 0 && !boss) a.classList.add(`${P}-gd-done`);
            if (locked) a.classList.add(`${P}-gd-lock`);
            box.append(a);
        }
        panel.insertBefore(box, panel.firstChild);
    }

    function gdFloor() {
        const banner = $('img.loc-banner');
        if (banner) gdMark(banner, `${P}-gd-banner`);
        for (const a of $$('.mon a.btn[href*="battle.php"]')) {
            const box = a.parentElement;
            if (box && box !== a.closest('.mon')) gdMark(box, `${P}-gd-act`);
        }
    }

    function gdGuild() {
        const head = $$('h2.title').find(h => /^open dungeons$/i.test(clean(h.textContent)));
        const panel = head?.closest('.panel');
        if (!panel) return;
        gdMark(panel, `${P}-gd-open`);
        for (const card of $$(':scope > .row > div', panel)) {
            if (card.querySelector('a[href*="guild_dungeon_enter.php"], a[href*="guild_dungeon_instance.php"]')) gdMark(card, `${P}-gd-od`);
        }
        const hall = gdMake('a', `btn ${P}-gd-hall`, '🏰 All guild dungeons · previous instances');
        hall.href = 'guild_dungeon.php';
        panel.append(hall);
    }

    function enableGd() {
        if (gd.on || !GD || !document.body) return;
        gd.on = true;
        document.body.classList.add(`${P}-gd`, `${P}-gd-${GD}`);
        if (GD === 'hall') gdHall();
        else if (GD === 'inst') gdInstance();
        else if (GD === 'floor') gdFloor();
        else if (GD === 'guild') gdGuild();
        if (GD !== 'guild') gdLeaderboards();
    }

    function disableGd() {
        if (!gd.on) return;
        gd.on = false;
        for (const n of gd.created) n.remove();
        gd.created.clear();
        for (const [n, cls] of gd.marks) n.classList.remove(cls);
        gd.marks = [];
        $$(`.${P}-gd-lb-all, .${P}-gd-full`).forEach(n => n.classList.remove(`${P}-gd-lb-all`, `${P}-gd-full`));
        document.body.classList.remove(`${P}-gd`, `${P}-gd-${GD}`);
    }

    // Floor banner: a tap shows the whole picture (and back).
    document.addEventListener('click', e => {
        if (!gd.on || !(e.target instanceof Element)) return;
        const img = e.target.closest(`img.${P}-gd-banner`);
        if (img) img.classList.toggle(`${P}-gd-full`);
    });

    // 0.4.8: the slim bar goes on every page with the game's floating buttons, except pages with their own bottom
    // controls (wave sheet, battle bar), the expedition map and runs (expedition thread) and chat pages (their input).
    const BAR = () => !WAVE && !BATTLE && !XP_HOST && !XP_RUN && !!document.getElementById('nav_fab') &&
        !/\/(chat|guild_chat|council_chat)\.php$/i.test(location.pathname);

    installStyle();
    document.documentElement.dataset.vmi = VERSION;
    const onMedia = () => {
        if (MQ.matches) {
            enableTop(); enableChatShield(); enableMenuLock(); addMenuLinks();
            if (WAVE) enable();
            if (BATTLE) enableBattle();
            if (BATTLE || BAR()) enableDock();
            enableDash();
            enablePage();
            enableGd();
            enableXp();
            enableTidy();
        } else {
            disableTidy();
            disableXp();
            disableGd();
            disablePage();
            disableDash();
            if (WAVE) disable();
            disableDock();
            if (BATTLE) disableBattle();
            removeMenuLinks(); disableMenuLock(); disableChatShield(); disableTop();
        }
    };
    if (MQ.addEventListener) MQ.addEventListener('change', onMedia);
    else if (MQ.addListener) MQ.addListener(onMedia);
    onMedia();
    }
})();
