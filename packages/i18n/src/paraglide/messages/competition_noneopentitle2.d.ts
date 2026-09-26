export { competition_noneopentitle2 as "competition.noneOpenTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Noneopentitle2Inputs = {};
/**
* | output |
* | --- |
* | "No competition open" |
*
* @param {Competition_Noneopentitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_noneopentitle2: ((inputs?: Competition_Noneopentitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Noneopentitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
