export { entries_addmembers1 as "entries.addMembers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Addmembers1Inputs = {};
/**
* | output |
* | --- |
* | "Add members" |
*
* @param {Entries_Addmembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_addmembers1: ((inputs?: Entries_Addmembers1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Addmembers1Inputs, {
    locale?: "en" | "pt";
}, {}>;
