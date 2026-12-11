export { ledger_sourcereversals1 as "ledger.sourceReversals" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Sourcereversals1Inputs = {};
/**
* | output |
* | --- |
* | "Reversals" |
*
* @param {Ledger_Sourcereversals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_sourcereversals1: ((inputs?: Ledger_Sourcereversals1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Sourcereversals1Inputs, {
    locale?: "en" | "pt";
}, {}>;
