export { competition_listempty1 as "competition.listEmpty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Listempty1Inputs = {};
/**
* | output |
* | --- |
* | "No competitions yet." |
*
* @param {Competition_Listempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_listempty1: ((inputs?: Competition_Listempty1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Listempty1Inputs, {
    locale?: "en" | "pt";
}, {}>;
