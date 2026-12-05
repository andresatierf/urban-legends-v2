export { entry_deleted as "entry.deleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_DeletedInputs = {};
/**
* | output |
* | --- |
* | "Entry deleted." |
*
* @param {Entry_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_deleted: ((inputs?: Entry_DeletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_DeletedInputs, {
    locale?: "en" | "pt";
}, {}>;
