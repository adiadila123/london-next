import { RED_YEARS } from '@/data/story';
import { PinnedSection } from '@/components/ui/PinnedSection';

/** The city drains to grey, then one colour floods back from the bus. */
export function Red() {
    return (
        <PinnedSection block="red" id="red" labelledBy="red-title">
            <img className="red__img" src="/img/red/bus-mono.webp" alt="A stone street in black and white, a double-decker bus turning through it" decoding="async" loading="lazy" />
            <img className="red__img red__img--hold" src="/img/red/bus-red.webp" alt="" aria-hidden="true" decoding="async" loading="lazy" />
            <div className="red__field" aria-hidden="true"></div>
            <h2 className="red__title" id="red-title">
                <span className="red__a">London is grey stone,</span>
                <span className="red__b"><em>until it isn&apos;t.</em></span>
            </h2>
            <ol className="red__years">
                {RED_YEARS.map(y => <li key={y.year}><b>{y.year}</b><span>{y.text}</span></li>)}
            </ol>
        </PinnedSection>
    );
}
