export { entries_status_approved as "entries.status.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Status_ApprovedInputs = {};
/**
* | output |
* | --- |
* | "Approved" |
*
* @param {Entries_Status_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_status_approved: ((inputs?: Entries_Status_ApprovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Status_ApprovedInputs, {
    locale?: "en" | "pt";
}, {}>;
