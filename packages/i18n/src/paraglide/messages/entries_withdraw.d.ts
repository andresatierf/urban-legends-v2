export { entries_withdraw as "entries.withdraw" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_WithdrawInputs = {};
/**
* | output |
* | --- |
* | "Withdraw" |
*
* @param {Entries_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_withdraw: ((inputs?: Entries_WithdrawInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_WithdrawInputs, {
    locale?: "en" | "pt";
}, {}>;
