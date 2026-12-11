export { review_factclaimed1 as "review.factClaimed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Factclaimed1Inputs = {};
/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Review_Factclaimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_factclaimed1: ((inputs?: Review_Factclaimed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Factclaimed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
