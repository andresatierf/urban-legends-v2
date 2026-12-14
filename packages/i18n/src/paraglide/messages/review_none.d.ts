export { review_none as "review.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_NoneInputs = {};
/**
* | output |
* | --- |
* | "Nothing to review. Pending entries from the teams you review show up here, oldest first." |
*
* @param {Review_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_none: ((inputs?: Review_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
