export { entry_replacetitle1 as "entry.replaceTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Replacetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Replace your evidence" |
*
* @param {Entry_Replacetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_replacetitle1: ((inputs?: Entry_Replacetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Replacetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
