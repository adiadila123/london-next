'use client';

import { useEffect } from 'react';
import { initFilm } from '@/lib/experience/film';
import { initStory } from '@/lib/experience/story';
import { initAfter } from '@/lib/experience/after';
import { initGuide } from '@/lib/experience/guide';

let started = false;

/**
 * Starts the scroll engines once the page is hydrated, in the same order the
 * static site loaded its scripts. The markup is server-rendered and never
 * re-renders, so the engines can own the DOM from here on.
 */
export function Experience() {
    useEffect(() => {
        if (started) return;
        started = true;
        initFilm();
        initStory();
        initAfter();
        initGuide();
    }, []);
    return null;
}
