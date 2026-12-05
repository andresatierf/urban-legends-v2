export { ledger_emptybody1 as "ledger.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Points awarded or taken away appear here." |
*
* @param {Ledger_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_emptybody1: ((inputs?: Ledger_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
