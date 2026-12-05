export { entry_saved as "entry.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_SavedInputs = {};
/**
* | output |
* | --- |
* | "Entry updated." |
*
* @param {Entry_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_saved: ((inputs?: Entry_SavedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_SavedInputs, {
    locale?: "en" | "pt";
}, {}>;
