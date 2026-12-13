export { review_keyreject1 as "review.keyReject" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Keyreject1Inputs = {};
/**
* | output |
* | --- |
* | "reject" |
*
* @param {Review_Keyreject1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_keyreject1: ((inputs?: Review_Keyreject1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Keyreject1Inputs, {
    locale?: "en" | "pt";
}, {}>;
