export { standings_showinstandings2 as "standings.showInStandings" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Showinstandings2Inputs = {};
/**
* | output |
* | --- |
* | "Show in standings" |
*
* @param {Standings_Showinstandings2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_showinstandings2: ((inputs?: Standings_Showinstandings2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Showinstandings2Inputs, {
    locale?: "en" | "pt";
}, {}>;
