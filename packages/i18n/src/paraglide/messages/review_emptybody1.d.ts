export { review_emptybody1 as "review.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Pending entries from the teams you review show up here, oldest first." |
*
* @param {Review_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_emptybody1: ((inputs?: Review_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
