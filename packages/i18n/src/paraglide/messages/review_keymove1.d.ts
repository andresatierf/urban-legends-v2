export { review_keymove1 as "review.keyMove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Keymove1Inputs = {};
/**
* | output |
* | --- |
* | "next, previous" |
*
* @param {Review_Keymove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_keymove1: ((inputs?: Review_Keymove1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Keymove1Inputs, {
    locale?: "en" | "pt";
}, {}>;
