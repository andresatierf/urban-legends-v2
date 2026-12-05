export { entry_status_approved as "entry.status.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Status_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entry_Status_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_status_approved: ((inputs?: Entry_Status_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Status_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;
