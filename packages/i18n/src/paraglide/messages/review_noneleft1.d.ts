export { review_noneleft1 as "review.noneLeft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Noneleft1Inputs = {
    message: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{message} Nothing left to review." |
*
* @param {Review_Noneleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_noneleft1: ((inputs: Review_Noneleft1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Noneleft1Inputs, {
    locale?: "en" | "pt";
}, {}>;
