export { shell_menu as "shell.menu" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_MenuInputs = {};
/**
* | output |
* | --- |
* | "Open menu" |
*
* @param {Shell_MenuInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_menu: ((inputs?: Shell_MenuInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_MenuInputs, {
    locale?: "en" | "pt";
}, {}>;
