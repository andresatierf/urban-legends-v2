export { entries_status_pending as "entries.status.pending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Status_PendingInputs = {};
/**
* | output |
* | --- |
* | "Pending review" |
*
* @param {Entries_Status_PendingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_status_pending: ((inputs?: Entries_Status_PendingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Status_PendingInputs, {
    locale?: "en" | "pt";
}, {}>;
