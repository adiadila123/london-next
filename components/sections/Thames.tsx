import { LANDMARKS, RIVER_PATH, type Landmark } from '@/data/story';
import { PinnedSection } from '@/components/ui/PinnedSection';

/** A point on the river with its picture card (opened by after.js). */
function LandmarkPoint({ l }: { l: Landmark }) {
    const tip = `tip-${l.id}`;
    return (
        <li data-at={l.at.toFixed(2)} data-min={l.min} data-side={l.side}>
            <button className="lm" type="button" aria-expanded="false" aria-controls={tip}>{l.name}</button>
            <div className="lm-tip" id={tip} role="tooltip">
                <img src={`/img/river/${l.id}.webp`} alt="" width="720" height="405" loading="lazy" decoding="async" />
                <div className="lm-tip__body">
                    <p className="lm-tip__min">{l.minLabel}</p>
                    <h3>{l.name}</h3>
                    <p>{l.text}</p>
                </div>
            </div>
        </li>
    );
}

/** The river draws itself; each landmark surfaces as the line reaches it. */
export function Thames() {
    return (
        <PinnedSection block="thames" id="thames" labelledBy="thames-title">
            <header className="thames__head">
                <h2 className="thames__title" id="thames-title">One river, <em>walked</em></h2>
                <p className="thames__walked"><span id="walk-min">0</span> min on foot</p>
            </header>
            <svg className="river" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <path className="river__bank" id="river-bank" d={RIVER_PATH} />
                <path className="river__line" id="river-line" d={RIVER_PATH} />
                <g id="river-marks"></g>
            </svg>
            <ul className="landmarks" id="landmarks">
                {LANDMARKS.map(l => <LandmarkPoint key={l.id} l={l} />)}
            </ul>
        </PinnedSection>
    );
}
