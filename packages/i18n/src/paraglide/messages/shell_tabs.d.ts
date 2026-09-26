export { shell_tabs as "shell.tabs" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_TabsInputs = {};
/**
* | output |
* | --- |
* | "Tabs" |
*
* @param {Shell_TabsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabs: ((inputs?: Shell_TabsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_TabsInputs, {
    locale?: "en" | "pt";
}, {}>;
