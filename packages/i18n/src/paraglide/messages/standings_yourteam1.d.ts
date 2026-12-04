export { standings_yourteam1 as "standings.yourTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Yourteam1Inputs = {};
/**
* | output |
* | --- |
* | "Your team" |
*
* @param {Standings_Yourteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_yourteam1: ((inputs?: Standings_Yourteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Yourteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
