export { ledger_amount as "ledger.amount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_AmountInputs = {};
/**
* | output |
* | --- |
* | "Points" |
*
* @param {Ledger_AmountInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_amount: ((inputs?: Ledger_AmountInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_AmountInputs, {
    locale?: "en" | "pt";
}, {}>;
