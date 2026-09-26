export { section_standings as "section.standings" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_StandingsInputs = {};
/**
* | output |
* | --- |
* | "Standings" |
*
* @param {Section_StandingsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_standings: ((inputs?: Section_StandingsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_StandingsInputs, {
    locale?: "en" | "pt";
}, {}>;
