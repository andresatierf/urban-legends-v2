export { entries_nothingtoedit2 as "entries.nothingToEdit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Nothingtoedit2Inputs = {};
/**
* | output |
* | --- |
* | "There is nothing for you to edit on this entry." |
*
* @param {Entries_Nothingtoedit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_nothingtoedit2: ((inputs?: Entries_Nothingtoedit2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Nothingtoedit2Inputs, {
    locale?: "en" | "pt";
}, {}>;
