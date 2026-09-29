export { standings_emptybody1 as "standings.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Teams appear here, ranked by points, once they are created." |
*
* @param {Standings_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_emptybody1: ((inputs?: Standings_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
