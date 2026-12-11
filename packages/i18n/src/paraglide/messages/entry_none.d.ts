export { entry_none as "entry.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_NoneInputs = {};
/**
* | output |
* | --- |
* | "No entries yet. Record your team's first one." |
*
* @param {Entry_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_none: ((inputs?: Entry_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
