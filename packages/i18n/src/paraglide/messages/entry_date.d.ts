export { entry_date as "entry.date" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_DateInputs = {};
/**
* | output |
* | --- |
* | "Date" |
*
* @param {Entry_DateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_date: ((inputs?: Entry_DateInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_DateInputs, {
    locale?: "en" | "pt";
}, {}>;
