export { shell_tabmissions1 as "shell.tabMissions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabmissions1Inputs = {};
/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Shell_Tabmissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabmissions1: ((inputs?: Shell_Tabmissions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabmissions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
