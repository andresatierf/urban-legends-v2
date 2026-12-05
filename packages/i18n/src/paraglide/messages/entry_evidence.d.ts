export { entry_evidence as "entry.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_EvidenceInputs = {};
/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Entry_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidence: ((inputs?: Entry_EvidenceInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_EvidenceInputs, {
    locale?: "en" | "pt";
}, {}>;
