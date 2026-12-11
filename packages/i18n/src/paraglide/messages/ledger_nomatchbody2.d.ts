export { ledger_nomatchbody2 as "ledger.noMatchBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Nomatchbody2Inputs = {};
/**
* | output |
* | --- |
* | "No Ledger rows match these filters." |
*
* @param {Ledger_Nomatchbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_nomatchbody2: ((inputs?: Ledger_Nomatchbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Nomatchbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
