export { ledger_none as "ledger.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_NoneInputs = {};
/**
* | output |
* | --- |
* | "No points yet. Points awarded or taken away appear here." |
*
* @param {Ledger_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_none: ((inputs?: Ledger_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
