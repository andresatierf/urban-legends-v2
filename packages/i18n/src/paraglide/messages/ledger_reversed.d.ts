export { ledger_reversed as "ledger.reversed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_ReversedInputs = {};
/**
* | output |
* | --- |
* | "Reversed" |
*
* @param {Ledger_ReversedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reversed: ((inputs?: Ledger_ReversedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_ReversedInputs, {
    locale?: "en" | "pt";
}, {}>;
