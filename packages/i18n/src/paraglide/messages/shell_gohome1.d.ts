export { shell_gohome1 as "shell.goHome" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Gohome1Inputs = {};
/**
* | output |
* | --- |
* | "Go to Home" |
*
* @param {Shell_Gohome1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_gohome1: ((inputs?: Shell_Gohome1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Gohome1Inputs, {
    locale?: "en" | "pt";
}, {}>;
