export { ledger_showmore1 as "ledger.showMore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Showmore1Inputs = {};
/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Ledger_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_showmore1: ((inputs?: Ledger_Showmore1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Showmore1Inputs, {
    locale?: "en" | "pt";
}, {}>;
