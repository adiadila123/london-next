import type { ReactNode } from 'react';

type Props = {
    block: string;                 // BEM block: renders .block and .block__pin
    id: string;
    labelledBy: string;
    surface?: 'paper';             // the top bar turns paper over this section
    children: ReactNode;
};

/**
 * A scroll set piece: a tall section whose inner stage is sticky. The height
 * in CSS is the length of the effect; the script reads progress 0..1 from it.
 */
export function PinnedSection({ block, id, labelledBy, surface, children }: Props) {
    return (
        <section className={block} id={id} data-surface={surface} aria-labelledby={labelledBy}>
            <div className={`${block}__pin`}>{children}</div>
        </section>
    );
}
