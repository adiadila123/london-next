/* ============================================================================
   The practical part: seven pieces of the page that answer real questions.

   today     the sun over London for any date, computed here (NOAA formulas)
   foot      the Tube diagram unbends into real positions as you scroll
   arrivals  a split-flap board, airport by airport
   free      a gallery wall whose price tags turn to "Free"
   seasons   twelve months of averages; pick one for what to pack
   manners   the unwritten rules ride an escalator
   mix       three faders choose a neighbourhood

   Everything works with motion off: values are set without animation and
   the pinned pieces become ordinary blocks (see guide.css).
   ========================================================================= */
import { onLoad } from './on-load';

export function initGuide() {
    'use strict';

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || root.classList.contains('motion-off');
    if (reduce) root.classList.add('simple-guide');

    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const progress = el => {
        const r = el.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
    const SVGNS = 'http://www.w3.org/2000/svg';
    const svgEl = (name, attrs) => {
        const el = document.createElementNS(SVGNS, name);
        for (const k in attrs) el.setAttribute(k, attrs[k]);
        return el;
    };
    // Reveal-once helper for the non-pinned pieces.
    const onceVisible = (el, fn, margin = '0px 0px -20% 0px') => {
        if (!el) return;
        if (reduce || !('IntersectionObserver' in window)) { fn(); return; }
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) { io.disconnect(); fn(); }
        }), { rootMargin: margin });
        io.observe(el);
    };

    /* ================================================================= sun == */
    const LAT = 51.5074, LON = -0.1278;
    const rad = Math.PI / 180;
    // Solar altitude (degrees) over London at a UTC minute of a given date.
    function altitude(y, m, d, utcMin) {
        const start = Date.UTC(y, 0, 1);
        const doy = Math.floor((Date.UTC(y, m - 1, d) - start) / 864e5) + 1;
        const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
        const g = 2 * Math.PI / (leap ? 366 : 365) * (doy - 1 + (utcMin / 60 - 12) / 24);
        const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
            - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
        const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
            - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
            - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
        const tst = utcMin + eq + 4 * LON;
        const ha = (tst / 4 - 180) * rad;
        const cz = Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(ha);
        return 90 - Math.acos(clamp(cz, -1, 1)) / rad;
    }
    // London's offset from UTC on that date, in minutes (0 or 60).
    function londonOffset(y, m, d) {
        const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', hourCycle: 'h23' })
            .format(new Date(Date.UTC(y, m - 1, d, 12))));
        return (h - 12) * 60;
    }
    // The day's altitude every minute, in London local time, plus crossings.
    function sunDay(y, m, d) {
        const off = londonOffset(y, m, d);
        const alt = [];
        for (let t = 0; t <= 1440; t++) alt.push(altitude(y, m, d, t - off));
        const cross = (h, rising) => {
            for (let t = 1; t <= 1440; t++) {
                const a = alt[t - 1], b = alt[t];
                if (rising ? (a < h && b >= h) : (a >= h && b < h)) return t - 1 + (h - a) / (b - a);
            }
            return null;
        };
        return {
            alt,
            dawn: cross(-6, true), rise: cross(-0.833, true),
            set: cross(-0.833, false), dusk: cross(-6, false),
            goldEve: cross(6, false), goldMorn: cross(6, true),
            blueEnd: cross(-6, false), blueStart: cross(-4, false),
            noon: alt.indexOf(Math.max(...alt)),
        };
    }
    const hm = t => t == null ? '–'
        : `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

    /* =============================================================== today == */
    const today = document.getElementById('today');
    if (today) {
        const input = document.getElementById('today-date');
        const nowParts = () => {
            const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
                .formatToParts(new Date());
            const g = k => f.find(p => p.type === k).value;
            return { date: `${g('year')}-${g('month')}-${g('day')}`, min: Number(g('hour')) * 60 + Number(g('minute')) };
        };
        input.value = nowParts().date;
        let day = null;
        function render() {
            const [y, m, d] = input.value.split('-').map(Number);
            if (!y) return;
            day = sunDay(y, m, d);
        }
        input.addEventListener('change', render);
        input.addEventListener('input', render);
        render();
        const tick = () => stageTick();

        /* ----- the stage: the chosen day, run by scroll, over the skyline -- */
        const stage = document.getElementById('today-stage');
        const pin = document.getElementById('today-pin');
        const clockEl = document.getElementById('today-clock');
        const phaseEl = document.getElementById('today-phase');
        const factEl = document.getElementById('today-fact');
        const city = document.getElementById('today-city');
        // Sky colours by solar altitude (degrees): [alt, top, horizon].
        const SKY = [
            [-18, [5, 9, 20], [11, 18, 34]],
            [-10, [9, 18, 44], [26, 34, 62]],
            [-6, [18, 32, 74], [56, 58, 102]],
            [-3, [32, 50, 104], [178, 104, 98]],
            [0, [52, 80, 138], [236, 150, 98]],
            [4, [78, 118, 178], [246, 190, 128]],
            [10, [96, 146, 206], [214, 222, 228]],
            [30, [72, 136, 214], [200, 222, 240]],
            [65, [56, 124, 210], [190, 216, 240]],
        ];
        const mixC = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
        const skyAt = alt => {
            alt = clamp(alt, -18, 65);
            for (let i = 1; i < SKY.length; i++) {
                if (alt <= SKY[i][0]) {
                    const t = (alt - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]);
                    return [mixC(SKY[i - 1][1], SKY[i][1], t), mixC(SKY[i - 1][2], SKY[i][2], t)];
                }
            }
            return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
        };
        const rgb = c => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

        // A hand-drawn skyline, west to east: Westminster, the Eye, St Paul's,
        // the Shard, the City towers. Plain blocks carry the windows.
        const shapes = [
            'M150 300V96H200V300Z', 'M146 112H204V84H146Z', 'M150 84L175 26L200 84Z',       // Elizabeth Tower
            'M200 300V232H330V300Z', 'M214 232V214H222V232ZM248 232V210H256V232ZM288 232V214H296V232Z', // Parliament
            'M318 300V168H346V300Z', 'M314 168L332 138L350 168Z',                              // Victoria Tower
            'M716 300V220H828V300Z', 'M742 220V178H802V220Z', 'M744 180A28 30 0 0 1 800 180Z', 'M768 152H776V122L772 110L768 122Z', // St Paul's
            'M955 300L1003 18L1012 32L1052 300Z',                                               // the Shard
            'M1086 300L1080 152Q1108 134 1138 142L1132 300Z',                                   // Walkie-Talkie
            'M1168 300C1162 210 1176 136 1190 122C1204 136 1218 210 1212 300Z',                 // the Gherkin
            'M1232 300V112L1286 168V300Z',                                                      // Cheesegrater
        ];
        const blocks = [
            [0, 64, 70], [64, 46, 98], [110, 40, 60], [346, 30, 84], [540, 44, 92], [584, 38, 64], [622, 52, 108],
            [674, 42, 76], [828, 40, 70], [868, 44, 96], [912, 40, 62], [1052, 30, 88], [1136, 30, 70],
            [1286, 46, 120], [1332, 40, 84], [1372, 68, 104],
        ];
        const cityFrag = [];
        shapes.forEach(d => cityFrag.push(`<path d="${d}"/>`));
        blocks.forEach(([x, w, h]) => cityFrag.push(`<rect x="${x}" y="${300 - h}" width="${w}" height="${h}"/>`));
        // The Eye: a ring, spokes and two legs.
        const eye = ['<g class="eye"><circle cx="440" cy="168" r="106"/>'];
        for (let i = 0; i < 16; i++) {
            const a = i / 16 * Math.PI * 2;
            eye.push(`<line x1="440" y1="168" x2="${(440 + Math.cos(a) * 106).toFixed(1)}" y2="${(168 + Math.sin(a) * 106).toFixed(1)}"/>`);
        }
        eye.push('<path d="M440 168L404 300M440 168L476 300"/></g>');
        const wins = [];
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        blocks.concat([[200, 130, 68], [716, 112, 80], [318, 28, 132]]).forEach(([x, w, h]) => {
            for (let yy = 300 - h + 8; yy < 292; yy += 11) {
                for (let xx = x + 5; xx < x + w - 6; xx += 9) {
                    if (rnd() < 0.42) wins.push(`<rect x="${xx}" y="${yy}" width="4" height="5" style="--tw:${(rnd() * 4).toFixed(2)}s"/>`);
                }
            }
        });
        city.innerHTML = `<g class="city__mass">${cityFrag.join('')}</g>${eye.join('')}<g class="city__win">${wins.join('')}</g>`;
        // Stars, placed once.
        const starsEl = today.querySelector('.today__stars');
        const starHtml = [];
        for (let i = 0; i < 90; i++) {
            starHtml.push(`<i style="left:${(rnd() * 100).toFixed(2)}%;top:${(rnd() * 62).toFixed(2)}%;--s:${(0.6 + rnd() * 1.6).toFixed(2)}px;--tw:${(rnd() * 5).toFixed(2)}s"></i>`);
        }
        starsEl.innerHTML = starHtml.join('');

        const phaseOf = (t, a) => {
            if (a < -6) return t < 720 ? 'Night' : 'Night';
            if (a < -4) return 'Blue hour';
            if (a < -0.833) return t < 720 ? 'First light' : 'Dusk';
            if (a < 6) return t < 720 ? 'Golden hour, morning' : 'Golden hour';
            return 'Daylight';
        };
        let lastT = -1;
        function stageTick() {
            if (!day || !stage) return;
            const r = stage.getBoundingClientRect();
            if (r.bottom < 0 || r.top > window.innerHeight) return;
            const t0 = (day.dawn ?? day.rise - 40) - 50;
            const t1 = (day.dusk ?? day.set + 40) + 50;
            const p = reduce ? null : clamp(-r.top / Math.max(1, r.height - window.innerHeight));
            const t = reduce ? Math.round((day.goldEve + day.set) / 2) : Math.round(lerp(t0, t1, p));
            if (t === lastT) return;
            lastT = t;
            const a = day.alt[clamp(t, 0, 1440)];
            const [top, hor] = skyAt(a);
            pin.style.setProperty('--sky-top', rgb(top));
            pin.style.setProperty('--sky-hor', rgb(hor));
            const dark = smooth((-a - 1) / 9);                  // 0 in daylight → 1 at night
            pin.style.setProperty('--dark', dark.toFixed(3));
            pin.style.setProperty('--stars', smooth((-a - 5) / 7).toFixed(3));
            // The sun: across the screen with the clock, up with its altitude.
            const sx = (t - t0) / (t1 - t0);
            pin.style.setProperty('--sun-x', (6 + sx * 88).toFixed(2) + '%');
            pin.style.setProperty('--sun-y', (82 - clamp((a + 2) / 66) * 70).toFixed(2) + '%');
            pin.style.setProperty('--sun-low', smooth(1 - (a - 1) / 14).toFixed(3));
            pin.style.setProperty('--sun-on', smooth((a + 2.5) / 3).toFixed(3));
            clockEl.textContent = hm(t);
            phaseEl.textContent = phaseOf(t, a);
            factEl.textContent = a > 0.8
                ? `Sun ${a.toFixed(0)}° up · Big Ben\u2019s shadow ${(96 / Math.tan(a * rad)).toFixed(0)} m long`
                : a > -0.833 ? 'Sun on the horizon' : `Sun ${Math.abs(a).toFixed(0)}° below the horizon`;
            // Dark type when the sky behind the type (upper third) is bright.
            const behind = mixC(top, hor, 0.3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
            const lum = 0.2126 * behind[0] + 0.7152 * behind[1] + 0.0722 * behind[2];
            pin.classList.toggle('is-day', lum > 0.2);
            pin.classList.toggle('is-gold', a >= -0.833 && a < 6);
            pin.classList.toggle('is-blue', a < -3.5 && a >= -6.5);
        }

        addEventListener('scroll', tick, { passive: true });
        addEventListener('resize', () => { lastT = -1; tick(); });
        input.addEventListener('change', () => { lastT = -1; stageTick(); });
        input.addEventListener('input', () => { lastT = -1; stageTick(); });
        tick();
    }

    /* ================================================================ foot == */
    const foot = document.getElementById('foot');
    if (foot) {
        const ST = {
            westminster: ['Westminster', 51.5010, -0.1254, 220, 450],
            embankment: ['Embankment', 51.5074, -0.1223, 310, 450],
            charingx: ['Charing Cross', 51.5080, -0.1247, 310, 380],
            temple: ['Temple', 51.5111, -0.1141, 430, 450],
            blackfriars: ['Blackfriars', 51.5120, -0.1039, 550, 450],
            mansion: ['Mansion House', 51.5122, -0.0940, 660, 450],
            monument: ['Monument', 51.5108, -0.0863, 820, 450],
            towerhill: ['Tower Hill', 51.5098, -0.0766, 930, 450],
            oxford: ['Oxford Circus', 51.5152, -0.1415, 140, 140],
            tcr: ['Tottenham Court Road', 51.5165, -0.1310, 310, 140],
            holborn: ['Holborn', 51.5174, -0.1201, 460, 140],
            chancery: ['Chancery Lane', 51.5185, -0.1111, 580, 140],
            stpauls: ['St Paul\u2019s', 51.5146, -0.0973, 700, 140],
            bank: ['Bank', 51.5133, -0.0890, 820, 220],
            greenpark: ['Green Park', 51.5067, -0.1428, 140, 300],
            piccadilly: ['Piccadilly Circus', 51.5098, -0.1342, 230, 300],
            leicester: ['Leicester Square', 51.5113, -0.1281, 310, 300],
            covent: ['Covent Garden', 51.5129, -0.1243, 385, 220],
            waterloo: ['Waterloo', 51.5036, -0.1143, 310, 540],
            southwark: ['Southwark', 51.5041, -0.1052, 560, 540],
            londonbridge: ['London Bridge', 51.5052, -0.0864, 820, 540],
        };
        const LINES = [
            ['#00782A', 0, ['westminster', 'embankment', 'temple', 'blackfriars', 'mansion', 'monument', 'towerhill']],
            ['#FFD300', 7, ['westminster', 'embankment', 'temple', 'blackfriars', 'mansion', 'monument', 'towerhill']],
            ['#DC241F', 0, ['oxford', 'tcr', 'holborn', 'chancery', 'stpauls', 'bank']],
            ['#003688', 0, ['greenpark', 'piccadilly', 'leicester', 'covent', 'holborn']],
            ['#000000', 0, ['tcr', 'leicester', 'charingx', 'embankment', 'waterloo']],
            ['#000000', 0, ['bank', 'monument', 'londonbridge']],
            ['#B36305', 7, ['oxford', 'piccadilly', 'charingx', 'embankment', 'waterloo']],
            ['#A0A5A9', 0, ['greenpark', 'westminster', 'waterloo', 'southwark', 'londonbridge']],
        ];
        // Geographic positions in the same box, at true proportions.
        const keys = Object.keys(ST);
        const k = Math.cos(51.51 * rad);
        const lons = keys.map(s => ST[s][2] * k), lats = keys.map(s => ST[s][1]);
        const minX = Math.min(...lons), maxX = Math.max(...lons), minY = Math.min(...lats), maxY = Math.max(...lats);
        const sc = Math.min(880 / (maxX - minX), 520 / (maxY - minY));
        const ox = (1000 - (maxX - minX) * sc) / 2, oy = (640 - (maxY - minY) * sc) / 2;
        keys.forEach(s => {
            ST[s].geo = [ox + (ST[s][2] * k - minX) * sc, oy + (maxY - ST[s][1]) * sc];
            ST[s].dia = [ST[s][3], ST[s][4]];
        });
        const lineG = document.getElementById('tube-lines');
        const stG = document.getElementById('tube-stations');
        const walk = document.getElementById('tube-walk');
        const lineEls = LINES.map(([c, off]) => {
            const el = svgEl('polyline', { class: 'tube__line', stroke: c });
            el.dataset.off = off;
            lineG.appendChild(el);
            return el;
        });
        const dots = {};
        keys.forEach(s => {
            const g = svgEl('g', { class: 'tube__st' });
            g.appendChild(svgEl('circle', { r: 6 }));
            const t = svgEl('text', { x: 10, y: -10 });
            t.textContent = ST[s][0];
            g.appendChild(t);
            stG.appendChild(g);
            dots[s] = g;
        });
        let morph = reduce ? 1 : 0;
        const phone = window.matchMedia('(max-width: 850px)');
        let pair = null;
        const pos = s => [lerp(ST[s].dia[0], ST[s].geo[0], morph), lerp(ST[s].dia[1], ST[s].geo[1], morph)];
        function draw() {
            LINES.forEach(([, off, stops], i) => {
                const o = off * (1 - morph);
                lineEls[i].setAttribute('points', stops.map(s => { const p = pos(s); return `${p[0] + o},${p[1] + o}`; }).join(' '));
            });
            keys.forEach(s => { const p = pos(s); dots[s].setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); });
            if (pair) {
                const a = pos(pair[0]), b = pos(pair[1]);
                walk.setAttribute('x1', a[0]); walk.setAttribute('y1', a[1]);
                walk.setAttribute('x2', b[0]); walk.setAttribute('y2', b[1]);
            }
            document.getElementById('foot-mode').textContent = morph < 0.5 ? 'The diagram' : 'The real streets';
            foot.classList.toggle('is-geo', morph > 0.6);
        }
        const metres = (a, b) => {
            const R = 6371000, dLat = (ST[b][1] - ST[a][1]) * rad, dLon = (ST[b][2] - ST[a][2]) * rad;
            const h = Math.sin(dLat / 2) ** 2 + Math.cos(ST[a][1] * rad) * Math.cos(ST[b][1] * rad) * Math.sin(dLon / 2) ** 2;
            return 2 * R * Math.asin(Math.sqrt(h));
        };
        const buttons = Array.from(foot.querySelectorAll('.pair'));
        function choose(btn) {
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            pair = [btn.dataset.a, btn.dataset.b];
            keys.forEach(s => dots[s].classList.toggle('is-pick', pair.includes(s)));
            const dist = metres(pair[0], pair[1]) * 1.3;            // streets aren't straight
            const walkMin = Math.max(2, Math.round(dist / 80));    // ~4.8 km/h
            const tubeMin = Number(btn.dataset.tube);
            const max = Math.max(walkMin, tubeMin);
            document.getElementById('race-walk').style.setProperty('--w', walkMin / max);
            document.getElementById('race-tube').style.setProperty('--w', tubeMin / max);
            document.getElementById('race-walk-n').textContent = `${walkMin} min`;
            document.getElementById('race-tube-n').textContent = `${tubeMin} min`;
            const km = (dist / 1000).toFixed(1);
            document.getElementById('foot-note').textContent = walkMin < tubeMin
                ? `About ${km} km on foot. Walk it: by the time you're down the escalator, you'd be halfway there.`
                : `About ${km} km on foot. The Tube wins this one, but the walk along the river is worth the extra minutes.`;
            foot.classList.remove('is-race'); void foot.offsetWidth; foot.classList.add('is-race');
            draw();
        }
        buttons.forEach(b => b.addEventListener('click', () => choose(b)));
        choose(buttons[0]);
        if (!reduce) {
            const tick = () => {
                if (!inView(foot)) return;
                let m;
                if (phone.matches) {          // not pinned on phones: follow the map up the screen
                    const r = document.getElementById('tube').getBoundingClientRect();
                    m = smooth((window.innerHeight * 0.75 - r.top) / (window.innerHeight * 0.45));
                } else m = smooth((progress(foot) - 0.12) / 0.45);
                if (Math.abs(m - morph) > 0.0005) { morph = m; draw(); }
            };
            addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
            tick();
        }
        draw();
        foot.querySelector('.foot__note').setAttribute('data-ready', '');
    }

    /* ============================================================ arrivals == */
    const arrivals = document.getElementById('arrivals');
    if (arrivals) {
        const BOARD = {
            LHR: [
                ['Elizabeth line', 'Paddington, central', '30–45 min', '£15.50', 'One fare to any Zone 1 station'],
                ['Heathrow Express', 'Paddington', '15 min', '£10–26', 'Cheapest when booked well ahead'],
                ['Piccadilly line', 'Central London', '50–60 min', '~£5.90', 'Cheapest; all night Fri–Sat'],
            ],
            LGW: [
                ['Gatwick Express', 'Victoria', '30 min', '~£22', 'Non-stop'],
                ['Thameslink', 'London Bridge, St Pancras', '35–50 min', 'from ~£11', 'Cheaper, with more stops'],
            ],
            STN: [
                ['Stansted Express', 'Liverpool Street', '~50 min', '~£21', 'The quickest way in'],
                ['Coach', 'Victoria, Stratford', '60–90 min', 'cheapest', 'Slower when traffic is heavy'],
            ],
            LTN: [
                ['DART + train', 'St Pancras', '35–45 min', '~£17', 'Buy to "Luton Airport" to include the DART'],
            ],
            LCY: [
                ['DLR', 'Bank', '~22 min', '~£3.90', 'Tap in like the Tube'],
            ],
        };
        const rowsEl = document.getElementById('board-rows');
        const tabs = Array.from(arrivals.querySelectorAll('.airport'));
        const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789£–~';
        const flaps = [];
        function flap(el, text, delay) {
            el.textContent = '';
            let i = 0;
            text.split(' ').forEach(word => {
                const w = document.createElement('span');
                w.className = 'w';
                w.setAttribute('aria-hidden', 'true');
                el.appendChild(w);
                Array.from(word).forEach(ch => flapChar(w, ch, delay + (i++) * 18));
                i++;
            });
            el.setAttribute('role', 'text');
            el.setAttribute('aria-label', text);
        }
        function flapChar(parent, ch, at) {
            {
                const span = document.createElement('span');
                span.className = 'f';
                span.textContent = ch;
                parent.appendChild(span);
                if (reduce) return;
                const turns = 3 + Math.floor(Math.random() * 6);
                let n = 0;
                const t0 = setTimeout(function spin() {
                    if (n++ < turns) {
                        span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
                        span.classList.remove('is-flip'); void span.offsetWidth; span.classList.add('is-flip');
                        flaps.push(setTimeout(spin, 55));
                    } else span.textContent = ch;
                }, at);
                flaps.push(t0);
            }
        }
        function show(code) {
            flaps.splice(0).forEach(clearTimeout);
            tabs.forEach(t => {
                const on = t.dataset.code === code;
                t.setAttribute('aria-selected', String(on));
                t.tabIndex = on ? 0 : -1;
            });
            rowsEl.textContent = '';
            BOARD[code].forEach((r, i) => {
                const row = document.createElement('div');
                row.className = 'board__row';
                r.forEach((cell, j) => {
                    const c = document.createElement('span');
                    c.className = 'board__cell board__cell--' + j;
                    row.appendChild(c);
                    if (j === 4) c.textContent = cell;               // the note is plain text
                    else flap(c, cell.toUpperCase(), i * 160 + j * 60);
                });
                rowsEl.appendChild(row);
            });
        }
        tabs.forEach((t, i) => {
            t.addEventListener('click', () => show(t.dataset.code));
            t.addEventListener('keydown', e => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
                n.focus(); show(n.dataset.code);
            });
        });
        onceVisible(arrivals, () => show('LHR'), '0px 0px -30% 0px');
        if (reduce) show('LHR');
    }

    /* ================================================================ free == */
    document.querySelectorAll('.frame').forEach((f, i) => onceVisible(f, () => {
        setTimeout(() => f.classList.add('is-free'), reduce ? 0 : 350 + (i % 3) * 120);
    }, '0px 0px -25% 0px'));

    /* ============================================================= seasons == */
    const monthsEl = document.getElementById('months');
    if (monthsEl) {
        // Long-term averages for central London, rounded (high °C, low °C, wet days ≥1 mm).
        const M = [
            ['January', 9, 4, 11], ['February', 10, 4, 9], ['March', 12, 5, 9], ['April', 15, 7, 9],
            ['May', 19, 10, 8], ['June', 22, 13, 8], ['July', 24, 15, 7], ['August', 24, 15, 8],
            ['September', 21, 13, 8], ['October', 16, 10, 10], ['November', 12, 6, 10], ['December', 9, 4, 10],
        ];
        const PACK = {
            winter: 'A warm coat, scarf and shoes that can take a puddle. It\u2019s dark by about four, so keep the afternoon for museums and the evening for lights.',
            spring: 'Layers and a light waterproof: showers come and go fast. Parks are at their best; bring shoes for walking.',
            summer: 'Light layers, sunglasses and a jacket for the evening. The Tube gets hot, so carry water; evenings stay light until after nine.',
            autumn: 'A warm layer and an umbrella. The light goes golden early in the afternoon; plan the river walk for then.',
        };
        const season = i => [11, 0, 1].includes(i) ? 'winter' : i < 5 ? 'spring' : i < 8 ? 'summer' : 'autumn';
        const yr = new Date().getFullYear();
        const daylight = M.map((_, i) => { const d = sunDay(yr, i + 1, 15); return (d.set - d.rise) / 60; });
        const cols = M.map(([name, hi, lo, wet], i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'mo';
            b.setAttribute('aria-pressed', 'false');
            b.setAttribute('aria-label', `${name}: ${lo} to ${hi} degrees, ${daylight[i].toFixed(0)} hours of daylight, about ${wet} wet days`);
            b.style.setProperty('--hi', hi); b.style.setProperty('--lo', lo);
            b.style.setProperty('--day', daylight[i].toFixed(2));
            b.style.setProperty('--i', i);
            b.innerHTML = `<span class="mo__temp"><i></i><b>${hi}°</b><small>${lo}°</small></span>`
                + `<span class="mo__light"><i></i></span>`
                + `<span class="mo__rain">${'<i></i>'.repeat(wet)}</span>`
                + `<span class="mo__name">${name.slice(0, 3)}</span>`;
            b.addEventListener('click', () => pick(i));
            monthsEl.appendChild(b);
            return b;
        });
        function pick(i) {
            cols.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
            const [name, hi, lo, wet] = M[i];
            document.getElementById('md-name').textContent = name;
            document.getElementById('md-facts').textContent =
                `${lo}° to ${hi}°C · about ${Math.round(daylight[i])} hours of daylight · around ${wet} wet days`;
            document.getElementById('md-pack').textContent = PACK[season(i)];
        }
        pick(new Date().getMonth());
        onceVisible(monthsEl, () => monthsEl.classList.add('is-in'));
    }

    /* ============================================================= manners == */
    const gap = document.getElementById('manners');
    if (gap && !reduce) {
        const rules = Array.from(gap.querySelectorAll('.rules li'));
        const pin = gap.querySelector('.gap__pin');
        const tick = () => {
            if (!inView(gap)) return;
            const p = progress(gap);
            const f = p * (rules.length + 0.6) - 0.3;            // which rule is on the landing
            pin.style.setProperty('--ride', (p * 40).toFixed(3));
            rules.forEach((li, i) => {
                const d = f - i;                                  // <0 still below, >0 gone up
                li.style.setProperty('--d', clamp(d, -1.6, 1.6).toFixed(3));
                li.classList.toggle('is-on', Math.abs(d) < 0.5);
            });
        };
        addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
        tick();
    }

    /* ================================================================= mix == */
    const mix = document.getElementById('neighbourhoods');
    if (mix) {
        const AREAS = [
            { name: 'Bloomsbury', code: 'WC1', v: [30, 20, 45], img: '/img/greatcourt.webp', alt: 'A courtyard under a tessellated glass roof',
              why: ['The British Museum on your doorstep', 'Garden squares and bookshops', 'Walkable to Covent Garden and Soho'], tube: 'Russell Square · Holborn' },
            { name: 'South Bank', code: 'SE1', v: [60, 75, 50], img: '/img/southbank.webp', alt: 'A woman walking the South Bank towards St Paul\u2019s',
              why: ['The river walk from Westminster to Tower Bridge', 'Theatres, galleries and the National Theatre', 'Tate Modern a short walk east'], tube: 'Waterloo · Southwark' },
            { name: 'Borough & Bankside', code: 'SE1', v: [75, 35, 40], img: '/img/vendor.webp', alt: 'A vendor passing a plate across a market stall',
              why: ['Borough Market for breakfast and lunch', 'Old pubs on narrow lanes', 'Across the bridge from the City'], tube: 'London Bridge · Borough' },
            { name: 'Soho & Covent Garden', code: 'W1', v: [95, 50, 70], img: '/img/bus.webp', alt: 'A red double-decker on a stone street',
              why: ['Theatreland and late dinners', 'Everything within a ten-minute walk', 'Busy until well after midnight'], tube: 'Leicester Square · Covent Garden' },
            { name: 'Marylebone & Regent\u2019s Park', code: 'NW1', v: [25, 35, 85], img: '/img/park.webp', alt: 'A woman on a lakeside path at golden hour',
              why: ['A village high street in the middle of town', 'Regent\u2019s Park for morning runs', 'Quiet streets, good restaurants'], tube: 'Baker Street · Bond Street' },
            { name: 'Westminster & St James\u2019s', code: 'SW1', v: [45, 5, 75], img: '/img/westminster.webp', alt: 'Westminster and the London Eye at sunrise',
              why: ['Big Ben, the Abbey and the palace, all on foot', 'St James\u2019s Park at dawn', 'Grand, quiet in the evening'], tube: 'Westminster · Green Park' },
        ];
        const ranges = Array.from(mix.querySelectorAll('input[type=range]'));
        const img = document.getElementById('match-img');
        const match = document.getElementById('match');
        let current = -1;
        function update() {
            const v = ranges.map(r => Number(r.value));
            ranges.forEach(r => r.style.setProperty('--v', r.value / 100));
            let best = 0, bd = Infinity;
            AREAS.forEach((a, i) => {
                const d = a.v.reduce((s, x, j) => s + (x - v[j]) ** 2, 0);
                if (d < bd) { bd = d; best = i; }
            });
            if (best === current) return;
            current = best;
            const a = AREAS[best];
            match.classList.remove('is-swap'); void match.offsetWidth; match.classList.add('is-swap');
            img.src = a.img; img.alt = a.alt;
            document.getElementById('match-code').textContent = a.code;
            document.getElementById('match-name').textContent = a.name;
            const ul = document.getElementById('match-why');
            ul.textContent = '';
            a.why.forEach(w => { const li = document.createElement('li'); li.textContent = w; ul.appendChild(li); });
            document.getElementById('match-tube').textContent = 'Nearest stations: ' + a.tube;
        }
        ranges.forEach(r => r.addEventListener('input', update));
        update();
    }
}
