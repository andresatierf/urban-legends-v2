export { entry_emptyfiltered1 as "entry.emptyFiltered" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Emptyfiltered1Inputs = {};
/**
* | output |
* | --- |
* | "No entries match this filter." |
*
* @param {Entry_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_emptyfiltered1: ((inputs?: Entry_Emptyfiltered1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Emptyfiltered1Inputs, {
    locale?: "en" | "pt";
}, {}>;
