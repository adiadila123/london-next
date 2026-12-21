import { RULES } from '@/data/guide';
import { PinnedSection } from '@/components/ui/PinnedSection';

/** The unwritten rules ride up an escalator. */
export function MindTheGap() {
    return (
        <PinnedSection block="gap" id="manners" labelledBy="gap-title">
            <div className="escalator" aria-hidden="true"><div className="escalator__steps"></div><div className="escalator__rail"></div></div>
            <h2 className="gap__title" id="gap-title">How not <em>to look like a tourist</em></h2>
            <ol className="rules" id="rules">
                {RULES.map(r => <li key={r.rule}><b>{r.rule}</b> {r.text}</li>)}
            </ol>
        </PinnedSection>
    );
}
