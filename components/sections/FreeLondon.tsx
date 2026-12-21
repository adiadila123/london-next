import { MUSEUMS, type Museum } from '@/data/guide';

/** One frame on the gallery wall; its price tag turns to "Free" in view. */
function MuseumFrame({ m }: { m: Museum }) {
    return (
        <article className={`frame frame--${m.key}`}>
            <p className="frame__where">{m.where}</p>
            <h3>{m.name}</h3>
            <p className="frame__what">{m.what}</p>
            <p className="frame__when">{m.when}</p>
            <p className="tag"><span className="tag__was">{m.was}</span><span className="tag__now">Free</span></p>
        </article>
    );
}

export function FreeLondon() {
    return (
        <section className="free" id="free" aria-labelledby="free-title">
            <header className="free__head">
                <h2 className="free__title" id="free-title">The best rooms in town <em>cost nothing</em></h2>
                <p className="free__lede">London&apos;s national museums are free to walk into. Special exhibitions usually charge, and some need a free timed ticket at busy times.</p>
            </header>
            <div className="wall">
                {MUSEUMS.map(m => <MuseumFrame key={m.key} m={m} />)}
            </div>
            <p className="free__small">Hours as of December 2026; they change for events, so check the museum&apos;s site on the day.</p>
        </section>
    );
}
