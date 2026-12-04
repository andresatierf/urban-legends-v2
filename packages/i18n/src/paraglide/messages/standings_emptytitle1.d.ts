export { standings_emptytitle1 as "standings.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No standings yet" |
*
* @param {Standings_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_emptytitle1: ((inputs?: Standings_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
