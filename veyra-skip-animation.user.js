// ==UserScript==
// @name         Veyra - Skip Animation
// @namespace    veyra-local-tools
// @version      0.1.0
// @updateURL    https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-skip-animation.user.js
// @downloadURL  https://raw.githubusercontent.com/Onponmon/veyra-userscripts/main/veyra-skip-animation.user.js
// @author       Onponmon
// @description  Winter event: a "Skip animation" button while the prize carousel spins. A tap shows the rewards at once. The prizes are already decided when the wheel starts; nothing is sent or changed.
// @match        https://demonicscans.org/event_page.php*
// @match        https://www.demonicscans.org/event_page.php*
// @match        https://veyragame.com/event_page.php*
// @match        https://www.veyragame.com/event_page.php*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==
/*
 * 0.1.0 (2026-12-23) First version: the button from the Mobile Interface 0.4.25 / Desktop Compact on its own, for computer
 *   and phone. If one of those two shows its own button, this one stays hidden.
 */

(() => {
    'use strict';

    const VERSION = '0.1.0';
    const ID = 'vsa-skip';
    const box = document.getElementById('content');
    if (!box || !document.getElementById('popup') || document.documentElement.dataset.vsa) return;
    document.documentElement.dataset.vsa = VERSION;

    // The game asks its server first and only then spins the wheel to the prizes it got back, with waits made by its own
    // `new Promise(r => setTimeout(r, n))`. A tap makes those waits end at once until #content is no longer aria-busy, then
    // setTimeout is the page's own again.
    // Runs from a <script> element, so it also works where a manager isolates scripts from the page.
    function skipInPage() {
        const box = document.getElementById('content'), own = window.setTimeout;
        if (!box || box.getAttribute('aria-busy') !== 'true') return;
        // The game's waits pass a promise's own resolve function (native code); every other timer keeps its time.
        const quick = function (fn, ms, ...rest) {
            if (typeof fn === 'function' && ms <= 1000 && !rest.length && /\{\s*\[native code\]\s*\}\s*$/.test(Function.prototype.toString.call(fn))) {
                queueMicrotask(fn);
                return 0;
            }
            return own.call(window, fn, ms, ...rest);
        };
        window.setTimeout = quick;
        const seen = new MutationObserver(() => {
            if (box.getAttribute('aria-busy') === 'true') return;
            seen.disconnect();
            if (window.setTimeout === quick) window.setTimeout = own;
        });
        seen.observe(box, { attributes: true, attributeFilter: ['aria-busy'] });
    }

    const style = document.createElement('style');
    style.textContent = `
#${ID}{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;min-height:44px;padding:10px 22px;
border:1px solid #ffdc93;border-radius:22px;background:#132b45;color:#ffdb91;font:bold 14px/1.2 "Trebuchet MS",Verdana,sans-serif;box-shadow:0 4px 18px #000a;cursor:pointer;}
#${ID}[disabled]{opacity:.6;}
/* The Mobile Interface or Desktop Compact shows the same button: one is enough. */
body:has(#vmi-skip, #vdc-skip) #${ID}{display:none;}`;
    document.head.appendChild(style);

    // The button is there only while a spin runs: #content aria-busy and .prize.active moving.
    let btn = null;
    new MutationObserver(list => {
        if (box.getAttribute('aria-busy') !== 'true') { btn?.remove(); btn = null; return; }
        if (btn || !list.some(m => m.target.matches('.prize.active'))) return;
        btn = document.createElement('button');
        btn.id = ID;
        btn.type = 'button';
        btn.textContent = 'Skip animation';
        btn.addEventListener('click', e => {
            e.stopPropagation();
            e.currentTarget.disabled = true;
            const s = document.createElement('script');
            s.textContent = `(${skipInPage})()`;
            document.head.appendChild(s);
            s.remove();
        });
        document.body.appendChild(btn);
    }).observe(box, { attributes: true, subtree: true, attributeFilter: ['class', 'aria-busy'] });
})();
