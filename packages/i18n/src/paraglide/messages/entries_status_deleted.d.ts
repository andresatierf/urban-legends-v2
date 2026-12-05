export { entries_status_deleted as "entries.status.deleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Status_DeletedInputs = {};
/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Entries_Status_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_status_deleted: ((inputs?: Entries_Status_DeletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Status_DeletedInputs, {
    locale?: "en" | "pt";
}, {}>;
