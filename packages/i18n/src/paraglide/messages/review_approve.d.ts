export { review_approve as "review.approve" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_ApproveInputs = {};
/**
* | output |
* | --- |
* | "Approve" |
*
* @param {Review_ApproveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approve: ((inputs?: Review_ApproveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_ApproveInputs, {
    locale?: "en" | "pt";
}, {}>;
