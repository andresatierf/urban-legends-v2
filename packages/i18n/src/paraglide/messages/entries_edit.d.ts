export { entries_edit as "entries.edit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_EditInputs = {};
/**
* | output |
* | --- |
* | "Edit" |
*
* @param {Entries_EditInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_edit: ((inputs?: Entries_EditInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_EditInputs, {
    locale?: "en" | "pt";
}, {}>;
