export { ledger_title as "ledger.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_TitleInputs = {};
/**
* | output |
* | --- |
* | "Points history" |
*
* @param {Ledger_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_title: ((inputs?: Ledger_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
