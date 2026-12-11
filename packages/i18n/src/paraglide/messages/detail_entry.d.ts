export { detail_entry as "detail.entry" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_EntryInputs = {};
/**
* | output |
* | --- |
* | "Entry" |
*
* @param {Detail_EntryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_entry: ((inputs?: Detail_EntryInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_EntryInputs, {
    locale?: "en" | "pt";
}, {}>;
