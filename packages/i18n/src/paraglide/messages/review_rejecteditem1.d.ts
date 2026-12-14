export { review_rejecteditem1 as "review.rejectedItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Rejecteditem1Inputs = {
    subject: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Rejected {subject}." |
*
* @param {Review_Rejecteditem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rejecteditem1: ((inputs: Review_Rejecteditem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Rejecteditem1Inputs, {
    locale?: "en" | "pt";
}, {}>;
