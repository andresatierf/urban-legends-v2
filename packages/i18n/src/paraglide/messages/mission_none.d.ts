export { mission_none as "mission.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_NoneInputs = {};
/**
* | output |
* | --- |
* | "No missions yet. They show up here once the organisers open them." |
*
* @param {Mission_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_none: ((inputs?: Mission_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
