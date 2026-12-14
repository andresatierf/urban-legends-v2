export { review_undone as "review.undone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_UndoneInputs = {
    subject: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Approval undone: {subject} is rejected and its points reversed." |
*
* @param {Review_UndoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_undone: ((inputs: Review_UndoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_UndoneInputs, {
    locale?: "en" | "pt";
}, {}>;
