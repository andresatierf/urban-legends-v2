export { entry_filter_incomplete as "entry.filter.incomplete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_IncompleteInputs = {};
/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entry_Filter_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_incomplete: ((inputs?: Entry_Filter_IncompleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_IncompleteInputs, {
    locale?: "en" | "pt";
}, {}>;
