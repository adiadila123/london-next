/** Motion on/off. Wired in lib/experience/after.js (saves the choice and reloads). */
export function MotionToggle() {
    return (
        <button className="motion-toggle" type="button" data-motion-toggle aria-pressed="true">
            Motion <span className="motion-toggle__state">On</span>
        </button>
    );
}
