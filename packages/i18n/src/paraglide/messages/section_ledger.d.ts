export { section_ledger as "section.ledger" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_LedgerInputs = {};
/**
* | output |
* | --- |
* | "Ledger" |
*
* @param {Section_LedgerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_ledger: ((inputs?: Section_LedgerInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_LedgerInputs, {
    locale?: "en" | "pt";
}, {}>;
