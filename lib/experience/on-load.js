// The engines were written as end-of-body scripts, so they listened for the
// window's load event. Under React they start after hydration, which can be
// after load has already fired: run the handler now in that case.
export function onLoad(fn) {
    if (document.readyState === 'complete') setTimeout(fn, 0);
    else window.addEventListener('load', fn, { once: true });
}
