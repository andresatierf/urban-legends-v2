export { ledger_yesterday as "ledger.yesterday" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_YesterdayInputs = {};
/**
* | output |
* | --- |
* | "Yesterday" |
*
* @param {Ledger_YesterdayInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_yesterday: ((inputs?: Ledger_YesterdayInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_YesterdayInputs, {
    locale?: "en" | "pt";
}, {}>;
