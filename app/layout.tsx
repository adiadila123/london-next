import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/style.css';
import '@/styles/guide.css';

export const metadata: Metadata = {
    title: 'London — one day, from orbit to the Embankment at night',
    description: 'A scroll-driven film of a single London day: Westminster at sunrise, a red bus on wet stone, bread at the market, the park at golden hour and the river after dark.',
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    themeColor: '#0a1220',
};

// Runs before anything paints: applies a saved "Motion off" choice so the
// engines and CSS start in simple mode with no flash of animation, and always
// opens on the first frame of the film unless a #link was followed.
const BOOT = `
document.documentElement.classList.add('js');
try { if (localStorage.getItem('motion') === 'off') document.documentElement.classList.add('motion-off'); } catch (e) {}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) window.scrollTo(0, 0);
`;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: BOOT }} />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                {/* eslint-disable-next-line @next/next/no-page-custom-font */}
                <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Libre+Caslon+Display&family=Libre+Caslon+Text:ital@1&display=swap" rel="stylesheet" />
            </head>
            <body>{children}</body>
        </html>
    );
}
