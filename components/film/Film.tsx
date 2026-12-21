import { CHAPTERS } from '@/data/film';
import { FilmChapter } from './FilmChapter';

/** The scroll film. lib/experience/film.js builds the video stage behind it. */
export function Film() {
    return (
        <div className="scroll-container">
            {CHAPTERS.map((c, i) => <FilmChapter key={c.id} chapter={c} first={i === 0} />)}
        </div>
    );
}
