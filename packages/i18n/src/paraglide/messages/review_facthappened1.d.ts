export { review_facthappened1 as "review.factHappened" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Facthappened1Inputs = {};
/**
* | output |
* | --- |
* | "Happened" |
*
* @param {Review_Facthappened1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_facthappened1: ((inputs?: Review_Facthappened1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Facthappened1Inputs, {
    locale?: "en" | "pt";
}, {}>;
