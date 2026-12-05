export { entry_occurredat1 as "entry.occurredAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Occurredat1Inputs = {};
/**
* | output |
* | --- |
* | "When it happened" |
*
* @param {Entry_Occurredat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_occurredat1: ((inputs?: Entry_Occurredat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Occurredat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
