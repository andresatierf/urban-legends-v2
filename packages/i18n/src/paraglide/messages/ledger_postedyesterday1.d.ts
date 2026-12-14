export { ledger_postedyesterday1 as "ledger.postedYesterday" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Postedyesterday1Inputs = {};
/**
* | output |
* | --- |
* | "Posted yesterday" |
*
* @param {Ledger_Postedyesterday1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_postedyesterday1: ((inputs?: Ledger_Postedyesterday1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Postedyesterday1Inputs, {
    locale?: "en" | "pt";
}, {}>;
