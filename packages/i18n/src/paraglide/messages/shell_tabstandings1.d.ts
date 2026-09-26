export { shell_tabstandings1 as "shell.tabStandings" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabstandings1Inputs = {};
/**
* | output |
* | --- |
* | "Standings" |
*
* @param {Shell_Tabstandings1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabstandings1: ((inputs?: Shell_Tabstandings1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabstandings1Inputs, {
    locale?: "en" | "pt";
}, {}>;
