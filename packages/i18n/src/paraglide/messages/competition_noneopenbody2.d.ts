export { competition_noneopenbody2 as "competition.noneOpenBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Noneopenbody2Inputs = {};
/**
* | output |
* | --- |
* | "There's no competition open to you right now. Switch to a past one, or check back when registration opens." |
*
* @param {Competition_Noneopenbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_noneopenbody2: ((inputs?: Competition_Noneopenbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Noneopenbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
