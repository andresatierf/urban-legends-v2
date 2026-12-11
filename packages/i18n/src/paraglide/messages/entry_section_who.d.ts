export { entry_section_who as "entry.section.who" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_WhoInputs = {};
/**
* | output |
* | --- |
* | "Who" |
*
* @param {Entry_Section_WhoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_who: ((inputs?: Entry_Section_WhoInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_WhoInputs, {
    locale?: "en" | "pt";
}, {}>;
