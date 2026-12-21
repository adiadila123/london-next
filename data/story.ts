/* Content of the set pieces after the film. Behaviour lives in
   lib/experience; this is only what they say and show. */

export const INTERLUDE =
    "London doesn't happen all at once. It happens in hours, along one river, one frame at a time. Here is the same day again, taken apart.";

/** The sky clock: porthole frames in order, then one caption per hour. */
export const SKY_FRAMES = ['clouds', 'westminster', 'southbank', 'bus', 'greatcourt', 'table', 'park', 'bridge', 'embankment'];

export const SKY_HOURS: { at: string; text: string }[] = [
    { at: '05:00', text: 'The river shows through the cloud before the streets do.' },
    { at: '06:40', text: 'Sun behind the Elizabeth Tower. In June it rises before five; in December, after eight.' },
    { at: '07:30', text: "East along the South Bank, St Paul's ahead the whole way." },
    { at: '10:00', text: 'Top deck, front seat. The cheapest tour of the city.' },
    { at: '11:00', text: 'Under the Great Court roof. No two panes are the same shape.' },
    { at: '13:00', text: 'One bench, three friends, nobody checking the time.' },
    { at: '17:30', text: 'The park goes gold. In December this hour arrives before four.' },
    { at: '21:10', text: 'A bridge arch frames the City for free.' },
    { at: '21:45', text: 'Back on the Embankment. The day closes where it opened.' },
];

export const RED_YEARS: { year: string; text: string }[] = [
    { year: '1874', text: 'Pillar boxes settle on red, so you can spot one from across the street.' },
    { year: '1907', text: 'The London General Omnibus Company paints its buses red to stand out from rivals.' },
    { year: '1926', text: 'The red telephone kiosk arrives, designed by Giles Gilbert Scott.' },
];

/** The river walk. `at` is how far along the drawn line (0..1) the point sits. */
export type Landmark = {
    id: string; at: number; min: number; side: 'above' | 'below';
    name: string; minLabel: string; text: string;
};
export const RIVER_PATH =
    'M 40 520 C 180 540 230 300 360 230 C 480 165 560 300 700 300 C 840 300 900 200 1040 200 C 1180 200 1240 330 1380 350 C 1470 362 1530 330 1580 300';
export const LANDMARKS: Landmark[] = [
    { id: 'westminster', at: 0.05, min: 0, side: 'below', name: 'Westminster Bridge', minLabel: 'Start',
      text: 'Start on the south side. The Houses of Parliament and the Elizabeth Tower face you across the water, with the London Eye at your shoulder.' },
    { id: 'southbank', at: 0.27, min: 12, side: 'above', name: 'Waterloo & the South Bank', minLabel: 'About 12 min on foot',
      text: 'The riverside path runs east past the Southbank Centre and the National Theatre, with the water on your left the whole way.' },
    { id: 'stpauls', at: 0.5, min: 25, side: 'above', name: "St Paul's, across the water", minLabel: 'About 25 min on foot',
      text: "Wren's dome sits on the north bank. The Millennium Bridge lines up with it, so you can cross straight to the steps." },
    { id: 'londonbridge', at: 0.73, min: 38, side: 'below', name: 'London Bridge', minLabel: 'About 38 min on foot',
      text: "The oldest crossing point in the city: there has been a bridge here since Roman times. The span is plain; the view east to the City's towers isn't." },
    { id: 'towerbridge', at: 0.94, min: 50, side: 'above', name: 'Tower Bridge', minLabel: 'About 50 min on foot',
      text: 'The walk ends at the bascule bridge, opened in 1894. Its roadway still lifts to let tall ships through.' },
];

/** Contact sheet frames: image, alt text, timecode in the film, caption. */
export const FRAMES: { img: string; alt: string; tc: string; name: string }[] = [
    { img: 'clouds', alt: 'Cloud breaking over the Thames basin at dawn', tc: '00:00:04:06', name: 'Descent' },
    { img: 'westminster', alt: 'Westminster and the London Eye silhouetted at sunrise', tc: '00:00:09:15', name: 'Sunrise' },
    { img: 'southbank', alt: "A woman walking the South Bank towards St Paul's", tc: '00:00:17:15', name: 'South Bank' },
    { img: 'bus', alt: 'A red double-decker on a wet stone street', tc: '00:00:23:18', name: 'The bus' },
    { img: 'facade', alt: 'A columned museum facade with red banners', tc: '00:00:26:12', name: 'Columns' },
    { img: 'greatcourt', alt: 'A courtyard beneath a tessellated glass roof', tc: '00:00:29:18', name: 'Glass roof' },
    { img: 'bread', alt: 'A sourdough loaf on a market counter', tc: '00:00:31:24', name: 'The loaf' },
    { img: 'vendor', alt: 'A vendor passing a plate across a market stall', tc: '00:00:33:06', name: 'Over the counter' },
    { img: 'table', alt: 'Three friends laughing at a long market table', tc: '00:00:38:06', name: 'The long table' },
    { img: 'park', alt: 'A woman on a lakeside path at golden hour', tc: '00:00:43:06', name: 'Golden hour' },
    { img: 'bridge', alt: 'The City skyline framed by a bridge arch at dusk', tc: '00:00:47:18', name: 'Under the arch' },
    { img: 'embankment', alt: 'A woman on the Embankment at night with Big Ben lit behind', tc: '00:00:53:12', name: 'Embankment' },
];

/** Day pass: the moments on the 24-hour line. `t` is the hour as a decimal. */
export const MOMENTS: { stop: string; t: number; label: string; on: boolean }[] = [
    { stop: 'river', t: 6.67, label: 'Westminster at sunrise', on: true },
    { stop: 'southbank', t: 7.5, label: 'South Bank walk', on: false },
    { stop: 'bus', t: 10, label: 'Top deck through Bloomsbury', on: true },
    { stop: 'court', t: 11, label: 'The Great Court', on: false },
    { stop: 'market', t: 13, label: 'Lunch at the market', on: true },
    { stop: 'park', t: 17.5, label: 'Park at golden hour', on: false },
    { stop: 'night', t: 21.75, label: 'Embankment after dark', on: true },
];
export const AXIS_HOURS = [5, 9, 13, 17, 21, 23];
