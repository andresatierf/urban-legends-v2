export { review_reason as "review.reason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_ReasonInputs = {};
/**
* | output |
* | --- |
* | "Reason" |
*
* @param {Review_ReasonInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_reason: ((inputs?: Review_ReasonInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_ReasonInputs, {
    locale?: "en" | "pt";
}, {}>;
