import { AIRPORTS } from '@/data/guide';

/** From each airport to town, on a split-flap board (rows drawn by guide.js). */
export function Arrivals() {
    return (
        <section className="arrivals" id="arrivals" aria-labelledby="arrivals-title">
            <header className="arrivals__head">
                <h2 className="arrivals__title" id="arrivals-title">Arrivals</h2>
                <p className="arrivals__lede">From the plane to the middle of town. Pick your airport.</p>
            </header>
            <div className="airports" role="tablist" aria-label="Airport">
                {AIRPORTS.map((a, i) => (
                    <button key={a.code} type="button" role="tab" className="airport" data-code={a.code}
                            aria-selected={i === 0 ? 'true' : 'false'} tabIndex={i === 0 ? undefined : -1}>{a.name} <b>{a.code}</b></button>
                ))}
            </div>
            <div className="board" role="tabpanel" aria-live="polite">
                <div className="board__row board__row--head" aria-hidden="true"><span>Service</span><span>To</span><span>Time</span><span>Fare</span><span>Good to know</span></div>
                <div id="board-rows"></div>
            </div>
            <p className="arrivals__small">Fares are approximate, as of December 2026, and change; check with TfL or the operator before you travel. Contactless cards work on the Elizabeth line, the Tube and the DLR.</p>
        </section>
    );
}
