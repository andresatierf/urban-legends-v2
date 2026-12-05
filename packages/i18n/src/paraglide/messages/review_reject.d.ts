export { review_reject as "review.reject" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_RejectInputs = {};
/**
* | output |
* | --- |
* | "Reject" |
*
* @param {Review_RejectInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_reject: ((inputs?: Review_RejectInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_RejectInputs, {
    locale?: "en" | "pt";
}, {}>;
