export { entries_recordentry1 as "entries.recordEntry" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Recordentry1Inputs = {};
/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entries_Recordentry1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_recordentry1: ((inputs?: Entries_Recordentry1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Recordentry1Inputs, {
    locale?: "en" | "pt";
}, {}>;
