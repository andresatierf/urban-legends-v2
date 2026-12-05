export { entries_filter_approved as "entries.filter.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entries_Filter_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_approved: ((inputs?: Entries_Filter_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;
