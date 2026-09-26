export { shell_notfoundbody2 as "shell.notFoundBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Notfoundbody2Inputs = {};
/**
* | output |
* | --- |
* | "That screen doesn't exist." |
*
* @param {Shell_Notfoundbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_notfoundbody2: ((inputs?: Shell_Notfoundbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Notfoundbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
