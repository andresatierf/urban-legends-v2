export { ledger_today as "ledger.today" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_TodayInputs = {};
/**
* | output |
* | --- |
* | "Today" |
*
* @param {Ledger_TodayInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_today: ((inputs?: Ledger_TodayInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_TodayInputs, {
    locale?: "en" | "pt";
}, {}>;
