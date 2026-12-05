export { review_rostersize1 as "review.rosterSize" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Rostersize1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} person" |
* | "other" | "{count} people" |
*
* @param {Review_Rostersize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_rostersize1: ((inputs: Review_Rostersize1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Rostersize1Inputs, {
    locale?: "en" | "pt";
}, {}>;
