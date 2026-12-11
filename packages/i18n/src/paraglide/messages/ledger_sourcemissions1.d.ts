export { ledger_sourcemissions1 as "ledger.sourceMissions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Sourcemissions1Inputs = {};
/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Ledger_Sourcemissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_sourcemissions1: ((inputs?: Ledger_Sourcemissions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Sourcemissions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
