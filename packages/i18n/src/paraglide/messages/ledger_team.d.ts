export { ledger_team as "ledger.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_TeamInputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Ledger_TeamInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_team: ((inputs?: Ledger_TeamInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_TeamInputs, {
    locale?: "en" | "pt";
}, {}>;
