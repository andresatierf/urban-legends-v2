export { competition_emptytitle1 as "competition.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No competitions yet" |
*
* @param {Competition_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_emptytitle1: ((inputs?: Competition_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
