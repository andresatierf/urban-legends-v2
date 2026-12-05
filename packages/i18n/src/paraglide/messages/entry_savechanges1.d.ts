export { entry_savechanges1 as "entry.saveChanges" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Savechanges1Inputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Entry_Savechanges1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_savechanges1: ((inputs?: Entry_Savechanges1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Savechanges1Inputs, {
    locale?: "en" | "pt";
}, {}>;
