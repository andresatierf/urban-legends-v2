export { entries_deletetitle1 as "entries.deleteTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Deletetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Delete this entry?" |
*
* @param {Entries_Deletetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_deletetitle1: ((inputs?: Entries_Deletetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Deletetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
