export { entry_filter_rejected as "entry.filter.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entry_Filter_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_rejected: ((inputs?: Entry_Filter_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
