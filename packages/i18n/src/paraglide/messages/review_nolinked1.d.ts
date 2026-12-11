export { review_nolinked1 as "review.noLinked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Nolinked1Inputs = {};
/**
* | output |
* | --- |
* | "None" |
*
* @param {Review_Nolinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_nolinked1: ((inputs?: Review_Nolinked1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Nolinked1Inputs, {
    locale?: "en" | "pt";
}, {}>;
