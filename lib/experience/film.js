/* ============================================================================
   Cinematic scroll engine — video scrub, multi-scene
   ----------------------------------------------------------------------------
   The other half of this skill. Where frame-engine.js draws an image sequence
   on a canvas, this scrubs one <video> per scene by setting currentTime from
   scroll position. Use it when the flight is long or made of several distinct
   spaces — a sequence costs memory linearly in frame count, a video costs one
   decoder per scene.

   DOM contract (same section markup as frames mode, plus data attributes):

     <section class="section active" id="facade"
              data-clip="vid/facade.mp4"
              data-clip-mobile="vid/facade-m.mp4"   optional, lighter encode
              data-poster="vid/facade.webp"         first frame of THIS clip
              data-scroll="1.7"                     viewport heights of scroll
              data-linger="0.4">                    0..0.6, dwell mid-scene
       ...copy...
     </section>

   The engine builds its own scene stage behind the copy and injects the CSS
   for it inside a cascade layer, so the page's own tokens in style.css always
   win regardless of load order. That also keeps style.css free of rules that
   would be dead in frames mode.

   Design decisions worth keeping:

   1. Clips load as Blobs. A Blob URL is always seekable; scrubbing a plain
      src depends on the host honouring HTTP range requests, which static
      hosts get wrong often enough to matter.

   2. Never issue a seek while the decoder is still resolving the last one. A
      fast flick otherwise queues seeks until the picture freezes. The
      interpolated value keeps moving and snaps to the latest target the
      moment the decoder frees up.

   3. The poster stays up until the video's first `seeked` event. On iOS a
      muted video that has never played paints nothing, so hiding the poster
      on `loadedmetadata` shows an empty scene.

   4. Under prefers-reduced-motion no clip is ever fetched. The posters simply
      cross-dissolve — no scrubbed motion, no decode cost, and a much smaller
      download for the people who asked for less movement.
   ========================================================================= */

import { onLoad } from './on-load';

