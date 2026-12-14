export { ledger_voidreversed1 as "ledger.voidReversed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Voidreversed1Inputs = {};
/**
* | output |
* | --- |
* | "VOID, reversed: go to its Reversal" |
*
* @param {Ledger_Voidreversed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_voidreversed1: ((inputs?: Ledger_Voidreversed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Voidreversed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
