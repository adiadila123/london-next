import { INTERLUDE } from '@/data/story';

/** The words light up as the sentence is read (split into words by after.js). */
export function Interlude() {
    return (
        <section className="interlude" id="interlude" data-surface="paper" aria-labelledby="interlude-title">
            <h2 className="interlude__text" id="interlude-title" data-words>{INTERLUDE}</h2>
        </section>
    );
}
