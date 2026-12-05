export { ledger_reversebody1 as "ledger.reverseBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Reversebody1Inputs = {};
/**
* | output |
* | --- |
* | "A reversal cancels its points. Say why." |
*
* @param {Ledger_Reversebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reversebody1: ((inputs?: Ledger_Reversebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Reversebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
