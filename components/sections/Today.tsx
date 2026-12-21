/** A day over the skyline: the real sun for a chosen date (guide.js). */
export function Today() {
    return (
        <section className="today" id="today" aria-labelledby="today-title">
            <div className="today__stage" id="today-stage">
                <div className="today__pin" id="today-pin">
                    <div className="today__sky" aria-hidden="true"></div>
                    <div className="today__stars" aria-hidden="true"></div>
                    <div className="today__sun" aria-hidden="true"></div>
                    <svg className="today__city" id="today-city" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"></svg>
                    <div className="today__river" aria-hidden="true"><span className="today__glint"></span></div>
                    <div className="today__head">
                        <h2 className="today__title" id="today-title">When the light <em>is best</em></h2>
                        <p className="today__lede">Scroll through a day over London: the real sun, for the date you choose.</p>
                        <label className="today__date"><span>Your day in London</span><input type="date" id="today-date" /></label>
                    </div>
                    <p className="today__clock" aria-hidden="true"><span className="today__time" id="today-clock">12:00</span><span className="today__phase" id="today-phase">Daylight</span><span className="today__fact" id="today-fact"></span></p>
                </div>
            </div>
        </section>
    );
}
