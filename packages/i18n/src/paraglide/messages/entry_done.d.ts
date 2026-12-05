export { entry_done as "entry.done" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_DoneInputs = {};
/**
* | output |
* | --- |
* | "Done" |
*
* @param {Entry_DoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_done: ((inputs?: Entry_DoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_DoneInputs, {
    locale?: "en" | "pt";
}, {}>;
