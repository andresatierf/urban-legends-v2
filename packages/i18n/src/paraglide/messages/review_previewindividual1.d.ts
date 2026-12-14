export { review_previewindividual1 as "review.previewIndividual" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Previewindividual1Inputs = {
    count: NonNullable<unknown>;
    fulfilled: NonNullable<unknown>;
    teamSize: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {countText} point (individual: {fulfilled} of {teamSize})." |
* | "other" | "Approving awards {countText} points (individual: {fulfilled} of {teamSize})." |
*
* @param {Review_Previewindividual1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_previewindividual1: ((inputs: Review_Previewindividual1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Previewindividual1Inputs, {
    locale?: "en" | "pt";
}, {}>;
