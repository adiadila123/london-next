/* The six chapters of the scroll film. Each one is a scene: its clip,
   poster and pacing are read by the film engine from data attributes. */

export type Chapter = {
    id: string;
    time: string;          // the clock in the top bar reaches this as the chapter takes over
    nav: string;           // label in the chapter pill
    clip: string;          // name in /public/vid: <clip>.mp4, <clip>-m.mp4, <clip>.webp
    anchor: number;        // clip time (0..1) where the camera settles and a nav click lands
    scroll: number;        // viewport heights of scroll for this scene
    linger: number;        // 0..0.6, dwell mid-scene
    kicker: string;
    title: [string, string];   // second line is set in italic
    lede: string;
    facts?: { term: string; text: string }[];
    action?: { href: string; label: string; arrow: string };
    scrollHint?: boolean;
};

export const CHAPTERS: Chapter[] = [
    {
        id: 'arrival', time: '04:58', nav: 'Arrival', clip: 'arrival', anchor: 0.5, scroll: 1.8, linger: 0.2,
        kicker: '51.5072° N, 0.1276° W',
        title: ['One day in London,', 'starting from orbit.'],
        lede: 'Before sunrise the city is a net of orange light pulled tight around a single river. Scroll to fall through the cloud and spend the next eighteen hours on the ground.',
        action: { href: '#river', label: 'Begin the descent', arrow: '→' },
        scrollHint: true,
    },
    {
        id: 'river', time: '06:40', nav: 'River', clip: 'river', anchor: 0.45, scroll: 2.6, linger: 0.3,
        kicker: '06:40 · Westminster to the South Bank',
        title: ['The Thames is up', 'before anyone else.'],
        lede: "The sun comes up behind the Elizabeth Tower and lays a gold stripe across the water. Then it's east along the South Bank on foot, with the dome of St Paul's ahead the whole way.",
    },
    {
        id: 'streets', time: '10:15', nav: 'Streets', clip: 'streets', anchor: 0.31, scroll: 2.2, linger: 0.3,
        kicker: '10:15 · Bloomsbury',
        title: ['Red paint on wet', 'Portland stone.'],
        lede: "A double-decker brakes on a street still damp from the morning rain. A few minutes' walk away, a glass roof of more than three thousand panes covers the Great Court.",
        facts: [
            { term: 'The bus', text: 'Pillar-box red, two decks, open platform at the back.' },
            { term: 'The roof', text: 'A steel-and-glass lattice over the old reading room.' },
        ],
    },
    {
        id: 'market', time: '13:00', nav: 'Market', clip: 'market', anchor: 0.74, scroll: 2.0, linger: 0.35,
        kicker: '13:00 · Under the market roof',
        title: ['Lunch is sourdough', 'and a long table.'],
        lede: "Steam from the pans, the crust still crackling, a plate passed over the counter. Three friends share one bench and don't look at the time.",
    },
    {
        id: 'park', time: '17:30', nav: 'Park', clip: 'park', anchor: 0.5, scroll: 1.5, linger: 0.25,
        kicker: '17:30 · Lakeside path',
        title: ['Golden hour, under', 'an old plane tree.'],
        lede: 'Low sun comes through the leaves and onto the water. Close to half of London is green space, and this hour is when you notice it.',
    },
    {
        id: 'night', time: '21:45', nav: 'Night', clip: 'night', anchor: 0.77, scroll: 2.2, linger: 0.3,
        kicker: '21:45 · Victoria Embankment',
        title: ['The river is back where', 'the day started.'],
        lede: "Under the bridge arches, the City's towers come on one floor at a time. The cobbles are wet, the lamps are lit and Big Ben is gold again, this time against blue.",
        action: { href: '#arrival', label: 'Live it again', arrow: '↺' },
    },
];
