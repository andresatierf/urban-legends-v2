export { entries_replacetitle1 as "entries.replaceTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Replacetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Replace your evidence" |
*
* @param {Entries_Replacetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_replacetitle1: ((inputs?: Entries_Replacetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Replacetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
