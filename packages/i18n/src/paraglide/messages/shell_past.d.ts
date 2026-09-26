export { shell_past as "shell.past" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_PastInputs = {};
/**
* | output |
* | --- |
* | "Past" |
*
* @param {Shell_PastInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_past: ((inputs?: Shell_PastInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_PastInputs, {
    locale?: "en" | "pt";
}, {}>;
