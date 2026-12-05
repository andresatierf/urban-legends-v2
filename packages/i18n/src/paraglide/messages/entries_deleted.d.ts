export { entries_deleted as "entries.deleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_DeletedInputs = {};
/**
* | output |
* | --- |
* | "Entry deleted." |
*
* @param {Entries_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_deleted: ((inputs?: Entries_DeletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_DeletedInputs, {
    locale?: "en" | "pt";
}, {}>;
