/** Loader, scrim, film grain and the progress rail: fixed layers over the film. */
export function Overlays() {
    return (
        <>
            <div id="loader">
                <p className="loader-word">London</p>
                <div className="loader-line"><span id="loader-bar"></span></div>
                <p id="loader-text">Loading 0%</p>
            </div>
            <div className="scrim"></div>
            <div className="grain" aria-hidden="true"></div>
            <div className="rail" aria-hidden="true"><div className="rail__fill" id="rail-fill"></div></div>
        </>
    );
}
