export { entry_time as "entry.time" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_TimeInputs = {};
/**
* | output |
* | --- |
* | "Time" |
*
* @param {Entry_TimeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_time: ((inputs?: Entry_TimeInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_TimeInputs, {
    locale?: "en" | "pt";
}, {}>;
