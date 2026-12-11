export { shell_menubutton1 as "shell.menuButton" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Menubutton1Inputs = {};
/**
* | output |
* | --- |
* | "Menu" |
*
* @param {Shell_Menubutton1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_menubutton1: ((inputs?: Shell_Menubutton1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Menubutton1Inputs, {
    locale?: "en" | "pt";
}, {}>;
