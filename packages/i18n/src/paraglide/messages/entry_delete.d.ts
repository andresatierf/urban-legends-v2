export { entry_delete as "entry.delete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_DeleteInputs = {};
/**
* | output |
* | --- |
* | "Delete entry" |
*
* @param {Entry_DeleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_delete: ((inputs?: Entry_DeleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_DeleteInputs, {
    locale?: "en" | "pt";
}, {}>;
