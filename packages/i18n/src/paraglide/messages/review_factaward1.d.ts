export { review_factaward1 as "review.factAward" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Factaward1Inputs = {};
/**
* | output |
* | --- |
* | "Would award" |
*
* @param {Review_Factaward1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_factaward1: ((inputs?: Review_Factaward1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Factaward1Inputs, {
    locale?: "en" | "pt";
}, {}>;
