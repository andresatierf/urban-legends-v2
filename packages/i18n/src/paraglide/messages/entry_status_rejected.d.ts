export { entry_status_rejected as "entry.status.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Status_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entry_Status_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_status_rejected: ((inputs?: Entry_Status_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Status_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
