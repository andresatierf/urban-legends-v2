export { review_rejected as "review.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Entry rejected." |
*
* @param {Review_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rejected: ((inputs?: Review_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
