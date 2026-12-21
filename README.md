# London — scroll film (Next.js)

Versiunea Next.js a site-ului din `../London`. Arată și se comportă identic.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structură

```
app/
  layout.tsx            <html>, fonturi, scriptul care rulează înainte de randare (Motion off, scroll la început)
  page.tsx              ordinea secțiunilor
components/
  ui/                   piese refolosibile
    PinnedSection.tsx   secțiune înaltă cu scenă sticky (.block + .block__pin)
    Button.tsx          butonul .btn cu săgeată (link sau <button>)
    MotionToggle.tsx    comutatorul Motion
  chrome/               TopBar, MoreMenu (dropdown „After the film”), Overlays (loader, grain, rail), SiteFooter
  film/                 Film + FilmChapter (un capitol al filmului, din data/film.ts)
  sections/             câte o componentă pentru fiecare secțiune de după film
  Experience.tsx        client component: pornește motoarele după hidratare
data/                   tot conținutul (capitole, meniu, râu, cadre, muzee, reguli…)
lib/experience/         comportamentul: film.js, story.js, after.js, guide.js (aceleași ca în site-ul static)
styles/                 style.css și guide.css, neschimbate
public/                 vid/, img/, grain.svg
```

## Cum adaugi ceva

- **Un capitol nou în film:** adaugi un obiect în `data/film.ts` și clipurile în `public/vid/`.
  Meniul, subsolul și ceasul se actualizează singure.
- **Un punct nou pe râu, un cadru în Contact sheet, o regulă, un muzeu:** adaugi un rând în `data/`.
- **O secțiune nouă cu scroll:** folosești `<PinnedSection block="nume">`.
  Progresul 0..1 îl citești ca în `lib/experience/after.js` (vezi și `EFECTE.pdf`).

Markup-ul e randat pe server și nu se mai re-randează. Scripturile din `lib/experience` preiau DOM-ul o singură dată,
la fel ca în site-ul static. De aceea `reactStrictMode` e oprit: în dezvoltare, React ar porni efectele de două ori.
