export { section_reviewclaims1 as "section.reviewClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_Reviewclaims1Inputs = {};
/**
* | output |
* | --- |
* | "Claims" |
*
* @param {Section_Reviewclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_reviewclaims1: ((inputs?: Section_Reviewclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_Reviewclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
