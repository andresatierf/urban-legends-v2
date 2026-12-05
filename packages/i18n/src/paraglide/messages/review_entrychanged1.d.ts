export { review_entrychanged1 as "review.entryChanged" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_Entrychanged1Inputs = {};
/**
* | output |
* | --- |
* | "This entry changed since you opened it. Check it and try again." |
*
* @param {Review_Entrychanged1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_entrychanged1: ((inputs?: Review_Entrychanged1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_Entrychanged1Inputs, {
    locale?: "en" | "pt";
}, {}>;
