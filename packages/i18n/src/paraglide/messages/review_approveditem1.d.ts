export { review_approveditem1 as "review.approvedItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Approveditem1Inputs = {
    subject: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Approved {subject}." |
*
* @param {Review_Approveditem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_approveditem1: ((inputs: Review_Approveditem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Approveditem1Inputs, {
    locale?: "en" | "pt";
}, {}>;
