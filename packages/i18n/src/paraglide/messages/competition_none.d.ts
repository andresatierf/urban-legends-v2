export { competition_none as "competition.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_NoneInputs = {};
/**
* | output |
* | --- |
* | "No competitions yet. They show up here once they open." |
*
* @param {Competition_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_none: ((inputs?: Competition_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
