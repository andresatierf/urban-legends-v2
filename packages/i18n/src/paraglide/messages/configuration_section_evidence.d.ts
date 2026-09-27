export { configuration_section_evidence as "configuration.section.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_EvidenceInputs = {};
/**
* | output |
* | --- |
* | "Evidence per participation" |
*
* @param {Configuration_Section_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_evidence: ((inputs?: Configuration_Section_EvidenceInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_EvidenceInputs, {
    locale?: "en" | "pt";
}, {}>;
