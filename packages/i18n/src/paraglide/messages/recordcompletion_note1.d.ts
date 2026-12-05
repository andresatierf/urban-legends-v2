export { recordcompletion_note1 as "recordCompletion.note" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Note1Inputs = {};
/**
* | output |
* | --- |
* | "Note" |
*
* @param {Recordcompletion_Note1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_note1: ((inputs?: Recordcompletion_Note1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Note1Inputs, {
    locale?: "en" | "pt";
}, {}>;
