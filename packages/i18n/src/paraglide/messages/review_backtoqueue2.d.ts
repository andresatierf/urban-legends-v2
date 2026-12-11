export { review_backtoqueue2 as "review.backToQueue" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Backtoqueue2Inputs = {};
/**
* | output |
* | --- |
* | "Back to the queue" |
*
* @param {Review_Backtoqueue2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_backtoqueue2: ((inputs?: Review_Backtoqueue2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Backtoqueue2Inputs, {
    locale?: "en" | "pt";
}, {}>;
