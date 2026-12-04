export { ledger_signinprompt2 as "ledger.signInPrompt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Signinprompt2Inputs = {};
/**
* | output |
* | --- |
* | "Sign in to see this team's points history." |
*
* @param {Ledger_Signinprompt2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_signinprompt2: ((inputs?: Ledger_Signinprompt2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Signinprompt2Inputs, {
    locale?: "en" | "pt";
}, {}>;
