export { entries_delete as "entries.delete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_DeleteInputs = {};
/**
* | output |
* | --- |
* | "Delete entry" |
*
* @param {Entries_DeleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_delete: ((inputs?: Entries_DeleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_DeleteInputs, {
    locale?: "en" | "pt";
}, {}>;
