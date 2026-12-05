export { entries_edittitle1 as "entries.editTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Edittitle1Inputs = {};
/**
* | output |
* | --- |
* | "Edit entry" |
*
* @param {Entries_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_edittitle1: ((inputs?: Entries_Edittitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Edittitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
