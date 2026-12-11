export { entry_reason as "entry.reason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_ReasonInputs = {};
/**
* | output |
* | --- |
* | "Reason" |
*
* @param {Entry_ReasonInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_reason: ((inputs?: Entry_ReasonInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_ReasonInputs, {
    locale?: "en" | "pt";
}, {}>;
