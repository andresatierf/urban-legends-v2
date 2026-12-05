export { entry_edittitle1 as "entry.editTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Edittitle1Inputs = {};
/**
* | output |
* | --- |
* | "Edit entry" |
*
* @param {Entry_Edittitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_edittitle1: ((inputs?: Entry_Edittitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Edittitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
