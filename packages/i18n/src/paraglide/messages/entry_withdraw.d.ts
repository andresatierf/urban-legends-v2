export { entry_withdraw as "entry.withdraw" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_WithdrawInputs = {};
/**
* | output |
* | --- |
* | "Withdraw" |
*
* @param {Entry_WithdrawInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_withdraw: ((inputs?: Entry_WithdrawInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_WithdrawInputs, {
    locale?: "en" | "pt";
}, {}>;
