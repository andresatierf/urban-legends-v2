export { shell_sections as "shell.sections" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_SectionsInputs = {};
/**
* | output |
* | --- |
* | "Sections" |
*
* @param {Shell_SectionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_sections: ((inputs?: Shell_SectionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_SectionsInputs, {
    locale?: "en" | "pt";
}, {}>;
