import { PAIRS } from '@/data/guide';

/** The Tube diagram unbends into the real city; walk vs Tube times (guide.js). */
export function OnFoot() {
    return (
        <section className="foot" id="foot" data-surface="paper" aria-labelledby="foot-title">
            <div className="foot__pin">
                <div className="foot__copy">
                    <h2 className="foot__title" id="foot-title">Often faster <em>on foot</em></h2>
                    <p className="foot__lede">The Tube map is drawn for clarity, not distance. Scroll, and it unbends into the real streets: in the middle of town, many stations are a short walk apart.</p>
                    <div className="foot__pairs" role="group" aria-label="Pick two stations">
                        {PAIRS.map((p, i) => (
                            <button key={p.a + p.b} type="button" className="pair" data-a={p.a} data-b={p.b} data-tube={p.tube} aria-pressed={i === 0 ? 'true' : 'false'}>{p.label}</button>
                        ))}
                    </div>
                    <div className="foot__result" aria-live="polite">
                        <p className="race"><span className="race__label">Walk</span><span className="race__bar race__bar--walk" id="race-walk"></span><b id="race-walk-n">–</b></p>
                        <p className="race"><span className="race__label">Tube</span><span className="race__bar race__bar--tube" id="race-tube"></span><b id="race-tube-n">–</b></p>
                        <p className="foot__note" id="foot-note"></p>
                    </div>
                </div>
                <figure className="foot__map">
                    <svg id="tube" viewBox="0 0 1000 640" role="img" aria-labelledby="tube-desc">
                        <desc id="tube-desc">Central London Tube lines, first as a diagram and then at their true positions.</desc>
                        <g id="tube-lines"></g>
                        <line id="tube-walk" className="tube__walk" />
                        <g id="tube-stations"></g>
                    </svg>
                    <figcaption className="foot__mode"><span id="foot-mode">The diagram</span></figcaption>
                </figure>
            </div>
        </section>
    );
}
