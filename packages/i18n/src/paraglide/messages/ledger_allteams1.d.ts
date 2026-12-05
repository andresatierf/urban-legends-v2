export { ledger_allteams1 as "ledger.allTeams" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Allteams1Inputs = {};
/**
* | output |
* | --- |
* | "All teams" |
*
* @param {Ledger_Allteams1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_allteams1: ((inputs?: Ledger_Allteams1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Allteams1Inputs, {
    locale?: "en" | "pt";
}, {}>;
