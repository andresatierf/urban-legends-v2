export { entries_evidencesubmitted1 as "entries.evidenceSubmitted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencesubmitted1Inputs = {};
/**
* | output |
* | --- |
* | "Evidence submitted." |
*
* @param {Entries_Evidencesubmitted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencesubmitted1: ((inputs?: Entries_Evidencesubmitted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencesubmitted1Inputs, {
    locale?: "en" | "pt";
}, {}>;
