export { entries_emptyfiltered1 as "entries.emptyFiltered" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Emptyfiltered1Inputs = {};
/**
* | output |
* | --- |
* | "No entries match this filter." |
*
* @param {Entries_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_emptyfiltered1: ((inputs?: Entries_Emptyfiltered1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Emptyfiltered1Inputs, {
    locale?: "en" | "pt";
}, {}>;
