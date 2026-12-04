export { ledger_reversetitle1 as "ledger.reverseTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Reversetitle1Inputs = {};
/**
* | output |
* | --- |
* | "Reverse this adjustment?" |
*
* @param {Ledger_Reversetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reversetitle1: ((inputs?: Ledger_Reversetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Reversetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
