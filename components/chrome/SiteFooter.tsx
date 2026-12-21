import { CHAPTERS } from '@/data/film';
import { FOOTER_EXTRA } from '@/data/nav';
import { MotionToggle } from '@/components/ui/MotionToggle';

export function SiteFooter() {
    const links = [...CHAPTERS.map(c => ({ href: `#${c.id}`, label: c.nav })), ...FOOTER_EXTRA];
    return (
        <footer className="site-footer">
            <div className="footer-inner">
                <p className="footer-display">Same river, <em>tomorrow.</em></p>
                <p className="footer-tagline">A scroll film in six chapters, about eighteen hours long, from orbit to the Embankment.</p>
                <nav className="footer-nav" aria-label="Footer">
                    {links.map(l => <a key={l.href + l.label} href={l.href}>{l.label}</a>)}
                </nav>
                <div className="footer-bottom">
                    <p>&copy; 2026 · A day in London</p>
                    <MotionToggle />
                    <button className="back-to-top" id="backToTopBtn" type="button">
                        Top <span aria-hidden="true">↑</span>
                    </button>
                </div>
            </div>
        </footer>
    );
}
