export { entry_add as "entry.add" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_AddInputs = {};
/**
* | output |
* | --- |
* | "Add" |
*
* @param {Entry_AddInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_add: ((inputs?: Entry_AddInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_AddInputs, {
    locale?: "en" | "pt";
}, {}>;
