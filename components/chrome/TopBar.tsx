import { CHAPTERS } from '@/data/film';
import { MotionToggle } from '@/components/ui/MotionToggle';
import { MoreMenu } from './MoreMenu';

function Logo() {
    return (
        <a className="logo" href="#top" id="logoLink" aria-label="London — back to the top">
            <svg className="logo-mark" viewBox="0 0 32 32" width="22" height="22" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.3" opacity="0.8" />
                <path d="M3 19c5-3 9 3 13 0s8-3 13 0" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            London
        </a>
    );
}

export function TopBar() {
    return (
        <header className="topbar" id="top">
            <Logo />
            <nav className="navbar-pill" id="chapters" aria-label="Chapters">
                {CHAPTERS.map((c, i) => (
                    <a key={c.id} href={`#${c.id}`} className={i === 0 ? 'nav-link active' : 'nav-link'}>{c.nav}</a>
                ))}
                <MoreMenu />
            </nav>
            <div className="topbar-end">
                <MotionToggle />
                <div className="clock" aria-hidden="true"><span id="clock-time">{CHAPTERS[0].time}</span><span className="clock-zone">GMT</span></div>
                <button className="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="chapters">
                    <span className="menu-btn__label">Chapters</span>
                    <span className="menu-btn__icon" aria-hidden="true"><i></i><i></i></span>
                </button>
            </div>
        </header>
    );
}
