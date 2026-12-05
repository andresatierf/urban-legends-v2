export { entries_record as "entries.record" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_RecordInputs = {};
/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entries_RecordInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_record: ((inputs?: Entries_RecordInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_RecordInputs, {
    locale?: "en" | "pt";
}, {}>;
