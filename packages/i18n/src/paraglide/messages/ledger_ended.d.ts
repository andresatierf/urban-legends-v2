export { ledger_ended as "ledger.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_EndedInputs = {};
/**
* | output |
* | --- |
* | "This competition has ended, so its ledger can no longer change." |
*
* @param {Ledger_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_ended: ((inputs?: Ledger_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
