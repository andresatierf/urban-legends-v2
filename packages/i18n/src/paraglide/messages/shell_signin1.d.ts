export { shell_signin1 as "shell.signIn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Signin1Inputs = {};
/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Shell_Signin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_signin1: ((inputs?: Shell_Signin1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Signin1Inputs, {
    locale?: "en" | "pt";
}, {}>;
