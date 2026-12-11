export { ledger_sourceadjustments1 as "ledger.sourceAdjustments" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Sourceadjustments1Inputs = {};
/**
* | output |
* | --- |
* | "Adjustments" |
*
* @param {Ledger_Sourceadjustments1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_sourceadjustments1: ((inputs?: Ledger_Sourceadjustments1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Sourceadjustments1Inputs, {
    locale?: "en" | "pt";
}, {}>;
