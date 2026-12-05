export { entries_occurredat1 as "entries.occurredAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Occurredat1Inputs = {};
/**
* | output |
* | --- |
* | "When it happened" |
*
* @param {Entries_Occurredat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_occurredat1: ((inputs?: Entries_Occurredat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Occurredat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
