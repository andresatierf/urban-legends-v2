export { ledger_filtersource1 as "ledger.filterSource" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Filtersource1Inputs = {};
/**
* | output |
* | --- |
* | "Source" |
*
* @param {Ledger_Filtersource1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_filtersource1: ((inputs?: Ledger_Filtersource1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Filtersource1Inputs, {
    locale?: "en" | "pt";
}, {}>;
