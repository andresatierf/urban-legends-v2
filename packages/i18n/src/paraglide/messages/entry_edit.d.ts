export { entry_edit as "entry.edit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_EditInputs = {};
/**
* | output |
* | --- |
* | "Edit" |
*
* @param {Entry_EditInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_edit: ((inputs?: Entry_EditInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_EditInputs, {
    locale?: "en" | "pt";
}, {}>;
