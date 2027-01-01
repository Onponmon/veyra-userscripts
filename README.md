# Veyra userscripts

Seven optional add-ons for the browser game Veyra (demonicscans.org / veyragame.com), for computer (Tampermonkey) and
phone (iPhone: Stay; Android: a browser with Tampermonkey, such as Firefox, not tried on a real phone yet). Pick any: each works on its own. They are made for manual play: most only show information, and the
buttons that can send something to the game (Claim, joining from the Battle Panel, Loot and "Loot these N" on guild
dungeon floors, and the 1000-stamina attack) do it only when you tap them. The 1000-stamina attack (World Breaker Slash) appears next to the 200 one, on wave
pages through the Active Wave Suite or Mobile Interface and on battle pages through the Battle Panel Suite or Mobile
Interface. One tap spends 1000 stamina per monster. Nothing plays, attacks or loots by itself.

## Install

- **Computer:** install Tampermonkey in your browser, open a link below, and press Install. In Chrome or Edge, also turn on
  "Allow user scripts" (or developer mode) for Tampermonkey in the browser's extension settings, or nothing will run.
- **iPhone:** install the Stay app and turn it on in Settings → Apps → Safari → Extensions. Then in Stay tap **+**, choose install from link, and paste a link from below. (Opening
  the link in Safari only shows a tiny "Install?" checkbox, and Discord's built-in browser does nothing.)

Good start: Mobile Interface on a phone, Desktop Compact on a computer, then any of the others. Updates come by themselves
from the same link.

| Piece | Version | Runs on | Install |
| --- | --- | --- | --- |
| Veyra - Mobile Interface | 0.5.1 | phones only (iPhone or Android) | [veyra-mobile-interface.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-mobile-interface.user.js) |
| Veyra - Desktop Compact | 0.2.11 | computer only | [veyra-desktop-compact.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-desktop-compact.user.js) |
| Veyra - Active Wave Suite | 0.12.0 | computer + phone | [veyra-active-wave-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-active-wave-suite.user.js) |
| Veyra - Battle Panel Suite | 0.6.0 | computer + phone | [veyra-battle-panel-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-battle-panel-suite.user.js) |
| Veyra \| Guild Dungeon Suite | 0.8.1 | computer + phone | [veyra-guild-dungeon-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-guild-dungeon-suite.user.js) |
| Veyra - Expedition Suite | 0.3.0 | computer + phone | [veyra-expedition-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js) |
| Veyra - Completionist Tracker | 0.1.2 | computer only | [veyra-completionist-tracker.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-completionist-tracker.user.js) |

## What each one does

**Veyra - Mobile Interface**: Phone layout for the whole game, portrait and landscape: compact rows, small pictures, a slim bottom bar (menu, back, quick sets, potions, chat) and short battle, wave, dungeon, expedition and PvP pages. Adds a 1000-stamina button on wave and battle pages, extra ☰ menu links and a Max button at the Merchant. Install on phones only.

**Veyra - Desktop Compact**: The computer counterpart of the Mobile Interface: items, rewards, shops, pets and expeditions as short rows with small pictures, smaller home page tiles, extra ☰ menu links and a Max button at the Merchant. Wave pages keep the game's own layout. Sends nothing to the game.

**Veyra - Active Wave Suite**: Wave pages: your damage, expected EXP, loot thresholds and expiry timers on the cards, the EXP total for Loot X, one-tap Claim on dead monsters with a popup of what you got, and a 1000-stamina button in Wave Multi Targets.

**Veyra - Battle Panel Suite**: Wave and guild dungeon battles: a panel with the previous, current and next monster, filters by monster type, HP or timers and loot previews. Tap a card to join and open that battle. Adds a 1000-stamina button to battles that stop at 200.

**Veyra | Guild Dungeon Suite**: Guild dungeon floors: monsters as picture cards, grouped into In Combat, Available to Join, Loot Available and Dead, with your damage, expected EXP and loot thresholds. Pick a monster or a target item to see what is worth joining. Loot one monster, or exactly the ones shown with "Loot these N"; the expected EXP is shown first. Discord contact: Onponmon.

**Veyra - Expedition Suite**: Dragon Realm expeditions: how many of each requested item you own on the Guild Commission Forge, enemy role colours and area / lethal attack warnings on the battle board, icons for statuses such as poison, burn and shield, and at the end of a run one list of everything you gained. Sends nothing to the game.

**Veyra - Completionist Tracker**: One movable panel with your achievements, Dragon Realm quests and collections. Shows on Grakthar, Olympus and Dragon Realm wave pages, and on Dragon Realm maps and battles. Only reads; sends nothing to the game.

Remove older copies of the same script when you install these (two copies side by side can clash).
