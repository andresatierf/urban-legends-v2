export { ledger_wholeteam1 as "ledger.wholeTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Wholeteam1Inputs = {};
/**
* | output |
* | --- |
* | "Whole team" |
*
* @param {Ledger_Wholeteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_wholeteam1: ((inputs?: Ledger_Wholeteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Wholeteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