export function initFilm() {
    const CONFIG = {
        defaultScroll: 1.6,   // viewport heights per scene when data-scroll is absent
        crossfade: 0.12,      // width of the seam dissolve, in viewport heights
        ease: 0.18,           // interpolation toward the scroll target
        tail: 1.0,            // extra viewport heights so the last scene completes
        navFollowsScroll: true,   // true = the pill tracks the scroll position;
                                  // false = it only moves when you click it. Off by
                                  // default: a pill lighting up on its own during a
                                  // slow cinematic scroll reads as flicker.
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || document.documentElement.classList.contains('motion-off');   // the page's own Motion toggle
    const coarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const smallScreen = window.matchMedia('(max-width: 860px)');
    const isMobile = () => coarsePointer || smallScreen.matches;

    const sections = Array.from(document.querySelectorAll('.section'));
    const navLinks = Array.from(document.querySelectorAll('.navbar-pill .nav-link'));
    const scrollContainer = document.querySelector('.scroll-container');
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loader-text');

    let scenes = [];
    let vh = window.innerHeight;
    let totalHeights = 0;
    let laidOutWidth = window.innerWidth;
    let activeIndex = -1;
    let ticking = false;
    let userReady = false;


    function init() {
        injectCSS();

        const stage = document.createElement('div');
        stage.className = 'scene-stage';
        document.body.insertBefore(stage, document.body.firstChild);

        scenes = sections.map((section, i) => {
            const el = document.createElement('div');
            el.className = 'scene';

            const still = document.createElement('img');
            still.className = 'scene__still';
            still.alt = '';
            still.decoding = 'async';

            const poster = section.dataset.poster;
            if (poster) still.src = poster;
            el.appendChild(still);
            stage.appendChild(el);

            return {
                index: i,
                section,
                el,
                still,
                clip: section.dataset.clip || '',
                clipMobile: section.dataset.clipMobile || '',
                width: parseFloat(section.dataset.scroll) || CONFIG.defaultScroll,
                linger: Math.min(parseFloat(section.dataset.linger) || 0, 0.6),
                // Clip time (0..1) where the camera settles and where a nav click
                // lands. Put it on a clean frame: never inside a dissolve that is
                // baked into the footage, or the page parks on two shots at once.
                anchor: clamp(parseFloat(section.dataset.anchor) || 0.5, 0.05, 0.95),
                video: null,
                loading: false,
                ready: false,
                visible: false,
                current: 0,
                target: 0,
            };
        });

        if (loader) {
            // The first poster is enough to dismiss the loader — the clip can
            // arrive behind it. Waiting for video bytes means a black hero.
            const first = scenes[0].still;
            const dismiss = () => hideLoader();
            if (first.complete) dismiss();
            else { first.addEventListener('load', dismiss, { once: true });
                   first.addEventListener('error', dismiss, { once: true }); }
            setTimeout(dismiss, 4000);   // never let a missing poster trap the page
        }

        setupNavigation();

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', layout);
        onLoad(layout);
        window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
        window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });

        layout();
        if (!reduceMotion) requestAnimationFrame(tick);
    }

    function hideLoader() {
        if (!loader) return;
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
    }

    /* ------------------------------------------------------------------ layout -- */

    function layout() {
        vh = window.innerHeight;
        laidOutWidth = window.innerWidth;

        let offset = 0;
        scenes.forEach(scene => {
            scene.start = offset * vh;
            offset += scene.width;
            scene.end = offset * vh;
        });
        totalHeights = offset;

        if (scrollContainer) {
            scrollContainer.style.height = ((totalHeights + CONFIG.tail) * vh) + 'px';
        }
        read();
    }

    function onResize() {
        // Height-only resizes on touch are the URL bar sliding, not a real layout
        // change. Rebuilding there yanks the scroll position.
        if (coarsePointer && window.innerWidth === laidOutWidth) return;
        layout();
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(read);
    }

    /* -------------------------------------------------------------------- math -- */

    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

    // Monotone remap of scroll to time so the camera settles mid-scene, where the
    // copy peaks, and moves faster near the seams. f(0)=0 and f(1)=1 for every L,
    // so the frames either side of a seam are never shifted.
    function lingerEase(x, L) {
        const c = x - 0.5;
        return (1 - L) * x + L * (4 * c * c * c + 0.5);
    }

    // Same idea as lingerEase, but the dwell point is movable. The middle of the
    // scene's scroll range maps to clip time `a`; the camera eases out into it and
    // eases back in after it. f(0)=0 and f(1)=1 for every L and a, so the seams
    // are untouched, and with L=0 it is a plain piecewise-linear remap.
    function anchorEase(x, L, a) {
        if (x <= 0.5) {
            const u = x / 0.5;
            return a * ((1 - L) * u + L * (1 - Math.pow(1 - u, 3)));
        }
        const u = (x - 0.5) / 0.5;
        return a + (1 - a) * ((1 - L) * u + L * u * u * u);
    }

    /* ------------------------------------------------------------------- read -- */

    function read() {
        const y = window.scrollY || window.pageYOffset;
        const fade = CONFIG.crossfade * vh;

        let topmost = 0;
        scenes.forEach((scene, i) => { if (y >= scene.start) topmost = i; });

        scenes.forEach((scene, i) => {
            // Load a scene's clip shortly before it is needed, not on mount: five
            // clips fetched at once on a phone is the whole page's bandwidth.
            if (y > scene.start - 1.6 * vh && y < scene.end + 1.6 * vh) loadClip(scene);

            const local = clamp((y - scene.start) / (scene.end - scene.start));
            scene.target = anchorEase(local, scene.linger, scene.anchor);

            let outside = 0;
            if (y < scene.start) outside = scene.start - y;
            // The last scene holds through the tail instead of fading to an empty stage.
            else if (y > scene.end && i < scenes.length - 1) outside = y - scene.end;

            const opacity = smooth(1 - outside / fade);
            scene.el.style.opacity = opacity;
            scene.visible = opacity > 0.001;
            scene.el.style.zIndex = (i === topmost) ? '20' : String(10 + Math.round(opacity * 5));

            // Until the clip paints, give the poster a slow push-in so a slow
            // connection still reads as motion rather than a frozen image.
            if (!scene.ready) {
                const scale = reduceMotion ? 1 : 1.03 + local * 0.12;
                scene.still.style.transform = `scale(${scale.toFixed(3)})`;
            }
        });

        if (topmost !== activeIndex) {
            activeIndex = topmost;
            sections.forEach((s, i) => s.classList.toggle('active', i === topmost));
            if (CONFIG.navFollowsScroll) {
                navLinks.forEach((l, i) => l.classList.toggle('active', i === topmost));
            }
        }

        if (reduceMotion) {
            scenes.forEach(scene => { scene.current = scene.target; });
        }

        ticking = false;
    }

    /* ------------------------------------------------------------------- clips -- */

    function loadClip(scene) {
        // Reduced motion never fetches video at all — the posters carry the page.
        if (reduceMotion || scene.loading || !scene.clip) return;
        scene.loading = true;

        const url = (isMobile() && scene.clipMobile) ? scene.clipMobile : scene.clip;

        fetch(url)
            .then(res => res.ok ? res.blob() : Promise.reject(new Error(`HTTP ${res.status}`)))
            .then(blob => {
                const video = document.createElement('video');
                video.className = 'scene__video';
                video.muted = true;
                video.playsInline = true;
                video.preload = 'auto';
                video.setAttribute('muted', '');
                video.setAttribute('playsinline', '');
                video.src = URL.createObjectURL(blob);

                video.addEventListener('loadedmetadata', () => { scene.ready = true; read(); });
                // Reveal only once a real frame has painted.
                video.addEventListener('seeked', () => { scene.el.classList.add('has-clip'); }, { once: true });
                video.addEventListener('loadeddata', () => {
                    try { video.pause(); } catch (e) {}
                    if (userReady) prime(video);
                });

                scene.el.appendChild(video);
                scene.video = video;
            })
            .catch(err => {
                // Deliberately not retried: the scroll handler would re-enter this
                // on every event and turn one 404 into a request storm. The poster
                // stays up, which is a survivable degradation.
                console.warn('Clip failed, keeping poster:', url, err.message);
            });
    }

    // iOS will not decode a muted video that has never played. Prime on the first
    // gesture so the first seek paints instead of showing black.
    function prime(video) {
        if (!isMobile() || !video) return;
        try {
            const p = video.play();
            if (p && p.then) p.then(() => { try { video.pause(); } catch (e) {} }).catch(() => {});
        } catch (e) {}
    }

    function onFirstGesture() {
        if (userReady) return;
        userReady = true;
        scenes.forEach(scene => prime(scene.video));
    }

    /* -------------------------------------------------------------------- tick -- */

    function tick() {
        // Coarser on phones: every seek is a decode, and a phone decoder walks
        // frames from the nearest keyframe to get there.
        const epsilon = isMobile() ? 0.02 : 0.008;

        for (const scene of scenes) {
            const video = scene.video;
            if (!video || !scene.ready) continue;
            if (video.seeking) continue;
            if (!scene.visible && Math.abs(scene.current - scene.target) < 0.002) continue;

            scene.current += (scene.target - scene.current) * CONFIG.ease;
            const time = clamp(scene.current, 0, 0.999) * (video.duration || 1);
            if (Math.abs(video.currentTime - time) > epsilon) {
                try { video.currentTime = time; } catch (e) {}
            }
        }

        requestAnimationFrame(tick);
    }

    /* --------------------------------------------------------------- navigation -- */

    function setupNavigation() {
        const byId = new Map();
        sections.forEach((section, i) => { if (section.id) byId.set(section.id, i); });

        document.querySelectorAll('a[href^="#"]').forEach(link => {
            const id = link.getAttribute('href').slice(1);
            if (!byId.has(id)) return;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const index = byId.get(id);
                navLinks.forEach((l, i) => l.classList.toggle('active', i === index));
                const scene = scenes[index];
                window.scrollTo({
                    top: scene.start + (scene.end - scene.start) * 0.5,
                    behavior: reduceMotion ? 'auto' : 'smooth',
                });
            });
        });

        const backToTop = document.getElementById('backToTopBtn');
        if (backToTop) {
            backToTop.addEventListener('click', () => {
                navLinks.forEach((l, i) => l.classList.toggle('active', i === 0));
                window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            });
        }
    }

    /* ---------------------------------------------------------------------- css -- */

    function injectCSS() {
        if (document.getElementById('scrub-css')) return;

        const css = `
        .scene-stage { position: fixed; inset: 0; z-index: 1; pointer-events: none; }
        .scene { position: absolute; inset: 0; opacity: 0; overflow: hidden; will-change: opacity; }
        .scene__video, .scene__still {
            position: absolute; inset: 0; width: 100%; height: 100%;
            object-fit: cover; object-position: center 42%;
        }
        .scene__still { will-change: transform; }
        .scene.has-clip .scene__still { opacity: 0; }
        .scene__video { z-index: 1; }
        @media (max-width: 860px) {
            .scene__video, .scene__still { object-position: center 46%; }
        }
        /* Portrait crops a 16:9 clip hard; keep the focal subject in frame. */
        @media (max-width: 860px) and (orientation: portrait) {
            .scene__video, .scene__still { object-position: center 44%; }
        }
        @media (prefers-reduced-motion: reduce) {
            .scene__still { transform: none !important; }
        }`;

        // A cascade layer loses to unlayered rules, so anything the page sets in
        // style.css overrides these defaults no matter which file loads first.
        const style = document.createElement('style');
        style.id = 'scrub-css';
        style.textContent = '@layer scrub {\n' + css + '\n}';
        document.head.appendChild(style);
    }

    // Started last: read() uses the const helpers declared above, which are in
    // the temporal dead zone until their declarations have run.
    if (sections.length) init();
}
