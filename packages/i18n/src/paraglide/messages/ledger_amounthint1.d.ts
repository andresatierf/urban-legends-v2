export { ledger_amounthint1 as "ledger.amountHint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Amounthint1Inputs = {};
/**
* | output |
* | --- |
* | "A whole number, negative for a penalty." |
*
* @param {Ledger_Amounthint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_amounthint1: ((inputs?: Ledger_Amounthint1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Amounthint1Inputs, {
    locale?: "en" | "pt";
}, {}>;
