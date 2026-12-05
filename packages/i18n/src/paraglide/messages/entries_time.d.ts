export { entries_time as "entries.time" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_TimeInputs = {};
/**
* | output |
* | --- |
* | "Time" |
*
* @param {Entries_TimeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_time: ((inputs?: Entries_TimeInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_TimeInputs, {
    locale?: "en" | "pt";
}, {}>;
