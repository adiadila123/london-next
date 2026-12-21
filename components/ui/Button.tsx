import type { ReactNode } from 'react';

type Props = { label: ReactNode; arrow: string } & (
    | { href: string; type?: never; id?: string }
    | { href?: never; type: 'button' | 'submit'; id?: string }
);

/** The site's one button: a label and an arrow glyph that slides on hover. */
export function Button({ label, arrow, href, type, id }: Props) {
    const inner = <>{label} <span className="btn__arrow" aria-hidden="true">{arrow}</span></>;
    if (href) return <a href={href} className="btn" id={id}>{inner}</a>;
    return <button className="btn" type={type} id={id}>{inner}</button>;
}
