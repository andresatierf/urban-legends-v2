export { section_managemissions1 as "section.manageMissions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_Managemissions1Inputs = {};
/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Section_Managemissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_managemissions1: ((inputs?: Section_Managemissions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_Managemissions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
