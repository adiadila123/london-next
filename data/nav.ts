/* Everything the menus link to after the film. */

export type MoreLink = { href: string; label: string; hint: string };

export const MORE_GROUPS: { label: string; links: MoreLink[] }[] = [
    {
        label: 'The story',
        links: [
            { href: '#interlude', label: 'Interlude', hint: 'The day in words' },
            { href: '#sky', label: 'The sky', hint: 'By the hour' },
            { href: '#red', label: 'Red', hint: 'One colour' },
            { href: '#thames', label: 'The river', hint: 'Walked' },
            { href: '#lamplight', label: 'Lamplight', hint: 'After dark' },
            { href: '#frames', label: 'Contact sheet', hint: 'Twelve frames' },
            { href: '#portal', label: 'London', hint: 'Make it yours' },
        ],
    },
    {
        label: 'Practical',
        links: [
            { href: '#today', label: 'The light', hint: 'Sun, today' },
            { href: '#foot', label: 'On foot', hint: 'Faster than the Tube' },
            { href: '#arrivals', label: 'Arrivals', hint: 'From the airport' },
            { href: '#free', label: 'Free London', hint: 'Museums at £0' },
            { href: '#seasons', label: 'Pack for it', hint: 'Month by month' },
            { href: '#manners', label: 'Mind the gap', hint: 'Local rules' },
            { href: '#neighbourhoods', label: 'Neighbourhoods', hint: 'Pick yours' },
            { href: '#plan', label: 'Day pass', hint: 'Plan your day' },
        ],
    },
];

/** Footer links after the six chapters (those come from CHAPTERS). */
export const FOOTER_EXTRA: { href: string; label: string }[] = [
    { href: '#sky', label: 'The sky' },
    { href: '#red', label: 'Red' },
    { href: '#thames', label: 'The river' },
    { href: '#lamplight', label: 'Lamplight' },
    { href: '#frames', label: 'Contact sheet' },
    { href: '#arrivals', label: 'Arrivals' },
    { href: '#free', label: 'Free London' },
    { href: '#seasons', label: 'Pack for it' },
    { href: '#manners', label: 'Mind the gap' },
    { href: '#neighbourhoods', label: 'Neighbourhoods' },
    { href: '#portal', label: 'Make it yours' },
    { href: '#plan', label: 'Your day' },
];
