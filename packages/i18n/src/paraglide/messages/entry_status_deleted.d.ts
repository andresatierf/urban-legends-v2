export { entry_status_deleted as "entry.status.deleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Status_DeletedInputs = {};
/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Entry_Status_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_status_deleted: ((inputs?: Entry_Status_DeletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Status_DeletedInputs, {
    locale?: "en" | "pt";
}, {}>;
