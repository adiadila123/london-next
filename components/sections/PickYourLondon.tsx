import { FADERS } from '@/data/guide';

/** Three faders mix a neighbourhood; the nearest match is shown (guide.js). */
export function PickYourLondon() {
    return (
        <section className="mix" id="neighbourhoods" aria-labelledby="mix-title">
            <div className="mix__desk">
                <h2 className="mix__title" id="mix-title">Pick <em>your</em> London</h2>
                <p className="mix__lede">Where to stay, or where to spend a day. Set the faders.</p>
                <div className="faders">
                    {FADERS.map((f, i) => (
                        <label className="fader" key={f.label}>
                            <span className="fader__ends"><span>{f.from}</span><span>{f.to}</span></span>
                            <input type="range" min="0" max="100" defaultValue={f.value} data-axis={i} aria-label={f.label} />
                        </label>
                    ))}
                </div>
            </div>
            <article className="match" id="match" aria-live="polite">
                <div className="match__img"><img id="match-img" src="/img/southbank.webp" alt="" loading="lazy" decoding="async" /></div>
                <p className="match__code" id="match-code" aria-hidden="true">SE1</p>
                <h3 className="match__name" id="match-name">South Bank</h3>
                <ul className="match__why" id="match-why"></ul>
                <p className="match__tube" id="match-tube"></p>
            </article>
        </section>
    );
}
