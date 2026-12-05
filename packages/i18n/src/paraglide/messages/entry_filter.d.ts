export { entry_filter as "entry.filter" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_FilterInputs = {};
/**
* | output |
* | --- |
* | "Show" |
*
* @param {Entry_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter: ((inputs?: Entry_FilterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_FilterInputs, {
    locale?: "en" | "pt";
}, {}>;
