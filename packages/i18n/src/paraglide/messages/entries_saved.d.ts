export { entries_saved as "entries.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_SavedInputs = {};
/**
* | output |
* | --- |
* | "Entry updated." |
*
* @param {Entries_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_saved: ((inputs?: Entries_SavedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_SavedInputs, {
    locale?: "en" | "pt";
}, {}>;
