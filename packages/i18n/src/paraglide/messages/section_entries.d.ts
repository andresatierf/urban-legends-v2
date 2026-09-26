export { section_entries as "section.entries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_EntriesInputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Section_EntriesInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_entries: ((inputs?: Section_EntriesInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_EntriesInputs, {
    locale?: "en" | "pt";
}, {}>;
