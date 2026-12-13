export { review_undoreason1 as "review.undoReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Undoreason1Inputs = {};
/**
* | output |
* | --- |
* | "Approval undone by the reviewer." |
*
* @param {Review_Undoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_undoreason1: ((inputs?: Review_Undoreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Undoreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
