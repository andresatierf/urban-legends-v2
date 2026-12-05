export { entries_evidence as "entries.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_EvidenceInputs = {};
/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entries_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidence: ((inputs?: Entries_EvidenceInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_EvidenceInputs, {
    locale?: "en" | "pt";
}, {}>;
