export { section_myteam1 as "section.myTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_Myteam1Inputs = {};
/**
* | output |
* | --- |
* | "My team" |
*
* @param {Section_Myteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_myteam1: ((inputs?: Section_Myteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_Myteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
