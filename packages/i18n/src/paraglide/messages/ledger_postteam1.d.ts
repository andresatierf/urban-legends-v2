export { ledger_postteam1 as "ledger.postTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Postteam1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Ledger_Postteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_postteam1: ((inputs?: Ledger_Postteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Postteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
