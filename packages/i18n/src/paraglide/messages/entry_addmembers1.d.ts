export { entry_addmembers1 as "entry.addMembers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Addmembers1Inputs = {};
/**
* | output |
* | --- |
* | "Add members" |
*
* @param {Entry_Addmembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_addmembers1: ((inputs?: Entry_Addmembers1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Addmembers1Inputs, {
    locale?: "en" | "pt";
}, {}>;
