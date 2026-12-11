export { entry_section_proof as "entry.section.proof" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_ProofInputs = {};
/**
* | output |
* | --- |
* | "Proof" |
*
* @param {Entry_Section_ProofInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_proof: ((inputs?: Entry_Section_ProofInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_ProofInputs, {
    locale?: "en" | "pt";
}, {}>;
