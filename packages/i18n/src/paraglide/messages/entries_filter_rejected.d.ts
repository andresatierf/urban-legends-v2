export { entries_filter_rejected as "entries.filter.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entries_Filter_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_rejected: ((inputs?: Entries_Filter_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
