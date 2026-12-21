import type { Chapter } from '@/data/film';
import { Button } from '@/components/ui/Button';

/** One chapter of the film: the copy, plus the clip settings the engine reads. */
export function FilmChapter({ chapter: c, first }: { chapter: Chapter; first: boolean }) {
    const Title = first ? 'h1' : 'h2';
    return (
        <section
            className={first ? 'section active' : 'section'}
            id={c.id}
            data-time={c.time}
            data-clip={`/vid/${c.clip}.mp4`}
            data-clip-mobile={`/vid/${c.clip}-m.mp4`}
            data-poster={`/vid/${c.clip}.webp`}
            data-anchor={String(c.anchor)}
            data-scroll={String(c.scroll)}
            data-linger={String(c.linger)}
        >
            <div className="editorial">
                <p className="kicker">{c.kicker}</p>
                <Title className="display-title">
                    <span className="line"><span>{c.title[0]}</span></span>
                    <span className="line"><span><em>{c.title[1]}</em></span></span>
                </Title>
                <p className="lede">{c.lede}</p>
                {c.facts && (
                    <dl className="facts">
                        {c.facts.map(f => <div key={f.term}><dt>{f.term}</dt><dd>{f.text}</dd></div>)}
                    </dl>
                )}
                {c.action && (
                    <div className="actions">
                        <Button href={c.action.href} label={c.action.label} arrow={c.action.arrow} />
                        {c.scrollHint && <span className="scroll-hint">Scroll <span aria-hidden="true">↓</span></span>}
                    </div>
                )}
            </div>
        </section>
    );
}
