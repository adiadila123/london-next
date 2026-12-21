import { PinnedSection } from '@/components/ui/PinnedSection';

/** The city's name is a window: scroll flies through it, under the bridge. */
export function Portal() {
    return (
        <PinnedSection block="portal" id="portal" labelledBy="portal-title">
            <video className="portal__video" muted playsInline preload="none" poster="/vid/portal.webp" data-src="/vid/portal.mp4" aria-hidden="true"></video>
            <div className="portal__mask" aria-hidden="true">
                <p className="portal__word">{'LONDON'.split('').map((ch, i) => <span key={i}>{ch}</span>)}</p>
            </div>
            <h2 className="portal__end" id="portal-title">London. <em>Make it yours.</em></h2>
        </PinnedSection>
    );
}
