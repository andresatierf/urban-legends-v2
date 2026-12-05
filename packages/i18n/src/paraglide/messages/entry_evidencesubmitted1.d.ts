export { entry_evidencesubmitted1 as "entry.evidenceSubmitted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencesubmitted1Inputs = {};
/**
* | output |
* | --- |
* | "Evidence submitted." |
*
* @param {Entry_Evidencesubmitted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencesubmitted1: ((inputs?: Entry_Evidencesubmitted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencesubmitted1Inputs, {
    locale?: "en" | "pt";
}, {}>;
