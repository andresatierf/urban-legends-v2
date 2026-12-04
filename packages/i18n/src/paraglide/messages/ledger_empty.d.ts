export { ledger_empty as "ledger.empty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_EmptyInputs = {};
/**
* | output |
* | --- |
* | "No points have moved yet." |
*
* @param {Ledger_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_empty: ((inputs?: Ledger_EmptyInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_EmptyInputs, {
    locale?: "en" | "pt";
}, {}>;
