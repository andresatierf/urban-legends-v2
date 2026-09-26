export { shell_tabteams1 as "shell.tabTeams" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabteams1Inputs = {};
/**
* | output |
* | --- |
* | "Teams" |
*
* @param {Shell_Tabteams1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabteams1: ((inputs?: Shell_Tabteams1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabteams1Inputs, {
    locale?: "en" | "pt";
}, {}>;
