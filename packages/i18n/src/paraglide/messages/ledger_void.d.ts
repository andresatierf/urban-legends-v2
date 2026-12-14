export { ledger_void as "ledger.void" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_VoidInputs = {};
/**
* | output |
* | --- |
* | "VOID" |
*
* @param {Ledger_VoidInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_void: ((inputs?: Ledger_VoidInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_VoidInputs, {
    locale?: "en" | "pt";
}, {}>;
