export { ledger_reversal as "ledger.reversal" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_ReversalInputs = {};
/**
* | output |
* | --- |
* | "Reversal" |
*
* @param {Ledger_ReversalInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reversal: ((inputs?: Ledger_ReversalInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_ReversalInputs, {
    locale?: "en" | "pt";
}, {}>;
