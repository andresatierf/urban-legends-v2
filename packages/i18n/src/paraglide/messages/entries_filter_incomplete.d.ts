export { entries_filter_incomplete as "entries.filter.incomplete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_IncompleteInputs = {};
/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entries_Filter_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_incomplete: ((inputs?: Entries_Filter_IncompleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_IncompleteInputs, {
    locale?: "en" | "pt";
}, {}>;
