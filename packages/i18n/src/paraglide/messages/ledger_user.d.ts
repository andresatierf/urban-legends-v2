export { ledger_user as "ledger.user" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_UserInputs = {};
/**
* | output |
* | --- |
* | "User" |
*
* @param {Ledger_UserInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_user: ((inputs?: Ledger_UserInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_UserInputs, {
    locale?: "en" | "pt";
}, {}>;
