export { entry_savetitle1 as "entry.saveTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Savetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Save changes to this entry?" |
*
* @param {Entry_Savetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_savetitle1: ((inputs?: Entry_Savetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Savetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
