export { ledger_signin1 as "ledger.signIn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Signin1Inputs = {};
/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Ledger_Signin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_signin1: ((inputs?: Ledger_Signin1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Signin1Inputs, {
    locale?: "en" | "pt";
}, {}>;
