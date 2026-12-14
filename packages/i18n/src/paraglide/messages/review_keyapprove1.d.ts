export { review_keyapprove1 as "review.keyApprove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Keyapprove1Inputs = {};
/**
* | output |
* | --- |
* | "approve" |
*
* @param {Review_Keyapprove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_keyapprove1: ((inputs?: Review_Keyapprove1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Keyapprove1Inputs, {
    locale?: "en" | "pt";
}, {}>;
