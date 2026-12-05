export { review_approveagain1 as "review.approveAgain" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Approveagain1Inputs = {};
/**
* | output |
* | --- |
* | "Approve again" |
*
* @param {Review_Approveagain1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approveagain1: ((inputs?: Review_Approveagain1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Approveagain1Inputs, {
    locale?: "en" | "pt";
}, {}>;
