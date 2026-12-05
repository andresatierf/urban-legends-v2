export { ledger_source_entry as "ledger.source.entry" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Source_EntryInputs = {};
/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Ledger_Source_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_source_entry: ((inputs?: Ledger_Source_EntryInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Source_EntryInputs, {
    locale?: "en" | "pt";
}, {}>;
