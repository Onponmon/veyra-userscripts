# Veyra userscripts

Eight optional add-ons for the browser game Veyra (demonicscans.org / veyragame.com), for computer (Tampermonkey) and
phone (iPhone: Stay; Android: a browser with Tampermonkey, such as Firefox, not tried on a real phone yet). Pick any: each works on its own. They are made for manual play: most only show information, and the
buttons that can send something to the game (Claim, joining from the Battle Panel, Collect Loot, and the 1000-stamina
attack) do it only when you tap them. The 1000-stamina attack (World Breaker Slash) appears next to the 200 one, on wave
pages through the Active Wave Suite or Mobile Interface and on battle pages through the Battle Panel Suite or Mobile
Interface. One tap spends 1000 stamina per monster. Nothing plays, attacks or acts in the background.

To install, open a link below with Tampermonkey or Stay installed. Updates come by themselves from the same link.

| Piece | Version | Runs on | Install |
| --- | --- | --- | --- |
| Veyra - Mobile Interface | 0.4.29 | phones only (iPhone or Android) | [veyra-mobile-interface.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-mobile-interface.user.js) |
| Veyra - Desktop Compact | 0.2.4 | computer only | [veyra-desktop-compact.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-desktop-compact.user.js) |
| Veyra - Skip Animation | 0.1.0 | computer + iPhone | [veyra-skip-animation.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-skip-animation.user.js) |
| Veyra - Active Wave Suite | 0.12.0 | computer + iPhone | [veyra-active-wave-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-active-wave-suite.user.js) |
| Veyra - Battle Panel Suite | 0.6.0 | computer + iPhone | [veyra-battle-panel-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-battle-panel-suite.user.js) |
| Veyra \| Guild Dungeon Suite | 0.4.5 | computer + iPhone | [veyra-guild-dungeon-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-guild-dungeon-suite.user.js) |
| Veyra - Expedition Suite | 0.2.1 | computer + iPhone | [veyra-expedition-suite.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-expedition-suite.user.js) |
| Veyra - Completionist Tracker | 0.1.2 | computer only | [veyra-completionist-tracker.user.js](https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-completionist-tracker.user.js) |

## What each one does

**Veyra - Mobile Interface**: Phone layout for Veyra (iPhone and Android phones, portrait and landscape). Inventory, pets, shops, PvP, leaderboards and the other pages: compact rows and small pictures. Every page: swipeable top-bar stats, a…

**Veyra - Desktop Compact**: Computer layout for Veyra, borrowed from the Mobile Interface: items, rewards, shops, pets, expeditions and the other lists as short rows with small pictures; smaller tiles on the home page. Winter event: a "Skip…

**Veyra - Skip Animation**: Winter event: a "Skip animation" button while the prize carousel spins. A tap shows the rewards at once. The prizes are already decided when the wheel starts; nothing is sent or changed.

**Veyra - Active Wave Suite**: MY DMG, expected EXP, loot thresholds, expiry timers and Loot X EXP total for active_wave.php, plus one-tap Claim on graveyard cards with a Loot Gained popup (Close & refresh) and a 1000-stamina button in Wave Multi…

**Veyra - Battle Panel Suite**: Adds a World Breaker Slash (1000 stamina) button to battles that stop at 200. A panel on every wave and guild dungeon battle for viewing and joining the other monsters in the area: previous / current / next encounter…

**Veyra | Guild Dungeon Suite**: Damage/EXP tracker, manual loot, Monster Navigator and Targeted Loot. Discord contact: Onponmon.

**Veyra - Expedition Suite**: Dragon Realm expeditions, desktop and phone. Item Count labels: on the Guild Commission Forge, how many of each requested item you own, whether you have enough, and how many you'd have left. Class Color Banners: on…

**Veyra - Completionist Tracker**: Read-only achievements, Dragon Realm quests and inventory-based collections in one panel.

Remove older copies of the same script when you install these (two copies side by side can clash).
