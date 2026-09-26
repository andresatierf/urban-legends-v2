export { shell_notfoundtitle2 as "shell.notFoundTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Notfoundtitle2Inputs = {};
/**
* | output |
* | --- |
* | "Page not found" |
*
* @param {Shell_Notfoundtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_notfoundtitle2: ((inputs?: Shell_Notfoundtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Notfoundtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
