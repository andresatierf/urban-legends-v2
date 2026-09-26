export { shell_tabhome1 as "shell.tabHome" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabhome1Inputs = {};
/**
* | output |
* | --- |
* | "Home" |
*
* @param {Shell_Tabhome1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabhome1: ((inputs?: Shell_Tabhome1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabhome1Inputs, {
    locale?: "en" | "pt";
}, {}>;
