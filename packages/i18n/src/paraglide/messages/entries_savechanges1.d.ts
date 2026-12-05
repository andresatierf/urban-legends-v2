export { entries_savechanges1 as "entries.saveChanges" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Savechanges1Inputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Entries_Savechanges1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_savechanges1: ((inputs?: Entries_Savechanges1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Savechanges1Inputs, {
    locale?: "en" | "pt";
}, {}>;
