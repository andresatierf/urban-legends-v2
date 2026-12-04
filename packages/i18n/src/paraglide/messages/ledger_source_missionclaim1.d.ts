export { ledger_source_missionclaim1 as "ledger.source.missionClaim" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Source_Missionclaim1Inputs = {};
/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Ledger_Source_Missionclaim1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_source_missionclaim1: ((inputs?: Ledger_Source_Missionclaim1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Source_Missionclaim1Inputs, {
    locale?: "en" | "pt";
}, {}>;
