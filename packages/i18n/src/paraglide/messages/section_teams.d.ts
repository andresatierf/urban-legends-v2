export { section_teams as "section.teams" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_TeamsInputs = {};
/**
* | output |
* | --- |
* | "Teams" |
*
* @param {Section_TeamsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_teams: ((inputs?: Section_TeamsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_TeamsInputs, {
    locale?: "en" | "pt";
}, {}>;
