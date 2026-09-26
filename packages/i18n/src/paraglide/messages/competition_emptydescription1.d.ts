export { competition_emptydescription1 as "competition.emptyDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Emptydescription1Inputs = {};
/**
* | output |
* | --- |
* | "Competitions will show up here once they open." |
*
* @param {Competition_Emptydescription1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_emptydescription1: ((inputs?: Competition_Emptydescription1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Emptydescription1Inputs, {
    locale?: "en" | "pt";
}, {}>;
