export { entries_add as "entries.add" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_AddInputs = {};
/**
* | output |
* | --- |
* | "Add" |
*
* @param {Entries_AddInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_add: ((inputs?: Entries_AddInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_AddInputs, {
    locale?: "en" | "pt";
}, {}>;
