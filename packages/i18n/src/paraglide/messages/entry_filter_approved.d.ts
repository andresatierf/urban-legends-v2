export { entry_filter_approved as "entry.filter.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entry_Filter_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_approved: ((inputs?: Entry_Filter_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;
