export { review_rejecttitle1 as "review.rejectTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Rejecttitle1Inputs = {};
/**
* | output |
* | --- |
* | "Reject this entry" |
*
* @param {Review_Rejecttitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rejecttitle1: ((inputs?: Review_Rejecttitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Rejecttitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
