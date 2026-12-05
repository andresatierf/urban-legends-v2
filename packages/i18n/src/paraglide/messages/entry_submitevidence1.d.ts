export { entry_submitevidence1 as "entry.submitEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Submitevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Submit evidence" |
*
* @param {Entry_Submitevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_submitevidence1: ((inputs?: Entry_Submitevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Submitevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
