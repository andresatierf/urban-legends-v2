export { ledger_daynet1 as "ledger.dayNet" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Daynet1Inputs = {
    amount: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Net {amount}" |
*
* @param {Ledger_Daynet1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_daynet1: ((inputs: Ledger_Daynet1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Daynet1Inputs, {
    locale?: "en" | "pt";
}, {}>;
