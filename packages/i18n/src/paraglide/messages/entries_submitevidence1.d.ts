export { entries_submitevidence1 as "entries.submitEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Submitevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Submit evidence" |
*
* @param {Entries_Submitevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_submitevidence1: ((inputs?: Entries_Submitevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Submitevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
