export { review_shortcuts as "review.shortcuts" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Review_ShortcutsInputs = {};
/**
* | output |
* | --- |
* | "Keyboard shortcuts" |
*
* @param {Review_ShortcutsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const review_shortcuts: ((inputs?: Review_ShortcutsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Review_ShortcutsInputs, {
    locale?: "en" | "pt";
}, {}>;
