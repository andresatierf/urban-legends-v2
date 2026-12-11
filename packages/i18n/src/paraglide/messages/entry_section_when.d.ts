export { entry_section_when as "entry.section.when" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_WhenInputs = {};
/**
* | output |
* | --- |
* | "When" |
*
* @param {Entry_Section_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_when: ((inputs?: Entry_Section_WhenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_WhenInputs, {
    locale?: "en" | "pt";
}, {}>;
