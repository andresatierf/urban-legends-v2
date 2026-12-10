export { ledger_reverserow1 as "ledger.reverseRow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Reverserow1Inputs = {
    source: NonNullable<unknown>;
    amount: NonNullable<unknown>;
    subject: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reverse {source}, {amount} for {subject}" |
*
* @param {Ledger_Reverserow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reverserow1: ((inputs: Ledger_Reverserow1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Reverserow1Inputs, {
    locale?: "en" | "pt";
}, {}>;
