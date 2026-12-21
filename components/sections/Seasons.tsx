/** Twelve months as columns: temperature, daylight, rain (built by guide.js). */
export function Seasons() {
    return (
        <section className="year" id="seasons" data-surface="paper" aria-labelledby="year-title">
            <header className="year__head">
                <h2 className="year__title" id="year-title">Pack <em>for it</em></h2>
                <p className="year__lede">Twelve months of London weather, as long-term averages. Pick a month.</p>
            </header>
            <div className="months" id="months" role="group" aria-label="Month"></div>
            <div className="month-detail" id="month-detail" aria-live="polite">
                <h3 className="month-detail__name" id="md-name"></h3>
                <p className="month-detail__facts" id="md-facts"></p>
                <p className="month-detail__pack" id="md-pack"></p>
            </div>
            <p className="year__key"><span className="key key--temp"></span>Daily low to high, °C <span className="key key--light"></span>Hours of daylight <span className="key key--rain"></span>Wet days</p>
        </section>
    );
}
