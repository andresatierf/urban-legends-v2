export { entry_record as "entry.record" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_RecordInputs = {};
/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entry_RecordInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_record: ((inputs?: Entry_RecordInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_RecordInputs, {
    locale?: "en" | "pt";
}, {}>;
