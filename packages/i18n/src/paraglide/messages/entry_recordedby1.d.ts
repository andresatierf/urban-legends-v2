export { entry_recordedby1 as "entry.recordedBy" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Recordedby1Inputs = {};
/**
* | output |
* | --- |
* | "Recorded by" |
*
* @param {Entry_Recordedby1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_recordedby1: ((inputs?: Entry_Recordedby1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Recordedby1Inputs, {
    locale?: "en" | "pt";
}, {}>;
