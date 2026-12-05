export { entry_nothingtoedit2 as "entry.nothingToEdit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Nothingtoedit2Inputs = {};
/**
* | output |
* | --- |
* | "There is nothing for you to edit on this entry." |
*
* @param {Entry_Nothingtoedit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_nothingtoedit2: ((inputs?: Entry_Nothingtoedit2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Nothingtoedit2Inputs, {
    locale?: "en" | "pt";
}, {}>;
