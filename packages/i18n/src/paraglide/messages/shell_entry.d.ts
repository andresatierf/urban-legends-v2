export { shell_entry as "shell.entry" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_EntryInputs = {};
/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Shell_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_entry: ((inputs?: Shell_EntryInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_EntryInputs, {
    locale?: "en" | "pt";
}, {}>;
