export { entries_status_incomplete as "entries.status.incomplete" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Status_IncompleteInputs = {};
/**
* | output |
* | --- |
* | "Incomplete" |
*
* @param {Entries_Status_IncompleteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_status_incomplete: ((inputs?: Entries_Status_IncompleteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Status_IncompleteInputs, {
    locale?: "en" | "pt";
}, {}>;
