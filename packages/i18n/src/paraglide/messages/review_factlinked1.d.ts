export { review_factlinked1 as "review.factLinked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Factlinked1Inputs = {};
/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Review_Factlinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_factlinked1: ((inputs?: Review_Factlinked1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Factlinked1Inputs, {
    locale?: "en" | "pt";
}, {}>;
