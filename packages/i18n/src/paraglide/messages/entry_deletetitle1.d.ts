export { entry_deletetitle1 as "entry.deleteTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Deletetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Delete this entry?" |
*
* @param {Entry_Deletetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_deletetitle1: ((inputs?: Entry_Deletetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Deletetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
