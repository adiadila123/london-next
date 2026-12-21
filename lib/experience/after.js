/* ============================================================================
   after.js — the four set pieces below the film
   ----------------------------------------------------------------------------
   Native scroll throughout: nothing listens to the wheel, nothing changes
   scroll speed or snaps. Each pinned piece reads how far you are through its
   own section (0..1) and turns that into one idea:

     sky      progress is the time of day: page colour, sun on a dial,
              the hour's frame in the porthole
     thames   progress draws the river; landmarks surface as the line
              reaches them and opens its card
     sheet    progress slides a film strip; the frame in the gate develops

   Simple mode (prefers-reduced-motion, or the page's Motion toggle): every
   change is a cut instead of a transition, the contact sheet becomes a
   plain grid, and nothing moves unless you scroll.
   ========================================================================= */

import { onLoad } from './on-load';

export function initAfter() {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || root.classList.contains('motion-off');
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const fmt = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
    const progress = el => {
        const r = el.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    const finePointerAll = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };

    /* ------------------------------------------------------- motion toggle -- */
    // The film engine reads its mode once at start-up, so switching reloads;
    // the browser restores the scroll position.
    document.querySelectorAll('[data-motion-toggle]').forEach(btn => {
        const on = !root.classList.contains('motion-off');
        btn.setAttribute('aria-pressed', String(on));
        btn.querySelector('.motion-toggle__state').textContent = on ? 'On' : 'Off';
        btn.addEventListener('click', () => {
            try {
                localStorage.setItem('motion', on ? 'off' : 'on');
                sessionStorage.setItem('motion-y', String(window.scrollY));
            } catch (e) {}
            location.reload();
        });
    });
    // Back from a Motion switch: return to where the reader was.
    try {
        const y = sessionStorage.getItem('motion-y');
        if (y !== null) {
            sessionStorage.removeItem('motion-y');
            onLoad(() => window.scrollTo(0, Number(y)));
        }
    } catch (e) {}

    /* ---------------------------------------------------------- logo → top -- */
    const logo = document.getElementById('logoLink');
    if (logo) {
        logo.addEventListener('click', e => {
            e.preventDefault();
            document.body.classList.remove('menu-open');
            document.querySelectorAll('.navbar-pill .nav-link')
                .forEach((l, i) => l.classList.toggle('active', i === 0));
            window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
            if (history.replaceState) history.replaceState(null, '', location.pathname);
        });
    }

    /* ------------------------------------------------- "after the film" menu -- */
    const more = document.getElementById('more');
    const moreBtn = document.getElementById('moreBtn');
    const moreLinks = more ? Array.from(more.querySelectorAll('.more__link')) : [];
    const setMore = open => {
        if (!more) return;
        more.classList.toggle('is-open', open);
        moreBtn.setAttribute('aria-expanded', String(open));
    };
    if (more) {
        moreBtn.addEventListener('click', e => {
            e.stopPropagation();
            const open = !more.classList.contains('is-open');
            setMore(open);
            if (open && e.detail === 0) moreLinks[0].focus();   // opened from the keyboard
        });
        document.addEventListener('click', e => { if (!more.contains(e.target)) setMore(false); });
        document.addEventListener('keydown', e => {
            if (!more.classList.contains('is-open')) return;
            if (e.key === 'Escape') { setMore(false); moreBtn.focus(); }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const i = moreLinks.indexOf(document.activeElement);
                const n = moreLinks.length;
                moreLinks[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n].focus();
            }
        });
        more.addEventListener('focusout', e => { if (!more.contains(e.relatedTarget)) setMore(false); });
        moreLinks.forEach(link => link.addEventListener('click', e => {
            const target = document.getElementById(link.getAttribute('href').slice(1));
            if (!target) return;
            e.preventDefault();
            setMore(false);
            document.body.classList.remove('menu-open');
            const menuBtnEl = document.getElementById('menuBtn');
            if (menuBtnEl) menuBtnEl.setAttribute('aria-expanded', 'false');
            const top = target.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
            if (history.replaceState) history.replaceState(null, '', '#' + target.id);
        }));
    }
    // Which after-the-film section is on screen: lights its menu item.
    const moreTargets = moreLinks.map(l => document.getElementById(l.getAttribute('href').slice(1)));
    let moreActive = -2;
    function updateMoreActive() {
        if (!more) return;
        const mid = window.innerHeight * 0.5;
        let idx = -1;
        moreTargets.forEach((t, i) => {
            if (!t) return;
            const r = t.getBoundingClientRect();
            if (r.top <= mid && r.bottom > mid) idx = i;
        });
        if (idx === moreActive) return;
        moreActive = idx;
        moreLinks.forEach((l, i) => {
            l.classList.toggle('is-current', i === idx);
            if (i === idx) l.setAttribute('aria-current', 'location'); else l.removeAttribute('aria-current');
        });
        more.classList.toggle('is-current', idx >= 0);
        // Past the film, no chapter is current.
        if (idx >= 0) document.querySelectorAll('.navbar-pill .nav-link').forEach(l => l.classList.remove('active'));
    }

    /* ----------------------------------------------------------- interlude -- */
    const wordsEl = document.querySelector('[data-words]');
    let words = [];
    if (wordsEl) {
        const text = wordsEl.textContent.trim().replace(/\s+/g, ' ');
        wordsEl.setAttribute('aria-label', text);
        wordsEl.textContent = '';
        words = text.split(' ').map((w, i, arr) => {
            const span = document.createElement('span');
            span.className = 'w';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = w;
            wordsEl.appendChild(span);
            if (i < arr.length - 1) wordsEl.appendChild(document.createTextNode(' '));
            return span;
        });
    }
    function updateWords() {
        if (!words.length) return;
        const r = wordsEl.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.35));
        const n = Math.round(p * words.length);
        for (let i = 0; i < words.length; i++) words[i].classList.toggle('is-lit', i < n);
    }

    /* ----------------------------------------------------------- sky clock -- */
    // Sky colours sampled from the footage, keyed by minute of the day.
    const SKY = [
        { m: toMin('05:00'), top: [11, 24, 48],   bot: [44, 52, 78],    sun: [240, 196, 150] },
        { m: toMin('06:40'), top: [92, 108, 140], bot: [226, 178, 132], sun: [255, 214, 150] },
        { m: toMin('10:00'), top: [126, 160, 196], bot: [226, 222, 210], sun: [255, 244, 214] },
        { m: toMin('13:00'), top: [150, 184, 214], bot: [238, 232, 220], sun: [255, 250, 230] },
        { m: toMin('17:30'), top: [176, 140, 96],  bot: [240, 196, 130], sun: [255, 196, 110] },
        { m: toMin('20:45'), top: [40, 62, 108],   bot: [196, 124, 92],  sun: [240, 140, 90] },
        { m: toMin('21:45'), top: [12, 28, 58],    bot: [34, 54, 96],    sun: [250, 220, 160] },
        { m: toMin('23:00'), top: [6, 12, 26],     bot: [14, 24, 46],    sun: [250, 220, 160] },
    ];
    const rgb = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
    const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
    function skyAt(min) {
        let i = 0;
        while (i < SKY.length - 2 && min > SKY[i + 1].m) i++;
        const a = SKY[i], b = SKY[i + 1];
        const t = clamp((min - a.m) / (b.m - a.m));
        return { top: mix(a.top, b.top, t), bot: mix(a.bot, b.bot, t), sun: mix(a.sun, b.sun, t) };
    }
    const lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

    const sky = document.getElementById('sky');
    const skyPin = sky && sky.querySelector('.sky__pin');
    const skyNum = document.getElementById('sky-numerals');
    const skyHours = Array.from(document.querySelectorAll('#sky-hours li'));
    const skyImgs = Array.from(document.querySelectorAll('.porthole__img'));
    const sun = document.getElementById('dial-sun');
    const ticksG = document.getElementById('dial-ticks');
    const hourMins = skyHours.map(li => toMin(li.dataset.at));
    let skyLight = false;

    const dialPoint = (min, r) => {
        const a = (min / 1440) * Math.PI * 2 + Math.PI / 2;   // midnight at the bottom, noon at the top
        return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
    };
    if (ticksG) {
        const ns = 'http://www.w3.org/2000/svg';
        for (let h = 0; h < 24; h++) {
            const major = h % 6 === 0;
            const [x1, y1] = dialPoint(h * 60, 188);
            const [x2, y2] = dialPoint(h * 60, major ? 172 : 180);
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', x1); line.setAttribute('y1', y1);
            line.setAttribute('x2', x2); line.setAttribute('y2', y2);
            if (major) line.setAttribute('class', 'major');
            ticksG.appendChild(line);
            if (major) {
                const [tx, ty] = dialPoint(h * 60, 208);
                const text = document.createElementNS(ns, 'text');
                text.setAttribute('x', tx); text.setAttribute('y', ty);
                text.textContent = String(h).padStart(2, '0');
                ticksG.appendChild(text);
            }
        }
    }

    let skyIndex = -1;
    function updateSky() {
        if (!sky || !inView(sky)) return;
        // Every listed hour gets an equal share of the scroll, however far
        // apart the hours are, so 21:10 and 21:45 both get their moment.
        const p = progress(sky);
        const segs = hourMins.length;
        const f = p * segs;
        const k = Math.min(segs - 1, Math.floor(f));
        const next = k + 1 < segs ? hourMins[k + 1] : toMin('23:00');
        const minutes = lerp(hourMins[k], next, f - k);

        const c = skyAt(minutes);
        skyPin.style.setProperty('--sky-top', rgb(c.top));
        skyPin.style.setProperty('--sky-bottom', rgb(c.bot));
        skyPin.style.setProperty('--sun', rgb(c.sun));
        skyLight = lum(mix(c.top, c.bot, 0.55)) > 0.52;
        skyPin.style.setProperty('--sky-ink', skyLight ? 'var(--paper-ink)' : 'var(--ink)');

        if (skyNum) skyNum.textContent = fmt(Math.round(minutes / 5) * 5);
        if (sun) {
            const [x, y] = dialPoint(minutes, 188);
            sun.setAttribute('cx', x.toFixed(1));
            sun.setAttribute('cy', y.toFixed(1));
        }
        if (k !== skyIndex) {
            skyIndex = k;
            skyHours.forEach((li, i) => li.classList.toggle('is-on', i === k));
            skyImgs.forEach(img => img.classList.toggle('is-on', Number(img.dataset.hour) === k));
        }
    }

    /* ---------------------------------------------------------- the Thames -- */
    const thames = document.getElementById('thames');
    const thamesPin = thames && thames.querySelector('.thames__pin');
    const riverSvg = thames && thames.querySelector('.river');
    const line = document.getElementById('river-line');
    const marksG = document.getElementById('river-marks');
    const landmarks = Array.from(document.querySelectorAll('#landmarks li'));
    const walkMin = document.getElementById('walk-min');
    const lineLen = line ? line.getTotalLength() : 0;
    let marks = [];

    if (line) {
        line.style.strokeDasharray = lineLen;
        line.style.strokeDashoffset = lineLen;
        const ns = 'http://www.w3.org/2000/svg';
        marks = landmarks.map(li => {
            const small = document.createElement('small');
            small.textContent = li.dataset.min === '0' ? 'Start' : `${li.dataset.min} min`;
            li.appendChild(small);
            const pt = line.getPointAtLength(lineLen * parseFloat(li.dataset.at));
            const g = document.createElementNS(ns, 'g');
            g.setAttribute('class', 'mark');
            const c = document.createElementNS(ns, 'circle');
            c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', 7);
            g.appendChild(c);
            marksG.appendChild(g);
            return { li, g, pt, at: parseFloat(li.dataset.at), min: Number(li.dataset.min) };
        });
    }
    // Labels are HTML (crisp type, wrapping); place them over the SVG points.
    function placeLandmarks() {
        if (!riverSvg || !thamesPin) return;
        const ctm = riverSvg.getScreenCTM();
        const pin = thamesPin.getBoundingClientRect();
        if (!ctm) return;
        marks.forEach(m => {
            const p = riverSvg.createSVGPoint();
            p.x = m.pt.x; p.y = m.pt.y;
            const s = p.matrixTransform(ctm);
            // Placed by its top-left corner (no CSS transform on the label, so
            // its card can be position:fixed on phones). Kept inside the screen.
            const w = m.li.offsetWidth, h = m.li.offsetHeight;
            const x = clamp(s.x - pin.left - w / 2, 12, pin.width - w - 12);
            const y = m.li.dataset.side === 'below' ? s.y - pin.top + 22 : s.y - pin.top - h - 22;
            m.li.style.left = x + 'px';
            m.li.style.top = y + 'px';
        });
    }

    function updateThames() {
        if (!thames || !line) return;
        // Cards belong to the pinned river only. On phones they are fixed to
        // the bottom of the screen, so close them as soon as the river is not
        // the thing filling the screen, or they'd float over other sections.
        const tr = thames.getBoundingClientRect();
        const pinned = tr.top <= 1 && tr.bottom >= window.innerHeight - 1;
        if (!pinned && openTip) { hoverLock = false; closeTip(); }
        if (!inView(thames)) return;
        const p = progress(thames);
        const d = clamp(p / 0.8);
        line.style.strokeDashoffset = (lineLen * (1 - d)).toFixed(1);

        let walked = 0;
        marks.forEach((m, i) => {
            const on = d >= m.at - 0.005;
            m.li.classList.toggle('is-on', on);
            m.g.classList.toggle('is-on', on);
            if (on) {
                const n = marks[i + 1];
                walked = n ? lerp(m.min, n.min, clamp((d - m.at) / (n.at - m.at))) : m.min;
            }
        });
        if (walkMin) walkMin.textContent = Math.round(walked);

        // The line opens each point's card as it reaches it; the previous
        // one closes. Hovering a point takes over until the pointer leaves.
        let reached = -1;
        marks.forEach((m, i) => { if (d >= m.at - 0.005) reached = i; });
        if (!hoverLock && pinned) {
            if (reached < 0) closeTip();
            else if (openTip !== marks[reached].li) openTipFor(marks[reached].li);
        }

        if (openTip && !openTip.classList.contains('is-on')) closeTip();
    }

    /* ---------------------------------------------- landmark tooltips -- */
    // Hover or keyboard focus opens a point's card; on touch, a tap toggles
    // it. The card flips above/below to stay clear of the bar and the screen
    // edge, and slides sideways rather than leave the viewport.
    const sheetTips = window.matchMedia('(max-width: 850px)');
    let openTip = null;
    let hoverLock = false;
    let openedAt = 0;   // a tap fires focus, then click: don't let the click undo the focus
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function closeTip() {
        if (!openTip) return;
        openTip.classList.remove('tip-open', 'tip-flip');
        openTip.querySelector('.lm').setAttribute('aria-expanded', 'false');
        openTip = null;
        if (thamesPin) thamesPin.classList.remove('has-tip');
    }
    function openTipFor(li) {
        if (openTip === li) return;
        closeTip();
        if (!li.classList.contains('is-on')) return;
        openTip = li;
        openedAt = performance.now();
        if (thamesPin) thamesPin.classList.add('has-tip');
        const tip = li.querySelector('.lm-tip');
        li.querySelector('.lm').setAttribute('aria-expanded', 'true');
        tip.style.setProperty('--shift', '0px');
        tip.style.setProperty('--shift-y', '0px');
        li.classList.add('tip-open');

        if (sheetTips.matches) return;     // phones: the card is a fixed bottom sheet
        const bar = topbar ? topbar.offsetHeight : 0;
        const pad = 12;
        let r = tip.getBoundingClientRect();
        if (r.top < bar + pad || r.bottom > window.innerHeight - pad) {
            li.classList.add('tip-flip');
            r = tip.getBoundingClientRect();
            if (r.top < bar + pad || r.bottom > window.innerHeight - pad) li.classList.remove('tip-flip');
        }
        r = tip.getBoundingClientRect();
        let shift = 0;
        if (r.left < pad) shift = pad - r.left;
        else if (r.right > window.innerWidth - pad) shift = window.innerWidth - pad - r.right;
        // Last resort on short screens: slide the card vertically into view.
        let shiftY = 0;
        if (r.top < bar + pad) shiftY = bar + pad - r.top;
        else if (r.bottom > window.innerHeight - pad) shiftY = window.innerHeight - pad - r.bottom;
        tip.style.setProperty('--shift', shift.toFixed(0) + 'px');
        tip.style.setProperty('--shift-y', shiftY.toFixed(0) + 'px');
    }
    landmarks.forEach(li => {
        const btn = li.querySelector('.lm');
        if (!btn) return;
        if (finePointer) {
            li.addEventListener('mouseenter', () => { hoverLock = true; openTipFor(li); });
            li.addEventListener('mouseleave', () => {
                hoverLock = false;
                if (document.activeElement !== btn) closeTip();
                onScroll();                    // hand back to the scroll-driven card
            });
        }
        btn.addEventListener('focus', () => openTipFor(li));
        btn.addEventListener('blur', () => { if (!finePointer || !li.matches(':hover')) closeTip(); });
        btn.addEventListener('click', e => {
            e.stopPropagation();
            if (openTip === li && !finePointer && performance.now() - openedAt > 350) closeTip();
            else openTipFor(li);
        });
    });
    // On touch, tapping the open card dismisses it; anywhere else does too.
    document.addEventListener('click', e => {
        if (!openTip) return;
        if (!openTip.contains(e.target)) closeTip();
        else if (!finePointer && e.target.closest('.lm-tip')) closeTip();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTip(); });

    /* ------------------------------------------------------- contact sheet -- */
    const sheet = document.getElementById('frames');
    const strip = document.getElementById('strip');
    const cells = strip ? Array.from(strip.querySelectorAll('.cell')) : [];
    const sheetN = document.getElementById('sheet-n');
    const sheetTotal = document.getElementById('sheet-total');
    if (sheetTotal) sheetTotal.textContent = String(cells.length).padStart(2, '0');
    // The screen: one full-bleed copy of every frame, stacked; the frame in
    // the gate is the one projected.
    const screen = document.getElementById('screen');
    const sheetTc = document.getElementById('sheet-tc');
    const sheetCap = document.getElementById('sheet-cap');
    const shots = cells.map(c => {
        const src = c.querySelector('img');
        const img = document.createElement('img');
        img.src = src.getAttribute('src'); img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
        if (screen) screen.appendChild(img);
        return img;
    });
    const captions = cells.map(c => {
        const fc = c.querySelector('figcaption');
        const tc = fc.querySelector('b').textContent;
        return { tc, name: fc.textContent.replace(tc, '').trim() };
    });
    let centres = [];
    function measureStrip() {
        centres = cells.map(c => c.offsetLeft + c.offsetWidth / 2);
    }
    let devIndex = -1;
    function updateSheet() {
        if (reduce || !sheet || !cells.length || !inView(sheet)) return;
        const p = progress(sheet);
        const vw = window.innerWidth;
        const first = centres[0], last = centres[centres.length - 1];
        const x = -(lerp(first, last, p) - vw / 2);
        strip.style.setProperty('--strip-x', x.toFixed(1) + 'px');
        const f = p * (cells.length - 1);
        const i = Math.round(f);
        // Each projected frame drifts slowly while it holds the gate.
        if (screen) screen.style.setProperty('--kb', (f - i + 0.5).toFixed(3));
        if (i !== devIndex) {
            devIndex = i;
            cells.forEach((c, k) => c.classList.toggle('is-dev', k === i));
            shots.forEach((im, k) => im.classList.toggle('is-on', k === i));
            if (sheetN) sheetN.textContent = String(i + 1).padStart(2, '0');
            if (sheetTc) sheetTc.textContent = captions[i].tc;
            if (sheetCap) sheetCap.textContent = captions[i].name;
            const now = sheetCap && sheetCap.parentElement;
            if (now) { now.classList.remove('is-cut'); void now.offsetWidth; now.classList.add('is-cut'); }
        }
    }
    if (reduce) root.classList.add('simple-sheet');

    /* ------------------------------------------------------------------ red -- */
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const red = document.getElementById('red');
    const redPin = red && red.querySelector('.red__pin');
    const redYears = red ? Array.from(red.querySelectorAll('.red__years li')) : [];
    if (reduce) root.classList.add('simple-pieces');
    function updateRed() {
        if (!red || !inView(red)) return;
        const p = progress(red);
        redPin.classList.toggle('is-b', p > 0.14);
        redPin.style.setProperty('--red-hold', reduce ? (p > 0.22 ? 1 : 0) : smooth((p - 0.2) / 0.2).toFixed(3));
        redPin.style.setProperty('--red-flood', smooth((p - 0.46) / 0.26).toFixed(4));
        redYears.forEach((li, i) => li.classList.toggle('is-on', p > 0.74 + i * 0.06));
    }

    /* ------------------------------------------------------------ lamplight -- */
    const lamp = document.getElementById('lamplight');
    const lampPin = lamp && lamp.querySelector('.lamp__pin');
    const lampN = document.getElementById('lamp-n');
    let lampPointer = null;
    if (lampPin && finePointerAll && !reduce) {
        lampPin.addEventListener('pointermove', e => {
            const r = lampPin.getBoundingClientRect();
            lampPointer = [e.clientX - r.left, e.clientY - r.top];
            onScroll();
        });
        lampPin.addEventListener('pointerleave', () => { lampPointer = null; onScroll(); });
    }
    function updateLamp() {
        if (!lamp || !inView(lamp)) return;
        const p = progress(lamp);
        const radius = reduce ? 200 : lerp(13, 175, smooth((p - 0.25) / 0.6));
        lampPin.style.setProperty('--lr', radius.toFixed(2) + 'vmax');
        if (lampPointer) {
            lampPin.style.setProperty('--lx', lampPointer[0].toFixed(0) + 'px');
            lampPin.style.setProperty('--ly', lampPointer[1].toFixed(0) + 'px');
        } else {
            // No pointer (touch, or mouse outside): the lamp walks the street.
            lampPin.style.setProperty('--lx', (28 + 44 * p).toFixed(1) + '%');
            lampPin.style.setProperty('--ly', '42%');
        }
        if (lampN) lampN.textContent = Math.round(1500 * smooth(p / 0.55)).toLocaleString('en-GB');
        updateLampExit();
    }

    // Parallax hand-off to the contact sheet: once the pin lets go, the street
    // falls behind at a fraction of scroll speed and dims while the sheet
    // slides up over it.
    function updateLampExit() {
        if (reduce) return;
        const vh = window.innerHeight;
        const e = clamp((vh - lamp.getBoundingClientRect().bottom) / vh);
        lampPin.style.setProperty('--lamp-exit', e.toFixed(4));
        lampPin.style.transform = e > 0 ? `translate3d(0, ${(e * vh * 0.6).toFixed(1)}px, 0)` : '';
    }

    /* --------------------------------------------------------------- portal -- */
    const portal = document.getElementById('portal');
    const portalPin = portal && portal.querySelector('.portal__pin');
    const portalWord = portal && portal.querySelector('.portal__word');
    const portalVideo = portal && portal.querySelector('.portal__video');
    // React renders `muted` as a property, never as an attribute in the
    // server HTML; set it here so play() is always allowed.
    if (portalVideo) portalVideo.muted = true;
    // Zoom into the thickest part of the L's stem: the letters are the window,
    // so the camera has to dive into ink, not into a counter (that's black).
    // The stem is found by drawing the glyph in the page's own font.
    function measurePortal() {
        if (!portalWord) return;
        const L = portalWord.querySelector('span');
        if (!L) return;
        const cs = getComputedStyle(portalWord);
        const w = Math.ceil(L.offsetWidth), h = Math.ceil(L.offsetHeight);
        let ox = L.offsetLeft + w * 0.25, oy = L.offsetTop + h * 0.5;
        try {
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            const m = ctx.measureText('L');
            const asc = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
            const desc = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
            const base = (h - (asc + desc)) / 2 + asc;
            ctx.fillText('L', 0, base);
            const y = Math.round(base - (m.actualBoundingBoxAscent || asc * 0.7) * 0.5);
            const row = ctx.getImageData(0, y, w, 1).data;
            let best = [0, 0], run = -1;
            for (let x = 0; x <= w; x++) {
                const on = x < w && row[x * 4 + 3] > 128;
                if (on && run < 0) run = x;
                if (!on && run >= 0) { if (x - run > best[1] - best[0]) best = [run, x]; run = -1; }
            }
            if (best[1] > best[0]) { ox = L.offsetLeft + (best[0] + best[1]) / 2; oy = L.offsetTop + y; }
        } catch (e) {}
        portalWord.style.setProperty('--ox', ox.toFixed(1) + 'px');
        portalWord.style.setProperty('--oy', oy.toFixed(1) + 'px');
        // How far that point sits from the screen centre: the zoom drifts it
        // to the middle, so the stem fills the frame instead of the margin.
        const mask = portalWord.parentElement;
        portalDrift = [mask.clientWidth / 2 - (portalWord.offsetLeft + ox), mask.clientHeight / 2 - (portalWord.offsetTop + oy)];
    }
    let portalDrift = [0, 0];
    function updatePortal() {
        if (!portal) return;
        // Fetch the clip a couple of screens early, so it's ready at the letters.
        if (!reduce && portal.getBoundingClientRect().top < window.innerHeight * 3) loadPortal();
        if (!inView(portal)) return;
        const p = progress(portal);
        const t = clamp((p - 0.06) / 0.62);
        const scale = reduce ? 1 : Math.exp(Math.log(140) * Math.pow(t, 1.15));
        const k = reduce ? 0 : smooth(t / 0.7);
        portalWord.style.transform =
            `translate(${(portalDrift[0] * k).toFixed(1)}px, ${(portalDrift[1] * k).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        const maskOut = reduce ? smooth((p - 0.25) / 0.3) : smooth((p - 0.56) / 0.12);
        portalPin.style.setProperty('--portal-mask', (1 - maskOut).toFixed(3));
        portalPin.style.setProperty('--portal-end', smooth((p - 0.76) / 0.12).toFixed(3));
        portalScroll(p);
    }
    // The clip is tied to scroll until the word has opened, so the camera
    // passes under the bridge exactly as the screen is revealed:
    //   letters  (p 0 → .56)   approach the arch, slowly   0    → .95 s
    //   reveal   (p .56 → .68) under the arch              .95  → 1.85 s
    //   revealed (p ≥ .68)     plays on by itself from that frame to the
    //                          end and stops there. No jump back to the start.
    // Scrolling back above the reveal hands the clip back to the scroll.
    const P_OPEN = 0.56, P_FULL = 0.68, T_OPEN = 0.95, T_FULL = 1.85;
    let portalMode = 'scrub';          // scrub | play | done
    let portalTarget = 0, portalLoaded = false, portalRaf = 0;
    function loadPortal() {
        if (portalLoaded || !portalVideo) return;
        portalLoaded = true;
        // As a blob, so every seek is local and instant.
        fetch(portalVideo.dataset.src).then(r => r.blob()).then(blob => {
            portalVideo.src = URL.createObjectURL(blob);
            portalVideo.load();
        }).catch(() => { portalVideo.src = portalVideo.dataset.src; });
    }
    function portalTick() {
        portalRaf = 0;
        if (portalMode !== 'scrub' || !portalVideo.readyState) return;
        const cur = portalVideo.currentTime;
        const d = portalTarget - cur;
        if (Math.abs(d) > 0.004) {
            if (!portalVideo.seeking) portalVideo.currentTime = cur + d * 0.35;
            portalRaf = requestAnimationFrame(portalTick);
        }
    }
    function portalScroll(p) {
        if (!portalVideo || reduce) return;
        if (p > -0.2) loadPortal();
        if (p >= P_FULL) {
            if (portalMode === 'scrub' && portalVideo.readyState) {
                portalMode = 'play';
                const pr = portalVideo.play(); if (pr && pr.catch) pr.catch(() => {});
            }
            return;
        }
        if (portalMode !== 'scrub' && p < P_FULL - 0.04) { portalMode = 'scrub'; portalVideo.pause(); }
        if (portalMode !== 'scrub') return;
        portalTarget = p < P_OPEN
            ? T_OPEN * clamp(p / P_OPEN)
            : lerp(T_OPEN, T_FULL, (p - P_OPEN) / (P_FULL - P_OPEN));
        if (!portalRaf) portalRaf = requestAnimationFrame(portalTick);
    }
    if (portalVideo && !reduce) {
        portalVideo.loop = false;
        portalVideo.addEventListener('timeupdate', () => {
            if (portalMode === 'play' && portalVideo.duration && portalVideo.currentTime >= portalVideo.duration - 0.12) {
                portalVideo.pause();
                portalMode = 'done';
            }
        });
        portalVideo.addEventListener('ended', () => { portalMode = 'done'; });
        portalVideo.addEventListener('loadeddata', () => onScroll());
    }
    if (portalVideo && reduce) portalVideo.poster = '/vid/portal-end.webp';

    /* ----------------------------------------------------------- top bar -- */
    // Over the film and the pinned pieces the bar stays clear, so footage and
    // sky run to the top edge. Over paper it turns paper; elsewhere, solid.
    const after = document.querySelector('.after');
    const topbar = document.querySelector('.topbar');
    const surfaces = Array.from(document.querySelectorAll('[data-surface="paper"], .sky, .red, .thames, .lamp, .sheet, .portal, .gap'));
    function syncBar() {
        if (!after || !topbar) return;
        const lineY = topbar.offsetHeight / 2;
        const pastFilm = after.getBoundingClientRect().top <= lineY;
        let under = null;
        if (pastFilm) {
            under = surfaces.find(el => {
                const r = el.getBoundingClientRect();
                return r.top <= lineY && r.bottom > lineY;
            }) || null;
        }
        const paper = !!under && under.dataset.surface === 'paper';
        const clear = !!under && !paper;
        root.classList.toggle('bar-solid', pastFilm && !under);
        root.classList.toggle('bar-paper', paper);
        root.classList.toggle('bar-clear', clear);
        root.classList.toggle('bar-ink-dark', paper || (under === sky && skyLight));
    }

    /* --------------------------------------------------------------- loop -- */
    let ticking = false;
    function frame() {
        ticking = false;
        updateWords();
        updateSky();
        updateMoreActive();
        updateRed();
        updateThames();
        updateLamp();
        updateSheet();
        updatePortal();
        syncBar();
    }
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(frame);
    }
    function onResize() {
        placeLandmarks();
        measureStrip();
        measurePortal();
        onScroll();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onLoad(onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    onResize();

    /* ------------------------------------------------------------ day pass -- */
    const STOPS = {
        river:     { best: '06:40', mins: 50, name: 'Westminster Bridge at sunrise' },
        southbank: { best: '07:30', mins: 75, name: 'South Bank walk towards St Paul\'s' },
        bus:       { best: '10:00', mins: 35, name: 'Top deck of a bus through Bloomsbury' },
        court:     { best: '11:00', mins: 90, name: 'The Great Court, under the glass roof' },
        market:    { best: '13:00', mins: 75, name: 'Lunch at the market' },
        park:      { best: '17:30', mins: 60, name: 'Lakeside path at golden hour' },
        night:     { best: '21:45', mins: 45, name: 'Victoria Embankment after dark' },
    };
    const TRAVEL = 20;

    const form = document.getElementById('planner');
    const error = document.getElementById('planner-error');
    const result = document.getElementById('planner-result');
    const list = document.getElementById('itinerary');
    const copyBtn = document.getElementById('copyPlan');
    const copyStatus = document.getElementById('copy-status');
    const stubDate = document.getElementById('stub-date');
    const stubCount = document.getElementById('stub-count');
    const moments = form ? Array.from(form.querySelectorAll('.moment')) : [];
    let plainText = '';

    moments.forEach(btn => btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
        error.hidden = true;
        form.classList.remove('has-error');
    }));

    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const chosen = moments.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.stop);
            if (chosen.length < 2) {
                error.hidden = false;
                form.classList.add('has-error');
                result.hidden = true;
                moments[0].focus();
                return;
            }
            const factor = form.querySelector('input[name="pace"]:checked').value === 'brisk' ? 0.75 : 1;

            // Each moment starts at its best hour, or as soon as you can get
            // there from the previous one if that runs late.
            let clock = 0;
            const rows = chosen.map(key => {
                const s = STOPS[key];
                const start = Math.max(toMin(s.best), clock ? clock + TRAVEL : 0);
                const end = start + Math.round(s.mins * factor / 5) * 5;
                clock = end;
                return { start, end, name: s.name };
            });

            list.innerHTML = '';
            rows.forEach(r => {
                const li = document.createElement('li');
                const t = document.createElement('span');
                t.className = 'itinerary__time';
                t.textContent = `${fmt(r.start)}–${fmt(r.end)}`;
                const n = document.createElement('span');
                n.className = 'itinerary__name';
                n.textContent = r.name;
                li.append(t, n);
                list.appendChild(li);
            });
            if (stubDate) stubDate.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
            if (stubCount) stubCount.textContent = `${rows.length} moments`;
            plainText = 'One day in London\n' + rows.map(r => `${fmt(r.start)}–${fmt(r.end)}  ${r.name}`).join('\n');
            copyStatus.textContent = '';
            result.hidden = false;
            result.classList.remove('is-in');
            void result.offsetWidth;            // replay the print on rebuild
            result.classList.add('is-in');
            result.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(plainText);
                copyStatus.textContent = 'Copied. Paste it into your notes or a message.';
            } catch (e) {
                copyStatus.textContent = 'Copy is blocked here. Select the list and copy it by hand.';
            }
        });
    }
}
