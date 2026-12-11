export { review_factmission1 as "review.factMission" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Factmission1Inputs = {};
/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Review_Factmission1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_factmission1: ((inputs?: Review_Factmission1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Factmission1Inputs, {
    locale?: "en" | "pt";
}, {}>;
