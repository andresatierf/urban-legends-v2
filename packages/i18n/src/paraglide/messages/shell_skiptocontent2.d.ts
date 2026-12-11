export { shell_skiptocontent2 as "shell.skipToContent" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Skiptocontent2Inputs = {};
/**
* | output |
* | --- |
* | "Skip to content" |
*
* @param {Shell_Skiptocontent2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_skiptocontent2: ((inputs?: Shell_Skiptocontent2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Skiptocontent2Inputs, {
    locale?: "en" | "pt";
}, {}>;
