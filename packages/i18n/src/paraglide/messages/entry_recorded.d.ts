export { entry_recorded as "entry.recorded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_RecordedInputs = {};
/**
* | output |
* | --- |
* | "Entry recorded." |
*
* @param {Entry_RecordedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_recorded: ((inputs?: Entry_RecordedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_RecordedInputs, {
    locale?: "en" | "pt";
}, {}>;
