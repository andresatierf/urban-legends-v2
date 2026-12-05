export { entry_savebody1 as "entry.saveBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Savebody1Inputs = {};
/**
* | output |
* | --- |
* | "Everyone on the entry sees the change." |
*
* @param {Entry_Savebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_savebody1: ((inputs?: Entry_Savebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Savebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
