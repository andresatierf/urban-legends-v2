export { review_emptytitle1 as "review.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "Nothing to review" |
*
* @param {Review_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_emptytitle1: ((inputs?: Review_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
