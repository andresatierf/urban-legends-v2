export { review_actions as "review.actions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_ActionsInputs = {};
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Review_ActionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_actions: ((inputs?: Review_ActionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_ActionsInputs, {
    locale?: "en" | "pt";
}, {}>;
