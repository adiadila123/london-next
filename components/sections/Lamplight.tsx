import { PinnedSection } from '@/components/ui/PinnedSection';

/** The pointer is a lamp; scrolling lights the street and counts the lamps. */
export function Lamplight() {
    return (
        <PinnedSection block="lamp" id="lamplight" labelledBy="lamp-title">
            <img className="lamp__img" src="/img/lamplight.webp" alt="A woman on the Embankment at night, street lamps lit, Big Ben gold behind her" decoding="async" loading="lazy" />
            <div className="lamp__dark" aria-hidden="true"></div>
            <div className="lamp__copy">
                <p className="lamp__count" aria-hidden="true"><span id="lamp-n">0</span></p>
                <h2 className="lamp__title" id="lamp-title">About 1,500 gas lamps <em>still burn in London.</em></h2>
                <p className="lamp__body">Most of them are in Westminster, and a small team of lamplighters still tends them one at a time. Move the light; scroll to bring up the rest of the street.</p>
            </div>
        </PinnedSection>
    );
}
