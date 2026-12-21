import { SKY_FRAMES, SKY_HOURS } from '@/data/story';
import { PinnedSection } from '@/components/ui/PinnedSection';

/** Scroll is time: the page becomes the sky, a sun runs a 24-hour dial. */
export function SkyClock() {
    return (
        <PinnedSection block="sky" id="sky" labelledBy="sky-title">
            <div className="sky__bg" aria-hidden="true"></div>
            <p className="sky__numerals" aria-hidden="true" id="sky-numerals">05:00</p>
            <div className="sky__dial" aria-hidden="true">
                <svg className="dial" viewBox="0 0 400 400">
                    <circle className="dial__ring" cx="200" cy="200" r="188" />
                    <g className="dial__ticks" id="dial-ticks"></g>
                    <circle className="dial__sun" id="dial-sun" cx="200" cy="12" r="7" />
                </svg>
                <div className="porthole">
                    {SKY_FRAMES.map((img, i) => (
                        <img key={img} className={i === 0 ? 'porthole__img is-on' : 'porthole__img'} data-hour={i}
                             src={`/img/${img}.webp`} alt="" loading={i === 0 ? undefined : 'lazy'} decoding="async" />
                    ))}
                </div>
            </div>
            <div className="sky__caption">
                <h2 className="sky__title" id="sky-title">The sky over London, <em>by the hour</em></h2>
                <ol className="sky__hours" id="sky-hours">
                    {SKY_HOURS.map(h => <li key={h.at} data-at={h.at}><b>{h.at}</b> {h.text}</li>)}
                </ol>
            </div>
        </PinnedSection>
    );
}
