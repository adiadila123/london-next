import { TopBar } from '@/components/chrome/TopBar';
import { Overlays } from '@/components/chrome/Overlays';
import { SiteFooter } from '@/components/chrome/SiteFooter';
import { Film } from '@/components/film/Film';
import { Interlude } from '@/components/sections/Interlude';
import { SkyClock } from '@/components/sections/SkyClock';
import { Today } from '@/components/sections/Today';
import { Red } from '@/components/sections/Red';
import { Thames } from '@/components/sections/Thames';
import { OnFoot } from '@/components/sections/OnFoot';
import { Lamplight } from '@/components/sections/Lamplight';
import { ContactSheet } from '@/components/sections/ContactSheet';
import { Arrivals } from '@/components/sections/Arrivals';
import { FreeLondon } from '@/components/sections/FreeLondon';
import { Seasons } from '@/components/sections/Seasons';
import { MindTheGap } from '@/components/sections/MindTheGap';
import { PickYourLondon } from '@/components/sections/PickYourLondon';
import { Portal } from '@/components/sections/Portal';
import { DayPass } from '@/components/sections/DayPass';
import { Experience } from '@/components/Experience';

export default function Home() {
    return (
        <>
            <TopBar />
            <Overlays />
            <Film />
            {/* After the film: ordinary document scroll, sticky set pieces. */}
            <main className="after" id="after">
                <Interlude />
                <SkyClock />
                <Today />
                <Red />
                <Thames />
                <OnFoot />
                <Lamplight />
                <ContactSheet />
                <Arrivals />
                <FreeLondon />
                <Seasons />
                <MindTheGap />
                <PickYourLondon />
                <Portal />
                <DayPass />
            </main>
            <SiteFooter />
            <Experience />
        </>
    );
}
