export { ledger_sourceentries1 as "ledger.sourceEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Sourceentries1Inputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Ledger_Sourceentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_sourceentries1: ((inputs?: Ledger_Sourceentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Sourceentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
