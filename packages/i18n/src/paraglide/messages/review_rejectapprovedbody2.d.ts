export { review_rejectapprovedbody2 as "review.rejectApprovedBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Rejectapprovedbody2Inputs = {};
/**
* | output |
* | --- |
* | "Rejecting reverses its points. The team sees your reason." |
*
* @param {Review_Rejectapprovedbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rejectapprovedbody2: ((inputs?: Review_Rejectapprovedbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Rejectapprovedbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
