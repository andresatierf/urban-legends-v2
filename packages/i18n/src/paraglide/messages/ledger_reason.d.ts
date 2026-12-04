export { ledger_reason as "ledger.reason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_ReasonInputs = {};
/**
* | output |
* | --- |
* | "Reason" |
*
* @param {Ledger_ReasonInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_reason: ((inputs?: Ledger_ReasonInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_ReasonInputs, {
    locale?: "en" | "pt";
}, {}>;
