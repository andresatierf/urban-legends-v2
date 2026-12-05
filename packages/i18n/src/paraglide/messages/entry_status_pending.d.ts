export { entry_status_pending as "entry.status.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Status_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Entry_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_status_pending: ((inputs?: Entry_Status_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Status_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
