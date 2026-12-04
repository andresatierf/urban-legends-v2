export { standings_finaltitle1 as "standings.finalTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Finaltitle1Inputs = {};
/**
* | output |
* | --- |
* | "Final standings" |
*
* @param {Standings_Finaltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_finaltitle1: ((inputs?: Standings_Finaltitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Finaltitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
