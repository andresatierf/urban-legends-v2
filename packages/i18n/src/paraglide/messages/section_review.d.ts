export { section_review as "section.review" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_ReviewInputs = {};
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Section_ReviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_review: ((inputs?: Section_ReviewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_ReviewInputs, {
    locale?: "en" | "pt";
}, {}>;
