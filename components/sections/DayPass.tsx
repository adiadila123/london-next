import type { CSSProperties } from 'react';
import { AXIS_HOURS, MOMENTS } from '@/data/story';
import { Button } from '@/components/ui/Button';

const v = (name: string, value: number) => ({ [name]: value } as CSSProperties);

/** Pick moments on a 24-hour line; get your day printed as a stub (after.js). */
export function DayPass() {
    return (
        <section className="pass" id="plan" data-surface="paper" aria-labelledby="pass-title">
            <h2 className="pass__title" id="pass-title">Your day, <em>on one line</em></h2>
            <p className="pass__hint">Tap the moments you want. Each one sits at the hour it looks best; we leave twenty minutes to get between them.</p>

            <form className="pass__form" id="planner" noValidate>
                <div className="track" role="group" aria-label="Moments of the day" aria-describedby="planner-error">
                    <div className="track__axis" aria-hidden="true">
                        {AXIS_HOURS.map(h => <span key={h} style={v('--h', h)}>{String(h).padStart(2, '0')}</span>)}
                    </div>
                    {MOMENTS.map(m => (
                        <button key={m.stop} type="button" className="moment" data-stop={m.stop} aria-pressed={m.on ? 'true' : 'false'} style={v('--t', m.t)}>
                            <i></i><span>{m.label}</span>
                        </button>
                    ))}
                </div>
                <div className="pass__row">
                    <fieldset className="pace-set">
                        <legend>Pace</legend>
                        <label className="pace"><input type="radio" name="pace" value="slow" defaultChecked /><span>Slow</span></label>
                        <label className="pace"><input type="radio" name="pace" value="brisk" /><span>Brisk</span></label>
                    </fieldset>
                    <Button type="submit" label="Print my day" arrow="→" />
                </div>
                <p className="pass__error" id="planner-error" role="alert" hidden>Pick at least two moments to make a day of it.</p>
            </form>

            <div className="stub" id="planner-result" aria-live="polite" hidden>
                <div className="stub__side" aria-hidden="true"><span>London</span><span id="stub-date"></span></div>
                <div className="stub__body">
                    <p className="stub__label">One day · <span id="stub-count"></span></p>
                    <ol className="itinerary" id="itinerary"></ol>
                    <div className="stub__actions">
                        <Button type="button" id="copyPlan" label="Copy my day" arrow="⧉" />
                        <span className="stub__status" id="copy-status" role="status"></span>
                    </div>
                </div>
            </div>
        </section>
    );
}
