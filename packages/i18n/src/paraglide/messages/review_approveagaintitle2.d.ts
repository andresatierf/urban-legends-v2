export { review_approveagaintitle2 as "review.approveAgainTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Approveagaintitle2Inputs = {};
/**
* | output |
* | --- |
* | "Approve this entry again?" |
*
* @param {Review_Approveagaintitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approveagaintitle2: ((inputs?: Review_Approveagaintitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Approveagaintitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
