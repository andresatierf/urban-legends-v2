export { review_entriestitle1 as "review.entriesTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Entriestitle1Inputs = {};
/**
* | output |
* | --- |
* | "Review entries" |
*
* @param {Review_Entriestitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_entriestitle1: ((inputs?: Review_Entriestitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Entriestitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
