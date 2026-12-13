export { review_undo as "review.undo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_UndoInputs = {};
/**
* | output |
* | --- |
* | "Undo" |
*
* @param {Review_UndoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_undo: ((inputs?: Review_UndoInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_UndoInputs, {
    locale?: "en" | "pt";
}, {}>;
