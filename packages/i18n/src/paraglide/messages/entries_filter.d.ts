export { entries_filter as "entries.filter" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_FilterInputs = {};
/**
* | output |
* | --- |
* | "Show" |
*
* @param {Entries_FilterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter: ((inputs?: Entries_FilterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_FilterInputs, {
    locale?: "en" | "pt";
}, {}>;
