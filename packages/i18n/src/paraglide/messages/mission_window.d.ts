export { mission_window as "mission.window" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_WindowInputs = {
    start: NonNullable<unknown>;
    end: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{start} – {end}" |
*
* @param {Mission_WindowInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_window: ((inputs: Mission_WindowInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_WindowInputs, {
    locale?: "en" | "pt";
}, {}>;
