export { entries_date as "entries.date" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_DateInputs = {};
/**
* | output |
* | --- |
* | "Date" |
*
* @param {Entries_DateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_date: ((inputs?: Entries_DateInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_DateInputs, {
    locale?: "en" | "pt";
}, {}>;
