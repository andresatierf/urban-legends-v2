export { shell_tabentries1 as "shell.tabEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabentries1Inputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Shell_Tabentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabentries1: ((inputs?: Shell_Tabentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
