export { ledger_teamrequired1 as "ledger.teamRequired" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Teamrequired1Inputs = {};
/**
* | output |
* | --- |
* | "Choose the Team the adjustment is for." |
*
* @param {Ledger_Teamrequired1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_teamrequired1: ((inputs?: Ledger_Teamrequired1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Teamrequired1Inputs, {
    locale?: "en" | "pt";
}, {}>;
