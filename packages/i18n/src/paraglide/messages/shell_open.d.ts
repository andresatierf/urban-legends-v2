export { shell_open as "shell.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_OpenInputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Shell_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_open: ((inputs?: Shell_OpenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_OpenInputs, {
    locale?: "en" | "pt";
}, {}>;
