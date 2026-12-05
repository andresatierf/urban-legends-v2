export { review_rejectbody1 as "review.rejectBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Rejectbody1Inputs = {};
/**
* | output |
* | --- |
* | "The team sees your reason." |
*
* @param {Review_Rejectbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rejectbody1: ((inputs?: Review_Rejectbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Rejectbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
