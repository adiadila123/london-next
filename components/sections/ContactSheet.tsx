import { FRAMES } from '@/data/story';
import { PinnedSection } from '@/components/ui/PinnedSection';

/** A projector: the strip runs past the gate; the frame in it fills the screen. */
export function ContactSheet() {
    return (
        <PinnedSection block="sheet" id="frames" labelledBy="sheet-title">
            <div className="screen" id="screen" aria-hidden="true"></div>
            <div className="beam" aria-hidden="true"></div>
            <p className="sheet__now" aria-live="off"><span className="sheet__tc" id="sheet-tc">{FRAMES[0].tc}</span><span className="sheet__cap" id="sheet-cap">{FRAMES[0].name}</span></p>
            <div className="gate" aria-hidden="true"></div>
            <header className="sheet__head">
                <h2 className="sheet__title" id="sheet-title">Contact <em>sheet</em></h2>
                <p className="sheet__count"><span id="sheet-n">01</span> / <span id="sheet-total">{String(FRAMES.length).padStart(2, '0')}</span></p>
            </header>
            <div className="strip" id="strip">
                {FRAMES.map(f => (
                    <figure className="cell" key={f.tc}>
                        <img src={`/img/${f.img}.webp`} alt={f.alt} loading="lazy" decoding="async" />
                        <figcaption><b>{f.tc}</b> {f.name}</figcaption>
                    </figure>
                ))}
            </div>
        </PinnedSection>
    );
}
