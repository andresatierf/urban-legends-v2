export { missions_window as "missions.window" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_WindowInputs = {};
/**
* | output |
* | --- |
* | "Window" |
*
* @param {Missions_WindowInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_window: ((inputs?: Missions_WindowInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_WindowInputs, {
    locale?: "en" | "pt";
}, {}>;
