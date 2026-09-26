export { competition_past as "competition.past" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_PastInputs = {};
/**
* | output |
* | --- |
* | "Past" |
*
* @param {Competition_PastInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_past: ((inputs?: Competition_PastInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_PastInputs, {
    locale?: "en" | "pt";
}, {}>;
