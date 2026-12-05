export { ledger_allsources1 as "ledger.allSources" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Allsources1Inputs = {};
/**
* | output |
* | --- |
* | "All sources" |
*
* @param {Ledger_Allsources1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_allsources1: ((inputs?: Ledger_Allsources1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Allsources1Inputs, {
    locale?: "en" | "pt";
}, {}>;
