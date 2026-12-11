export { detail_note as "detail.note" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_NoteInputs = {};
/**
* | output |
* | --- |
* | "Note" |
*
* @param {Detail_NoteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_note: ((inputs?: Detail_NoteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_NoteInputs, {
    locale?: "en" | "pt";
}, {}>;
