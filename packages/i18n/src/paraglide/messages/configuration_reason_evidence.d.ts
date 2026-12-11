export { configuration_reason_evidence as "configuration.reason.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_EvidenceInputs = {};
/**
* | output |
* | --- |
* | "How many photos each person adds for their part." |
*
* @param {Configuration_Reason_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_evidence: ((inputs?: Configuration_Reason_EvidenceInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_EvidenceInputs, {
    locale?: "en" | "pt";
}, {}>;
