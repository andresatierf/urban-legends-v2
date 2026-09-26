export { section_yourteam1 as "section.yourTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_Yourteam1Inputs = {};
/**
* | output |
* | --- |
* | "Your team" |
*
* @param {Section_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_yourteam1: ((inputs?: Section_Yourteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_Yourteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
