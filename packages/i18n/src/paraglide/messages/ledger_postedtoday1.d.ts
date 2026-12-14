export { ledger_postedtoday1 as "ledger.postedToday" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Postedtoday1Inputs = {};
/**
* | output |
* | --- |
* | "Posted today" |
*
* @param {Ledger_Postedtoday1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_postedtoday1: ((inputs?: Ledger_Postedtoday1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Postedtoday1Inputs, {
    locale?: "en" | "pt";
}, {}>;
