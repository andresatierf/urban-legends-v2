export { entry_status_incomplete as "entry.status.incomplete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Status_IncompleteInputs = {};
/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entry_Status_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_status_incomplete: ((inputs?: Entry_Status_IncompleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Status_IncompleteInputs, {
    locale?: "en" | "pt";
}, {}>;
