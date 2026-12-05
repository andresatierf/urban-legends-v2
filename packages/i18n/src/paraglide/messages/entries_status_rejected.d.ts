export { entries_status_rejected as "entries.status.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Status_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Entries_Status_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_status_rejected: ((inputs?: Entries_Status_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Status_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
