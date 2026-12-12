export { review_claimstitle1 as "review.claimsTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Claimstitle1Inputs = {};
/**
* | output |
* | --- |
* | "Review claims" |
*
* @param {Review_Claimstitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_claimstitle1: ((inputs?: Review_Claimstitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Claimstitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
