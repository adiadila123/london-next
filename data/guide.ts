/* Content of the practical sections. Data the scripts compute from (fares,
   weather, neighbourhoods, stations) stays in lib/experience/guide.js. */

export const PAIRS: { a: string; b: string; tube: number; label: string }[] = [
    { a: 'leicester', b: 'covent', tube: 9, label: 'Leicester Square → Covent Garden' },
    { a: 'embankment', b: 'charingx', tube: 7, label: 'Embankment → Charing Cross' },
    { a: 'holborn', b: 'covent', tube: 8, label: 'Holborn → Covent Garden' },
    { a: 'piccadilly', b: 'leicester', tube: 8, label: 'Piccadilly Circus → Leicester Square' },
    { a: 'waterloo', b: 'westminster', tube: 8, label: 'Waterloo → Westminster' },
    { a: 'westminster', b: 'stpauls', tube: 20, label: "Westminster → St Paul's" },
];

export const AIRPORTS: { code: string; name: string }[] = [
    { code: 'LHR', name: 'Heathrow' },
    { code: 'LGW', name: 'Gatwick' },
    { code: 'STN', name: 'Stansted' },
    { code: 'LTN', name: 'Luton' },
    { code: 'LCY', name: 'City' },
];

export type Museum = { key: string; where: string; name: string; what: string; when: string; was: string };
export const MUSEUMS: Museum[] = [
    { key: 'a', where: 'Bloomsbury', name: 'British Museum', what: 'The Rosetta Stone, the Parthenon sculptures, two million years of things people made.', when: 'Daily. Some galleries stay open later on Fridays.', was: 'Admission £ —' },
    { key: 'b', where: 'Trafalgar Square', name: 'National Gallery', what: "Van Gogh's Sunflowers, Turner's Fighting Temeraire.", when: 'Daily. Fridays until 9pm.', was: 'Admission £ —' },
    { key: 'c', where: 'Bankside', name: 'Tate Modern', what: 'A power station turned gallery; the Turbine Hall alone is worth the walk.', when: 'Daily. Lates on the last Friday of the month.', was: 'Admission £ —' },
    { key: 'd', where: 'South Kensington', name: 'V&A', what: 'Fashion, furniture, jewellery and the cast courts.', when: 'Daily. Fridays until 10pm.', was: 'Admission £ —' },
    { key: 'e', where: 'South Kensington', name: 'Natural History Museum', what: 'Hope, the blue whale skeleton, hangs over the main hall.', when: 'Daily.', was: 'Admission £ —' },
    { key: 'f', where: 'South Kensington', name: 'Science Museum', what: 'Steam engines, rockets and the Apollo 10 command module.', when: 'Daily.', was: 'Admission £ —' },
    { key: 'g', where: 'The City', name: 'Sky Garden', what: 'A garden at the top of a tower, with the river laid out below.', when: 'Free, but book a slot online in advance.', was: 'Entry £ —' },
    { key: 'h', where: 'Buckingham Palace', name: 'Changing the Guard', what: 'Bands and bearskins, late morning.', when: 'Not every day: check the schedule before you go.', was: 'Ticket £ —' },
];

export const RULES: { rule: string; text: string }[] = [
    { rule: 'Stand on the right.', text: 'On escalators the left side is for walking.' },
    { rule: 'Tap in, tap out.', text: 'Use the same card or phone at both ends. In 2026, travel in Zones 1–2 is capped at £8.90 a day.' },
    { rule: 'One card, all day.', text: 'Each card is capped on its own, so switching cards or phones means paying twice.' },
    { rule: 'Let them off first.', text: 'Stand to the side of the doors, then board.' },
    { rule: 'Buses take no cash.', text: 'Tap when you get on, not when you get off. A second bus within an hour is free.' },
    { rule: 'Look right.', text: 'Traffic comes from the right, and it says so on the kerb.' },
    { rule: 'Read the bill.', text: 'Many restaurants add a service charge, often 12.5%; no need to tip twice. In pubs, order at the bar.' },
    { rule: 'Mind the gap.', text: 'Some platforms curve, and the gap is real.' },
];

export const FADERS: { from: string; to: string; value: number; label: string }[] = [
    { from: 'Quiet', to: 'Lively', value: 50, label: 'Quiet to lively' },
    { from: 'Old London', to: 'New London', value: 40, label: 'Old to new London' },
    { from: 'Thrifty', to: 'Treat yourself', value: 50, label: 'Thrifty to treat yourself' },
];
