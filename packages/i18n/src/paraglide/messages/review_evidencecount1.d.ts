export { review_evidencecount1 as "review.evidenceCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Evidencecount1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} image" |
* | "other" | "{count} images" |
*
* @param {Review_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_evidencecount1: ((inputs: Review_Evidencecount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Evidencecount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
