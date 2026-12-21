import { MORE_GROUPS } from '@/data/nav';

/** "After the film": the dropdown of every section below the film. */
export function MoreMenu() {
    return (
        <div className="more" id="more">
            <button className="more__btn" id="moreBtn" type="button" aria-expanded="false" aria-controls="more-list">
                After the film<span className="more__chev" aria-hidden="true"></span>
            </button>
            <div className="more__list" id="more-list">
                {MORE_GROUPS.map(group => (
                    <div className="more__group" key={group.label}>
                        <p className="more__label">{group.label}</p>
                        <ul>
                            {group.links.map(link => (
                                <li key={link.href}>
                                    <a className="more__link" href={link.href}><span>{link.label}</span><small>{link.hint}</small></a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
