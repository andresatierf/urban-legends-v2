export { review_noevidence1 as "review.noEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Noevidence1Inputs = {};
/**
* | output |
* | --- |
* | "No evidence." |
*
* @param {Review_Noevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_noevidence1: ((inputs?: Review_Noevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Noevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
