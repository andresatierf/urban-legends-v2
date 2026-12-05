export { entries_filter_pending as "entries.filter.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Entries_Filter_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_pending: ((inputs?: Entries_Filter_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
