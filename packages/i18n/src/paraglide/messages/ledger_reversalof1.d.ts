export { ledger_reversalof1 as "ledger.reversalOf" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Reversalof1Inputs = {
    source: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reversal of {source}" |
*
* @param {Ledger_Reversalof1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reversalof1: ((inputs: Ledger_Reversalof1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Reversalof1Inputs, {
    locale?: "en" | "pt";
}, {}>;
