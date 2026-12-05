export { claim_evidence as "claim.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_EvidenceInputs = {};
/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Claim_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_evidence: ((inputs?: Claim_EvidenceInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_EvidenceInputs, {
    locale?: "en" | "pt";
}, {}>;
