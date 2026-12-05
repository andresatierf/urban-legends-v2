export { review_queuelabel1 as "review.queueLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Queuelabel1Inputs = {};
/**
* | output |
* | --- |
* | "Entries to review" |
*
* @param {Review_Queuelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_queuelabel1: ((inputs?: Review_Queuelabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Queuelabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
