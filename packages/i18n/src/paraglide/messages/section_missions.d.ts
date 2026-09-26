export { section_missions as "section.missions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_MissionsInputs = {};
/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Section_MissionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_missions: ((inputs?: Section_MissionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_MissionsInputs, {
    locale?: "en" | "pt";
}, {}>;
