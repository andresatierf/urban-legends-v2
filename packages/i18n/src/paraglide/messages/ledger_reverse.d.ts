export { ledger_reverse as "ledger.reverse" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_ReverseInputs = {};
/**
* | output |
* | --- |
* | "Reverse" |
*
* @param {Ledger_ReverseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reverse: ((inputs?: Ledger_ReverseInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_ReverseInputs, {
    locale?: "en" | "pt";
}, {}>;
