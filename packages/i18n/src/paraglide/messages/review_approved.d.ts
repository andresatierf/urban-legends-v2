export { review_approved as "review.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Entry approved." |
*
* @param {Review_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approved: ((inputs?: Review_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;
