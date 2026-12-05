export { review_approvetitle1 as "review.approveTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Approvetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Approve this entry?" |
*
* @param {Review_Approvetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approvetitle1: ((inputs?: Review_Approvetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Approvetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
