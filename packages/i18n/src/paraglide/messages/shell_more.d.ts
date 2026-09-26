export { shell_more as "shell.more" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_MoreInputs = {};
/**
* | output |
* | --- |
* | "More" |
*
* @param {Shell_MoreInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_more: ((inputs?: Shell_MoreInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_MoreInputs, {
    locale?: "en" | "pt";
}, {}>;
