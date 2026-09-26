export { shell_drafts as "shell.drafts" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_DraftsInputs = {};
/**
* | output |
* | --- |
* | "Drafts" |
*
* @param {Shell_DraftsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_drafts: ((inputs?: Shell_DraftsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_DraftsInputs, {
    locale?: "en" | "pt";
}, {}>;
