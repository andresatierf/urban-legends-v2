export { shell_tabmyteam2 as "shell.tabMyTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabmyteam2Inputs = {};
/**
* | output |
* | --- |
* | "My Team" |
*
* @param {Shell_Tabmyteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabmyteam2: ((inputs?: Shell_Tabmyteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabmyteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;
