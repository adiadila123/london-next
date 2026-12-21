/* ============================================================================
   story.js — the layer on top of scrub-engine.js
   ----------------------------------------------------------------------------
   scrub-engine.js owns the footage and which section is active. This file
   adds what makes it read as a story rather than a slideshow:

   - a clock in the top bar that runs from pre-dawn to late evening as you
     scroll, so the day has a direction
   - a thin progress rail
   - letterbox bars that open once you leave the opening shot
   - a pointer-driven 3D camera: the scene stage tilts a few degrees in
     perspective and the copy floats on a separate depth plane

   Everything is derived from window.scrollY on every frame; there is no
   state to fall out of sync with programmatic or keyboard scrolling.
   ========================================================================= */

import { onLoad } from './on-load';

export function initStory() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || document.documentElement.classList.contains('motion-off');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const clockEl = document.getElementById('clock-time');
    const railFill = document.getElementById('rail-fill');
    const scrollContainer = document.querySelector('.scroll-container');
    const stage = document.querySelector('.scene-stage');
    const loaderBar = document.getElementById('loader-bar');
    const loaderText = document.getElementById('loader-text');

    // The clock runs chapter by chapter: each section's data-time is the
    // moment its kicker names, and the clock reaches the next chapter's time
    // exactly as that chapter takes over. Scene widths mirror the engine's
    // (data-scroll viewport heights each), so the two never disagree.
    const DAY_END = 22 * 60 + 30;
    const toMin = t => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };
    const chapters = Array.from(document.querySelectorAll('.section')).map(sec => ({
        time: toMin(sec.dataset.time),
        width: parseFloat(sec.dataset.scroll) || 1.6,
    }));
    function clockAt(y, vh) {
        let start = 0;
        for (let i = 0; i < chapters.length; i++) {
            const end = start + chapters[i].width * vh;
            const next = i + 1 < chapters.length ? chapters[i + 1].time : DAY_END;
            if (y < end || i === chapters.length - 1) {
                return chapters[i].time + (next - chapters[i].time) * clamp((y - start) / (end - start));
            }
            start = end;
        }
        return DAY_END;
    }

    /* -------------------------------------------------------- mobile menu -- */
    const menuBtn = document.getElementById('menuBtn');
    const setMenu = open => {
        document.body.classList.toggle('menu-open', open);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    };
    if (menuBtn) {
        menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
        document.querySelectorAll('.navbar-pill .nav-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    }

    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const pad = n => String(n).padStart(2, '0');

    /* ------------------------------------------------------------ loader -- */
    // The engine drops the loader as soon as the first poster arrives. Give
    // that short wait a visible progress line rather than a spinner.
    const firstPoster = document.querySelector('.scene__still');
    let fake = 0;
    const loaderTimer = setInterval(() => {
        fake = Math.min(fake + (100 - fake) * 0.18, 96);
        if (firstPoster && firstPoster.complete) fake = 100;
        if (loaderBar) loaderBar.style.transform = `scaleX(${fake / 100})`;
        if (loaderText) loaderText.textContent = `Loading ${Math.round(fake)}%`;
        if (fake >= 100) clearInterval(loaderTimer);
    }, 80);

    /* ------------------------------------------------------------ pointer -- */
    let px = 0, py = 0;     // target, -1..1
    let cx = 0, cy = 0;     // eased
    if (finePointer && !reduceMotion) {
        window.addEventListener('pointermove', e => {
            px = (e.clientX / window.innerWidth) * 2 - 1;
            py = (e.clientY / window.innerHeight) * 2 - 1;
        }, { passive: true });
        document.addEventListener('pointerleave', () => { px = 0; py = 0; });
    }

    /* -------------------------------------------------------------- frame -- */
    let lastMinute = -1;

    function frame() {
        const y = window.scrollY || window.pageYOffset;
        const vh = window.innerHeight;
        const max = Math.max(1, (scrollContainer ? scrollContainer.offsetHeight : document.body.scrollHeight) - vh);
        const p = clamp(y / max);

        // Clock — rounded to five minutes so it ticks like a departure board
        // rather than spinning.
        const minutes = Math.round(clockAt(y, vh) / 5) * 5;
        if (minutes !== lastMinute && clockEl) {
            lastMinute = minutes;
            clockEl.textContent = `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
        }

        if (railFill) railFill.style.transform = `scaleX(${p.toFixed(4)})`;


        // 3D camera. A slow drift even without a pointer so the frame breathes.
        if (!reduceMotion) {
            const t = performance.now() / 1000;
            cx += (px - cx) * 0.06;
            cy += (py - cy) * 0.06;
            const rx = (-cy * 2.2 + Math.sin(t * 0.21) * 0.4).toFixed(3);
            const ry = (cx * 3.2 + Math.cos(t * 0.17) * 0.5).toFixed(3);
            if (stage) {
                stage.style.transform =
                    `perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.08)`;
            }
            const root = document.documentElement.style;
            root.setProperty('--copy-x', (cx * -14).toFixed(2) + 'px');
            root.setProperty('--copy-y', (cy * -10).toFixed(2) + 'px');
            root.setProperty('--copy-ry', (cx * -4).toFixed(2) + 'deg');
            root.setProperty('--copy-rx', (cy * 3).toFixed(2) + 'deg');
        }

        requestAnimationFrame(frame);
    }

    if (stage && !reduceMotion) {
        stage.style.transformOrigin = '50% 50%';
        stage.style.willChange = 'transform';
    }
    requestAnimationFrame(frame);
}
