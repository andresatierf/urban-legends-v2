export { ledger_emptytitle1 as "ledger.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Ledger_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_emptytitle1: ((inputs?: Ledger_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
