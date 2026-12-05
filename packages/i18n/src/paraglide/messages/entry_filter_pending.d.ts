export { entry_filter_pending as "entry.filter.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Entry_Filter_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_pending: ((inputs?: Entry_Filter_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
