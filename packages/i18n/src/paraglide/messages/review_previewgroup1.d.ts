export { review_previewgroup1 as "review.previewGroup" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Previewgroup1Inputs = {
    count: NonNullable<unknown>;
    fulfilled: NonNullable<unknown>;
    teamSize: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {countText} point (group: {fulfilled} of {teamSize})." |
* | "other" | "Approving awards {countText} points (group: {fulfilled} of {teamSize})." |
*
* @param {Review_Previewgroup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_previewgroup1: ((inputs: Review_Previewgroup1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Previewgroup1Inputs, {
    locale?: "en" | "pt";
}, {}>;
