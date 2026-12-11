export { ledger_nomatchtitle2 as "ledger.noMatchTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Nomatchtitle2Inputs = {};
/**
* | output |
* | --- |
* | "Nothing matches" |
*
* @param {Ledger_Nomatchtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_nomatchtitle2: ((inputs?: Ledger_Nomatchtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Nomatchtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
