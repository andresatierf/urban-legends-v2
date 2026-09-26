export { shell_sidebar as "shell.sidebar" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_SidebarInputs = {};
/**
* | output |
* | --- |
* | "Sidebar" |
*
* @param {Shell_SidebarInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_sidebar: ((inputs?: Shell_SidebarInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_SidebarInputs, {
    locale?: "en" | "pt";
}, {}>;
