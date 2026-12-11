export { review_left as "review.left" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_LeftInputs = {
    count: NonNullable<unknown>;
    message: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{message} {count} left to review." |
* | "other" | "{message} {count} left to review." |
*
* @param {Review_LeftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_left: ((inputs: Review_LeftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_LeftInputs, {
    locale?: "en" | "pt";
}, {}>;
