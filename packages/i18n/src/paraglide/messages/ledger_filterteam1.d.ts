export { ledger_filterteam1 as "ledger.filterTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Filterteam1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Ledger_Filterteam1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_filterteam1: ((inputs?: Ledger_Filterteam1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Filterteam1Inputs, {
    locale?: "en" | "pt";
}, {}>;
